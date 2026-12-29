import { expect, test, type Page } from '@playwright/test';

/**
 * On a phone a panel that opens beside its button or field is whole and 8px or more from the edges of the
 * screen, wherever on its line the opener stands. They stood on the very edge, and in Chrome a calendar
 * stuck out by 35px at 320px, with a page that scrolled sideways: what sticks out counts in `innerWidth`,
 * so the calendar read as one that fits. Right to left it moved the page under the field it was placed by.
 *
 * It is whole from top to bottom too, where neither side of its opener has the room: on a page that was
 * scrolled its first lines were above the screen. And a list with labels that no phone has the width for is
 * no wider than the screen: it was as wide as its longest label.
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
    'meter of a password, by the directive': { open: press('#password-directive'), panel: '.p-password-overlay' },
    'filter of the first column': { open: press('#table th:first-child .p-datatable-column-filter-button'), panel: '.p-datatable-filter-overlay' },
    'filter of the last column': { open: press('#table th:last-child .p-datatable-column-filter-button'), panel: '.p-datatable-filter-overlay' }
};

/** What each panel is placed by. */
const PLACED_BY: Record<string, string> = {
    'popover of words': '#words button',
    'popover with a width of its own': '#form button',
    menu: '#menu button',
    'tiered menu': '#tiered button',
    'list of a select': '#select',
    'list of a select, in place': '#select-self',
    'list of a multiselect': '#multiselect',
    calendar: '#date input',
    'calendar, in place': '#date-self input',
    'meter of a password': '#password input',
    'meter of a password, by the directive': '#password-directive',
    'filter of the first column': '#table th:first-child .p-datatable-column-filter-button',
    'filter of the last column': '#table th:last-child .p-datatable-column-filter-button'
};

async function open(page: Page, at: string, width: number, height = 800, labels = ''): Promise<void> {
    await page.setViewportSize({ width, height });
    await page.goto(`/lux-phone?at=${at}&labels=${labels}`);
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

for (const [name, { open: openPanel, panel }] of Object.entries(PANELS)) {
    test(`${name}: whole on a phone with no room for it over or under what opens it`, async ({ page }) => {
        await open(page, 'center', 390);
        await openPanel(page);
        const { top, bottom } = await measure(page, panel);
        const opener = PLACED_BY[name];

        // 30px more than the panel, which is less than its opener takes. And for the tall ones, 40px less than the panel.
        for (const spare of bottom - top > 200 ? [30, -40] : [30]) {
            const height = Math.round(bottom - top) + spare;
            for (const from of [0.2, 0.7]) {
                await open(page, 'center', 390, height);
                await page.locator('main').evaluate(
                    (e, [selector, y]) => {
                        e.style.paddingBlock = '900px';
                        window.scrollTo(0, window.scrollY + document.querySelector(selector as string)!.getBoundingClientRect().top - (y as number));
                    },
                    [opener, (height - 35) * from]
                );
                expect(await page.evaluate(() => window.scrollY), 'the page is scrolled').toBeGreaterThan(200);
                await openPanel(page);
                const now = await measure(page, panel);
                const where = `${height}px high, from ${from}`;
                if (spare > 0) {
                    expect(now.top, where).toBeGreaterThan(6.5);
                    expect(height - now.bottom, where).toBeGreaterThan(6.5);
                    // Over its opener a popover has nothing to point at.
                    if (name.startsWith('popover')) expect(await page.locator(panel).evaluate((e) => ['::before', '::after'].map((arrow) => getComputedStyle(e, arrow).borderBottomWidth)), where).toEqual(['0px', '0px']);
                } else expect(Math.abs(now.top), `${where}: from the top of the screen`).toBeLessThanOrEqual(1);
            }
        }
    });
}

test.describe('labels that no phone has the width for', () => {
    const LISTS = ['list of a select', 'list of a select, in place', 'list of a multiselect', 'menu', 'tiered menu'];

    for (const name of LISTS) {
        test(`${name}: on the screen, every label whole`, async ({ page }) => {
            for (const at of ['start', 'end']) {
                await open(page, at, 320, 800, 'long');
                await PANELS[name].open(page);
                expectClear(name, await measure(page, PANELS[name].panel), at);

                const cut = await page.locator(`${PANELS[name].panel} li:visible`).evaluateAll((rows) => rows.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
                expect(cut, at).toEqual([]);
            }
        });
    }

    test('a row of a list that scrolls virtually keeps its one line', async ({ page }) => {
        await open(page, 'start', 320, 800, 'long');
        await page.locator('#virtual').click();
        expectClear('virtual', await measure(page, '.p-select-overlay'), 'start');
        const rows = page.locator('.p-select-option:visible');
        expect(await rows.nth(1).evaluate((e) => [e.offsetHeight, getComputedStyle(e).whiteSpace])).toEqual([40, 'nowrap']);
    });

    test('a list that opens as a dialog keeps to the screen', async ({ page }) => {
        await open(page, 'start', 320, 800, 'long');
        await page.locator('#modal').click();
        expectClear('modal', await measure(page, '.p-select-overlay'), 'in the middle');
        expect(await page.locator('.p-select-option').evaluateAll((rows) => rows.filter((e) => e.scrollWidth > e.clientWidth).length)).toBe(0);
    });

    test('a width the application gives a list wins', async ({ page }) => {
        await open(page, 'start', 320, 800, 'long');
        await page.locator('#own').click();
        await measure(page, '.p-select-overlay');
        expect(await page.locator('.p-select-overlay').evaluate((e) => (e as HTMLElement).offsetWidth)).toBe(192);
    });

    test('on a wide screen every label is on one line, as it was', async ({ page }) => {
        for (const name of ['list of a select', 'list of a select, in place', 'list of a multiselect']) {
            await open(page, 'start', 1000, 800, 'long');
            await PANELS[name].open(page);
            await measure(page, PANELS[name].panel);
            const heights = await page.locator(`${PANELS[name].panel} li:visible`).evaluateAll((rows) => rows.map((e) => (e as HTMLElement).offsetHeight));
            expect(new Set(heights).size, name).toBe(1);
        }
    });
});

test('a filter panel is on the screen where its fields ask for more', async ({ page }) => {
    // A field asks for the width of 20 characters: in 16px of some fonts that is all of a phone of 320px.
    await open(page, 'center', 320);
    await page.addStyleTag({ content: '.p-datatable-filter-overlay .p-inputtext { font-size: 24px !important; }' });
    for (const name of ['filter of the first column', 'filter of the last column']) {
        await PANELS[name].open(page);
        expectClear(name, await measure(page, PANELS[name].panel), name);
        const out = await page.locator(PANELS[name].panel).evaluate((e) => [...e.querySelectorAll('input, button')].filter((c) => c.getBoundingClientRect().right > e.getBoundingClientRect().right).length);
        expect(out, `${name}: fields and buttons past its edge`).toBe(0);
        await page.keyboard.press('Escape');
        await expect(page.locator(PANELS[name].panel)).toBeHidden();
    }
});

test('the meter of a password opens over a field at the bottom of the screen', async ({ page }) => {
    await open(page, 'center', 390);
    for (const id of ['#password input', '#password-directive']) {
        await page.locator('main').evaluate((e, selector) => {
            e.style.paddingBlock = '900px';
            window.scrollTo(0, window.scrollY + document.querySelector(selector)!.getBoundingClientRect().bottom - 780);
        }, id);
        await page.locator(id).click();
        const { bottom } = await measure(page, '.p-password-overlay');
        expect(bottom, id).toBeLessThanOrEqual((await page.locator(id).boundingBox())!.y + 1);
        await page.locator('main').click({ position: { x: 5, y: 300 } });
        await expect(page.locator('.p-password-overlay')).toHaveCount(0);
    }
});
