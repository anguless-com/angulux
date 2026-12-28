import { expect, test, type Page } from '@playwright/test';

/**
 * On a phone a panel that opens beside its button or field is whole and 8px or more from the edges of the
 * screen, wherever on its line the opener stands. They stood on the very edge, and in Chrome a calendar
 * stuck out by 35px at 320px, with a page that scrolled sideways: what sticks out counts in `innerWidth`,
 * so the calendar read as one that fits. Right to left it moved the page under the field it was placed by.
 * The page is apps/verify/src/lux-phone.ts.
 */

test.use({ isMobile: true, hasTouch: true });

const press = (selector: string) => (page: Page) => page.locator(selector).click();
const PANELS: Record<string, { open: (page: Page) => Promise<void>; panel: string }> = {
    'popover of words': { open: press('#words button'), panel: '.p-popover' },
    'popover with a width of its own': { open: press('#form button'), panel: '.p-popover' },
    menu: { open: press('#menu button'), panel: '.p-menu-overlay' },
    'tiered menu': { open: press('#tiered button'), panel: '.p-tieredmenu-overlay' },
    'list of a select': { open: press('#select'), panel: '.p-select-overlay' },
    'list of a select, in place': { open: press('#select-self'), panel: '.p-select-overlay' },
    'list of a multiselect': { open: press('#multiselect'), panel: '.p-multiselect-overlay' },
    calendar: { open: press('#date input'), panel: '.p-datepicker-panel' },
    'calendar, in place': { open: press('#date-self input'), panel: '.p-datepicker-panel' },
    'meter of a password': { open: press('#password input'), panel: '.p-password-overlay' },
    'filter of the first column': { open: press('#table th:first-child .p-datatable-column-filter-button'), panel: '.p-datatable-filter-overlay' },
    'filter of the last column': { open: press('#table th:last-child .p-datatable-column-filter-button'), panel: '.p-datatable-filter-overlay' }
};

async function open(page: Page, at: string, width: number, height = 800): Promise<void> {
    await page.setViewportSize({ width, height });
    await page.goto(`/lux-phone?at=${at}`);
    await expect(page.locator('#table tbody tr')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'the page itself').toBe(0);
}

/** The box of a panel once it has come to rest, and how far the page can be scrolled sideways. */
async function measure(page: Page, panel: string): Promise<{ left: number; right: number; top: number; bottom: number; sideways: number }> {
    const found = page.locator(panel);
    await expect(found).toBeVisible();
    return found.evaluate(async (e) => {
        const read = () => {
            const { left, right, top, bottom } = e.getBoundingClientRect();
            const root = document.documentElement;
            return { left, right: root.clientWidth - right, top, bottom, sideways: root.scrollWidth - root.clientWidth };
        };
        // What moves is the panel in some and what is around it in others: at rest is eight frames in one place.
        let last = read();
        for (let still = 0; still < 8; ) {
            await new Promise(requestAnimationFrame);
            const now = read();
            still = JSON.stringify(now) === JSON.stringify(last) && !document.getAnimations().some((a) => a.playState === 'running') ? still + 1 : 0;
            last = now;
        }
        return last;
    });
}

/** 8px from both edges, or in the middle where a panel leaves no room for that. Words always do: they take another line. */
function expectClear(name: string, { left, right, sideways }: { left: number; right: number; sideways: number }, where: string): void {
    expect(sideways, where).toBe(0);
    if (left + right < 15 && name !== 'popover of words') {
        expect(left, where).toBeGreaterThanOrEqual(0);
        expect(Math.abs(left - right), where).toBeLessThanOrEqual(1);
    } else expect(Math.min(left, right), where).toBeGreaterThan(6.5); // The border of the field a list hangs in, and what is rounded off.
}

for (const [name, { open: openPanel, panel }] of Object.entries(PANELS)) {
    for (const width of [320, 390]) {
        test(`${name}: clear of the edges of a screen of ${width}px`, async ({ page }) => {
            for (const at of ['start', 'center', 'end']) {
                await open(page, at, width);
                await openPanel(page);
                expectClear(name, await measure(page, panel), at);
            }
        });
    }

    test(`${name}: clear of the edges of a phone, right to left`, async ({ page }) => {
        for (const at of ['start', 'end']) {
            await open(page, at, 320);
            await page.evaluate(() => (document.documentElement.dir = 'rtl'));
            await openPanel(page);
            expectClear(name, await measure(page, panel), at);
        }
    });
}

test('a calendar that does not fit under its field on a phone opens over it', async ({ page }) => {
    // From the middle of its line it stuck out by 90px, which read as 225px more under the field.
    await open(page, 'center', 320);
    const { height } = (await page.locator('#date-self input').boundingBox())!;
    await page.locator('#date-self input').click();
    const { top, bottom } = await measure(page, '.p-datepicker-panel');
    await page.keyboard.press('Escape');
    await expect(page.locator('.p-datepicker-panel')).toBeHidden();

    // 40px too little under the field.
    await page.locator('main').evaluate((e, y) => {
        e.style.paddingTop = `${parseFloat(getComputedStyle(e).paddingTop) + y - document.querySelector('#date-self input')!.getBoundingClientRect().top}px`;
    }, 800 + 40 - (bottom - top) - height);
    await page.locator('#date-self input').click();
    const over = await measure(page, '.p-datepicker-panel');
    expect(over.bottom).toBeLessThanOrEqual((await page.locator('#date-self input').boundingBox())!.y + 1);
    expect(over.top).toBeGreaterThanOrEqual(0);
});

test('a field as wide as the screen keeps its list in line with it', async ({ page }) => {
    await open(page, 'start', 390);
    await page.locator('#flush').click();
    const { left, right } = await measure(page, '.p-select-overlay');
    expect(left).toBe(0);
    expect(right).toBe(0);
});

test('with room to spare a panel is in line with what opened it', async ({ page }) => {
    for (const [name, opener] of Object.entries({ menu: '#menu button', 'tiered menu': '#tiered button', 'popover with a width of its own': '#form button', 'list of a select': '#select', 'calendar, in place': '#date-self input' })) {
        await open(page, 'center', 1000);
        const box = (await page.locator(opener).boundingBox())!;
        await PANELS[name].open(page);
        expect(Math.abs((await measure(page, PANELS[name].panel)).left - box.x), name).toBeLessThanOrEqual(1);
    }
});
