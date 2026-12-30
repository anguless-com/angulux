import { expect, test, type Page } from '@playwright/test';
import { calendarsDrawn } from './calendars-drawn';

/**
 * On a phone a panel that opens beside its button or field is whole and 8px or more from the edges of the
 * screen, wherever on its line the opener stands. They stood on the very edge, and in Chrome a calendar
 * stuck out by 35px at 320px, with a page that scrolled sideways: what sticks out counts in `innerWidth`,
 * so the calendar read as one that fits. Right to left it moved the page under the field it was placed by.
 *
 * It is whole from top to bottom too, where neither side of its opener has the room: on a page that was
 * scrolled its first lines were above the screen. One taller than the screen scrolls on its own, to its end.
 * And a list with labels that no phone has the width for is no wider than the screen: it was as wide as its
 * longest label. A calendar of two months has them one under the other: the second was off the screen.
 * On a tablet held upright one of three months has two of them on a line, and so has one of four on a small
 * desktop. And on a wide screen with little
 * height a tiered menu is whole, with its submenus: they went on below the screen.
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

async function open(page: Page, at: string, width: number, height = 800, labels = '', items = '', months = 1): Promise<void> {
    await page.setViewportSize({ width, height });
    await page.goto(`/lux-phone?at=${at}&labels=${labels}&items=${items}&months=${months}`);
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

/** A panel taller than the screen: 8px from the top and the bottom of it, and its last line comes into view while it stays open. */
async function expectScrolls(page: Page, panel: string, where = ''): Promise<void> {
    await measure(page, panel);
    // What scrolls is the panel, not a box around it: that would cut off its border and shadow.
    const seen = await page.locator(panel).evaluate(async (box) => {
        const { top, bottom } = box.getBoundingClientRect();
        box.scrollTop = box.scrollHeight;
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
        const last = [...box.querySelectorAll<HTMLElement>('li, button, p, input, td')].filter((c) => c.offsetParent && c.offsetHeight).pop()!.getBoundingClientRect();
        return { top, under: innerHeight - bottom, end: box.getBoundingClientRect().bottom - last.bottom, chained: getComputedStyle(box).overscrollBehaviorY };
    });
    expect(Math.abs(seen.top - 8), `${where}: from the top of the screen`).toBeLessThanOrEqual(1);
    expect(Math.abs(seen.under - 8), `${where}: from the bottom of the screen`).toBeLessThanOrEqual(1);
    expect(seen.end, `${where}: its last line in view`).toBeGreaterThanOrEqual(-0.5);
    expect(seen.chained, where).toBe('contain');
    await expect(page.locator(panel), where).toBeVisible();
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
                const where = `${height}px high, from ${from}`;
                if (spare > 0) {
                    const now = await measure(page, panel);
                    expect(now.top, where).toBeGreaterThan(6.5);
                    expect(height - now.bottom, where).toBeGreaterThan(6.5);
                    // Over its opener a popover has nothing to point at.
                    if (name.startsWith('popover')) expect(await page.locator(panel).evaluate((e) => ['::before', '::after'].map((arrow) => getComputedStyle(e, arrow).borderBottomWidth)), where).toEqual(['0px', '0px']);
                } else await expectScrolls(page, panel, where);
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

    for (const name of ['menu', 'tiered menu']) {
        test(`${name}: a label on two lines can be read, and a row of one line is as tall as its words ask for`, async ({ page }) => {
            await open(page, 'start', 320, 800, 'long');
            await PANELS[name].open(page);
            await measure(page, PANELS[name].panel);
            const labels = await page.locator(`${PANELS[name].panel} [class$="item-label"]:visible`).evaluateAll((all) =>
                all.map((e) => {
                    const range = document.createRange();
                    range.selectNodeContents(e);
                    const lines = [...new Set([...range.getClientRects()].map((r) => Math.round(r.top)))];
                    const { fontSize, marginTop, marginBottom } = getComputedStyle(e);
                    // Between two lines, and what the label asks of its row, in its own type size.
                    return { lines: lines.length, step: (lines[1] - lines[0]) / parseFloat(fontSize), row: ((e as HTMLElement).offsetHeight + parseFloat(marginTop) + parseFloat(marginBottom)) / parseFloat(fontSize) };
                })
            );
            const [short, long] = [labels.filter((e) => e.lines === 1), labels.filter((e) => e.lines > 1)];
            expect(long).toHaveLength(1);
            expect(long[0].step).toBeGreaterThanOrEqual(1.18);
            for (const { row } of short) expect(Math.abs(row - 1)).toBeLessThan(0.07);
            expect(short.length).toBeGreaterThan(0);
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

test.describe('a calendar of two months', () => {
    const PANEL = '.p-datepicker-panel:not(.p-datepicker-panel-inline)';
    /** The months shown, and the arrows that can be pressed with the month each is in. */
    const months = (page: Page, panel: string) =>
        page.locator(panel).evaluate((e) => {
            const shown = [...e.querySelectorAll<HTMLElement>('.p-datepicker-calendar')].filter((month) => month.offsetParent);
            const arrows = (name: string) => shown.flatMap((month, i) => ([...month.querySelectorAll(`button.p-datepicker-${name}-button`)].some((b) => getComputedStyle(b).visibility === 'visible') ? [i] : []));
            const [one, two] = shown.map((month) => month.getBoundingClientRect());
            return { count: shown.length, stacked: !!two && two.top >= one.bottom && Math.abs(two.left - one.left) < 1, beside: !!two && two.left >= one.right - 1, previous: arrows('prev'), next: arrows('next') };
        });

    for (const [name, field] of Object.entries({ calendar: '#date input', 'calendar, in place': '#date-self input' })) {
        test(`${name}: one month under the other on a phone, both arrows over the first`, async ({ page }) => {
            for (const width of [320, 390]) {
                for (const at of ['start', 'end']) {
                    await open(page, at, width, 800, '', '', 2);
                    await page.locator(field).click();
                    expectClear(name, await measure(page, PANEL), `${at} of ${width}px`);
                    expect(await months(page, PANEL), `${at} of ${width}px`).toEqual({ count: 2, stacked: true, beside: false, previous: [0], next: [0] });
                }
            }
        });

        test(`${name}: scrolls to its last day on a low screen`, async ({ page }) => {
            await open(page, 'center', 390, 560, '', '', 2);
            await page.locator(field).click();
            await expectScrolls(page, PANEL);
        });
    }

    test('the arrows move both months, and keep focus', async ({ page }) => {
        await open(page, 'start', 390, 800, '', '', 2);
        await page.locator('#date input').click();
        await measure(page, PANEL);
        const names = () => page.locator(`${PANEL} table[role="grid"]`).evaluateAll((grids) => grids.map((e) => e.getAttribute('aria-label')));
        expect(await names()).toEqual(['December 2026', 'January 2027']);
        const [previous, next] = ['Previous Month', 'Next Month'].map((label) => page.locator(PANEL).getByRole('button', { name: label }).locator('visible=true'));
        await next.click();
        await expect.poll(names).toEqual(['January 2027', 'February 2027']);
        await next.press('Enter');
        await expect.poll(names).toEqual(['February 2027', 'March 2027']);
        await expect(next).toBeFocused();
        await previous.press('Enter');
        await expect.poll(names).toEqual(['January 2027', 'February 2027']);
        await expect(previous).toBeFocused();
    });

    test('one on the page needs no scrolling sideways', async ({ page }) => {
        await open(page, 'start', 390, 800, '', 'page', 2);
        await calendarsDrawn(page);
        const panel = '#date-page .p-datepicker-panel';
        expect(await page.locator(panel).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
        expect(await months(page, panel)).toEqual({ count: 2, stacked: true, beside: false, previous: [0], next: [0] });
    });

    test('one in a narrow box of a wide screen scrolls in that box, and leaves the page alone', async ({ page }) => {
        // The day chosen, the 29th of December, is in the first week of January too, past the edge of the box.
        await page.setViewportSize({ width: 1000, height: 800 });
        await page.goto('/lux-phone?at=end&items=page&months=2');
        await calendarsDrawn(page);
        await page.addStyleTag({ content: '#date-page { width: 350px !important; }' });
        const panel = page.locator('#date-page .p-datepicker-panel');
        await expect(panel.locator('td .p-hidden-accessible')).toHaveCount(2);
        expect(await panel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeGreaterThan(200);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });

    test('an application that asks for one month on a phone gets one, with both arrows', async ({ page }) => {
        await open(page, 'start', 320, 800, '', '', 2);
        await page.locator('#date-fewer input').click();
        expectClear('calendar', await measure(page, PANEL), 'start');
        expect(await months(page, PANEL)).toEqual({ count: 1, stacked: false, beside: false, previous: [0], next: [0] });
    });

    test('on a wide screen they stand side by side, as they did', async ({ page }) => {
        for (const field of ['#date input', '#date-self input', '#date-fewer input']) {
            await open(page, 'start', 1000, 800, '', '', 2);
            await page.locator(field).click();
            await measure(page, PANEL);
            expect(await months(page, PANEL), field).toEqual({ count: 2, stacked: false, beside: true, previous: [0], next: [1] });
        }
    });
});

/** Where each month shown stands, as its line and its place on it, and the months whose arrows can be pressed. */
const layout = (page: Page, panel: string) =>
    page.locator(panel).evaluate((e) => {
        const shown = [...e.querySelectorAll<HTMLElement>('.p-datepicker-calendar')].filter((month) => month.offsetParent);
        const boxes = shown.map((month) => month.querySelector('table')!.getBoundingClientRect());
        const order = (values: number[]) => [...new Set(values.map(Math.round))].sort((a, b) => a - b);
        const rtl = getComputedStyle(e).direction === 'rtl';
        const [lines, places] = [order(boxes.map((b) => b.top)), order(boxes.map((b) => (rtl ? -b.right : b.left)))];
        const arrows = (name: string) => shown.flatMap((month, i) => ([...month.querySelectorAll(`button.p-datepicker-${name}-button`)].some((b) => getComputedStyle(b).visibility === 'visible') ? [i] : []));
        return { at: boxes.map((b) => [lines.indexOf(Math.round(b.top)), places.indexOf(Math.round(rtl ? -b.right : b.left))]), widths: order(boxes.map((b) => b.width)), previous: arrows('prev'), next: arrows('next') };
    });

test.describe('a calendar of three months on a tablet held upright', () => {
    const PANEL = '.p-datepicker-panel:not(.p-datepicker-panel-inline)';
    for (const [preset, width, at, dir] of [
        ['aura', 744, 'start', 'ltr'],
        ['aura', 768, 'start', 'rtl'],
        ['aura', 926, 'end', 'ltr'],
        ['lux', 768, 'end', 'ltr'],
        ['lux', 834, 'center', 'ltr']
    ] as const) {
        test(`${preset}, ${width}px, ${dir}: two on a line and the third under the first, both arrows on the first line`, async ({ page }) => {
            await page.setViewportSize({ width, height: 1000 });
            for (const field of ['#date input', '#date-self input']) {
                await page.goto(`/lux-phone?at=${at}&months=3&preset=${preset}`);
                await page.evaluate((d) => (document.documentElement.dir = d), dir);
                await page.locator(field).click();
                const { left, right, sideways } = await measure(page, PANEL);
                expect(sideways, field).toBe(0);
                expect(Math.min(left, right), field).toBeGreaterThan(6.5);
                const { at: stands, widths, previous, next } = await layout(page, PANEL);
                expect({ stands, previous, next }, field).toEqual({
                    stands: [
                        [0, 0],
                        [0, 1],
                        [1, 0]
                    ],
                    previous: [0],
                    next: [1]
                });
                // The month on a line of its own is no wider than the others.
                expect(widths.at(-1)! - widths[0], field).toBeLessThanOrEqual(1);
            }
        });
    }

    test('one on the page needs no scrolling sideways', async ({ page }) => {
        await page.setViewportSize({ width: 768, height: 1000 });
        await page.goto('/lux-phone?at=start&items=page&months=3');
        await calendarsDrawn(page);
        const panel = '#date-page .p-datepicker-panel';
        expect(await page.locator(panel).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
        expect((await layout(page, panel)).next).toEqual([1]);
    });

    test('an application that asks for fewer months gets that many, side by side, and one fills the panel', async ({ page }) => {
        for (const [width, count] of [
            [768, 2],
            [690, 1]
        ]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto('/lux-phone?at=start&months=3');
            // A field wider than a month: the panel is as wide as its field.
            await page.addStyleTag({ content: '#date-fewer { width: 30rem !important; }' });
            await page.locator('#date-fewer input').click();
            await measure(page, PANEL);
            const { at, previous, next } = await layout(page, PANEL);
            expect({ at, previous, next }, `${width}px`).toEqual({ at: Array.from({ length: count }, (_, i) => [0, i]), previous: [0], next: [count - 1] });
            const spare = await page.locator(PANEL).evaluate((e) => {
                const months = [...e.querySelectorAll<HTMLElement>('.p-datepicker-calendar')].filter((month) => month.offsetParent).map((month) => month.getBoundingClientRect());
                return Math.round(e.querySelector('.p-datepicker-calendar-container')!.getBoundingClientRect().right - months.at(-1)!.right);
            });
            expect(spare, `${width}px`).toBe(0);
        }
    });

    test('where the three fit they stand side by side, as they did: a large phone held sideways', async ({ page }) => {
        await page.setViewportSize({ width: 932, height: 430 });
        await page.goto('/lux-phone?at=start&months=3');
        await page.locator('#date input').click();
        const { left, right, sideways } = await measure(page, PANEL);
        expect(sideways).toBe(0);
        expect(Math.min(left, right)).toBeGreaterThan(6.5);
        const { at, previous, next } = await layout(page, PANEL);
        expect({ at, previous, next }).toEqual({
            at: [
                [0, 0],
                [0, 1],
                [0, 2]
            ],
            previous: [0],
            next: [2]
        });
    });
});

test.describe('a calendar of four months on a small desktop', () => {
    const PANEL = '.p-datepicker-panel:not(.p-datepicker-panel-inline)';
    const TWO_LINES = [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1]
    ];

    for (const [preset, width, at, dir] of [
        ['aura', 1024, 'start', 'ltr'],
        ['aura', 1200, 'center', 'rtl'],
        ['lux', 929, 'end', 'ltr'],
        ['lux', 1240, 'start', 'ltr']
    ] as const) {
        test(`${preset}, ${width}px, ${dir}: two on a line, both arrows on the first one`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 });
            await page.goto(`/lux-phone?at=${at}&months=4&items=page&preset=${preset}`);
            await page.evaluate((d) => (document.documentElement.dir = d), dir);
            await calendarsDrawn(page);
            const onPage = '#date-page .p-datepicker-panel';
            expect(await page.locator(onPage).evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
            expect((await layout(page, onPage)).at).toEqual(TWO_LINES);

            await page.locator('#date input').click();
            const { left, right, sideways } = await measure(page, PANEL);
            expect(sideways).toBe(0);
            expect(Math.min(left, right)).toBeGreaterThan(6.5);
            const { at: stands, widths, previous, next } = await layout(page, PANEL);
            expect({ stands, previous, next }).toEqual({ stands: TWO_LINES, previous: [0], next: [1] });
            expect(widths.at(-1)! - widths[0]).toBeLessThanOrEqual(1);
        });
    }

    test('where the four fit they stand side by side, as they did', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto('/lux-phone?at=start&months=4');
        await page.locator('#date input').click();
        expect((await measure(page, PANEL)).sideways).toBe(0);
        const { at, previous, next } = await layout(page, PANEL);
        expect({ at, previous, next }).toEqual({ at: [0, 1, 2, 3].map((place) => [0, place]), previous: [0], next: [3] });
    });

    test('an application that says how many a screen gets has that many side by side, or two on a line, and one arrow to the next month', async ({ page }) => {
        for (const [width, stands, next] of [
            [1200, [[0, 0], [0, 1], [0, 2]], 2],
            [768, TWO_LINES.slice(0, 3), 1],
            [690, TWO_LINES.slice(0, 2), 1],
            [390, [[0, 0], [1, 0]], 0]
        ] as const) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto('/lux-phone?at=start&months=4');
            await page.locator('#date-fewer input').click();
            await measure(page, PANEL);
            const { at, widths, previous, next: forward } = await layout(page, PANEL);
            expect({ at, previous, forward }, `${width}px`).toEqual({ at: stands, previous: [0], forward: [next] });
            expect(widths.at(-1)! - widths[0], `${width}px`).toBeLessThanOrEqual(1);
            // The panel ends as far from its months as it starts, where they stand on one line.
            const [start, end] = await page.locator(PANEL).evaluate((e) => {
                const [panel, ...tables] = [e, ...[...e.querySelectorAll<HTMLElement>('.p-datepicker-calendar table')].filter((table) => table.offsetParent)].map((el) => el.getBoundingClientRect());
                return [Math.min(...tables.map((t) => t.left)) - panel.left, panel.right - Math.max(...tables.map((t) => t.right))];
            });
            expect(Math.abs(start - end), `${width}px`).toBeLessThanOrEqual(1);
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

test.describe('more than the screen has the height for', () => {
    const TALL = { menu: '#menu button', 'tiered menu': '#tiered button', calendar: '#date input', 'popover of words': '#words button' };
    const last = (page: Page, panel: string) => page.locator(`${panel} li:visible`).last();

    for (const name of Object.keys(TALL)) {
        test(`${name}: scrolls to its end, on a phone held either way`, async ({ page }) => {
            for (const [width, height] of [
                [390, 700],
                [700, 320]
            ]) {
                if (name === 'calendar' && height > 320) continue; // It fits.
                await open(page, 'center', width, height, '', 'many');
                await PANELS[name].open(page);
                // From its first line: focus goes to a list as a whole, and the browser showed the middle of it.
                if (name !== 'calendar') {
                    await measure(page, PANELS[name].panel);
                    expect(await page.locator(PANELS[name].panel).evaluate((e) => e.scrollTop)).toBe(0);
                }
                await expectScrolls(page, PANELS[name].panel, `${width} by ${height}`);
            }
        });
    }

    for (const name of ['menu', 'tiered menu']) {
        const { open: openPanel, panel } = PANELS[name];

        test(`${name}: its last item is chosen by a finger`, async ({ page }) => {
            await open(page, 'center', 390, 700, '', 'many');
            await openPanel(page);
            await expectScrolls(page, panel);
            const { x, y, width, height } = (await last(page, panel).boundingBox())!;
            await page.touchscreen.tap(x + width / 2, y + height / 2);
            await expect(page.locator('agl-verify-root')).toHaveAttribute('data-chosen', 'Item 30');
            await expect(page.locator(panel)).toBeHidden();
        });

        test(`${name}: the item the keys are on is in view`, async ({ page }) => {
            await open(page, 'center', 390, 700, '', 'many');
            await openPanel(page);
            await measure(page, panel);
            for (const key of ['End', 'Home', 'ArrowDown']) {
                await page.keyboard.press(key);
                await expect
                    .poll(
                        () =>
                            page.locator(`${panel} li.p-focus`).evaluate((e, selector) => {
                                const [item, box] = [e, e.closest(selector)!].map((c) => c.getBoundingClientRect());
                                return item.top >= box.top && item.bottom <= box.bottom;
                            }, panel),
                        { message: key }
                    )
                    .toBe(true);
            }
        });
    }

    test('a scroll that gets to the end of a menu does not go on to the page', async ({ page, browserName }) => {
        test.skip(browserName === 'webkit', 'Playwright has no wheel for WebKit on a phone');
        await open(page, 'center', 390, 700, '', 'many');
        // What scrolls is a box in the page, as in many applications, and a scroll of that closes a menu.
        const more = await page.locator('main').evaluate((e) => {
            document.body.style.overflow = 'hidden';
            Object.assign(e.style, { height: '100vh', boxSizing: 'border-box', overflow: 'auto' });
            return e.scrollHeight - e.clientHeight;
        });
        expect(more, 'the box can be scrolled').toBeGreaterThan(50);
        await PANELS.menu.open(page);
        await measure(page, '.p-menu-overlay');
        await page.mouse.move(195, 350);
        for (let i = 0; i < 12; i++) {
            await page.mouse.wheel(0, 300);
            await page.waitForTimeout(40);
        }
        await expect(last(page, '.p-menu-overlay')).toBeInViewport({ ratio: 1 });
        expect(await page.locator('main').evaluate((e) => e.scrollTop)).toBe(0);
    });

    test('a tiered menu that grows by a submenu is placed again', async ({ page }) => {
        await open(page, 'center', 390, 800);
        await page.locator('main').evaluate((e) => {
            e.style.paddingBlock = '900px';
            window.scrollTo(0, window.scrollY + document.querySelector('#tiered button')!.getBoundingClientRect().bottom - 690);
        });
        await PANELS['tiered menu'].open(page);
        const before = await measure(page, '.p-tieredmenu-overlay');
        await page.locator('.p-tieredmenu-overlay li').first().click();
        await expect(page.getByText('As a picture')).toBeVisible();
        const after = await measure(page, '.p-tieredmenu-overlay');
        expect(after.bottom - after.top).toBeGreaterThan(before.bottom - before.top + 60);
        expect(after.bottom).toBeLessThanOrEqual(793.5);
    });

    test('a filter panel is placed again when it gets another rule', async ({ page }) => {
        await open(page, 'center', 390);
        const { open: openPanel, panel } = PANELS['filter of the first column'];
        await openPanel(page);
        const one = await measure(page, panel);
        await page.keyboard.press('Escape');
        await expect(page.locator(panel)).toBeHidden();

        // Room under its button for one rule, not for two.
        const height = Math.round(one.bottom - one.top) + 60;
        await open(page, 'center', 390, height);
        await page.locator('main').evaluate((e) => {
            e.style.paddingBlock = '900px';
            window.scrollTo(0, window.scrollY + document.querySelector('#table th .p-datatable-column-filter-button')!.getBoundingClientRect().top - 5);
        });
        await openPanel(page);
        await measure(page, panel);
        await page.getByRole('button', { name: 'Add Rule' }).click();
        await expect(page.locator('.p-datatable-filter-rule')).toHaveCount(2);
        await expectScrolls(page, panel, 'two rules');

        // The list of a field in it opens, and stays open for a choice.
        await page.locator(`${panel} .p-datatable-filter-constraint-dropdown`).last().click();
        await measure(page, '.p-select-overlay');
        const option = page.locator('.p-select-option', { hasText: 'Contains' }).first();
        await expect(option).toBeInViewport({ ratio: 1 });
        // Not `option.click()`: in WebKit that scrolls the panel first, and a scroll closes the list.
        const { x, y, width, height: high } = (await option.boundingBox())!;
        await page.mouse.click(x + width / 2, y + high / 2);
        await expect(page.locator(`${panel} .p-datatable-filter-constraint-dropdown`).last()).toContainText('Contains');

        // With one rule again it needs no scrolling.
        await page.getByRole('button', { name: 'Remove Rule' }).last().click();
        await expect(page.locator('.p-datatable-filter-rule')).toHaveCount(1);
        await measure(page, panel);
        expect(await page.locator(panel).evaluate((e) => [e.style.overflowY, e.style.maxHeight])).toEqual(['', '']);
    });
});

test.describe('with a mouse', () => {
    test.use({ isMobile: false, hasTouch: false });

    const MENU = '.p-tieredmenu-overlay';
    const SUBMENU = `${MENU} .p-tieredmenu-submenu`;
    /** A wide screen this high, with the opener of the tiered menu `y` pixels down it, and the menu open. */
    const onLowScreen = async (page: Page, height: number, y: number, items = '', at = 'start') => {
        await open(page, at, 1100, height, '', items);
        await page.locator('main').evaluate((e, top) => {
            e.style.paddingBlock = '900px';
            window.scrollTo(0, window.scrollY + document.querySelector('#tiered button')!.getBoundingClientRect().top - top);
        }, y);
        await PANELS['tiered menu'].open(page);
        return measure(page, MENU);
    };
    /** What is on the screen in the middle of the item that says this. */
    const seen = (page: Page, text: string) =>
        page.locator(MENU).getByText(text, { exact: true }).evaluate((e) => {
            const { left, top, width, height } = e.getBoundingClientRect();
            return document.elementFromPoint(left + width / 2, top + height / 2)?.textContent?.trim();
        });

    test('on a wide screen with little height a tall tiered menu scrolls to its end, and shows its submenus', async ({ page }) => {
        for (const y of [40, 380]) {
            await onLowScreen(page, 500, y, 'many');
            await page.locator(`${MENU} li`).first().click();
            await expect(page.getByText('As a picture')).toBeVisible();
            await measure(page, MENU);
            for (const label of ['As a spreadsheet', 'As a PDF', 'As a picture', 'Share']) expect(await seen(page, label), label).toBe(label);
            await expectScrolls(page, MENU, `from ${y}`);
            await page.getByText('Item 30', { exact: true }).click();
            await expect(page.locator('agl-verify-root')).toHaveAttribute('data-chosen', 'Item 30');
        }
    });

    test('on a wide screen a submenu with no room under its item is whole, beside the menu', async ({ page }) => {
        await onLowScreen(page, 800, 40);
        await page.locator(`${MENU} li`).first().click();
        const { top, bottom } = await measure(page, SUBMENU);

        // The menu has the room under its button. Its submenu, which is taller, would end where the screen does.
        const height = Math.round(bottom - top) + 70;
        const low = await onLowScreen(page, height, 30);
        expect(low.top, 'the menu is under its button').toBeGreaterThan(40);
        await page.locator(`${MENU} li`).first().click();
        const now = await measure(page, SUBMENU);
        expect(now.top).toBeGreaterThan(6.5);
        expect(height - now.bottom).toBeGreaterThan(6.5);
        const menu = (await page.locator(MENU).boundingBox())!;
        expect(now.left).toBeGreaterThanOrEqual(menu.x + menu.width - 8); // Beside the item, which is inside the border.
        for (const label of ['As a spreadsheet', 'As a picture']) expect(await seen(page, label), label).toBe(label);
    });

    test('a submenu wider than the menu does not cover it where it opens to the left', async ({ page }) => {
        await onLowScreen(page, 800, 40, '', 'end');
        await page.addStyleTag({ content: '.p-tieredmenu-submenu { width: 320px; }' });
        await page.locator(`${MENU} li`).first().click();
        const { left, right } = await measure(page, SUBMENU);
        const menu = (await page.locator(MENU).boundingBox())!;
        expect(menu.width, 'the submenu is wider').toBeLessThan(300);
        expect(left).toBeGreaterThan(0);
        expect(1100 - right).toBeLessThanOrEqual(menu.x + 8);
        expect(await seen(page, 'Share')).toBe('Share');
    });

    test('on a wide screen a submenu taller than the screen opens in the list, which scrolls', async ({ page }) => {
        // The menu fits, its first submenu does not.
        const { top, bottom } = await onLowScreen(page, 800, 40);
        await onLowScreen(page, Math.round(bottom - top) + 10, 30);
        await expect(page.locator(MENU)).not.toHaveClass(/mobile/);
        await page.locator(`${MENU} li`).first().click();
        await expect(page.locator(MENU)).toHaveClass(/mobile/);
        await expectScrolls(page, MENU, 'with the submenu');
        await page.getByText('As a spreadsheet').click();
        await expect(page.locator('agl-verify-root')).toHaveAttribute('data-chosen', 'As a spreadsheet');
    });

    test('on a wide screen with the height for it a tiered menu opens its submenus beside it, by hovering too', async ({ page }) => {
        await onLowScreen(page, 800, 40);
        await page.locator(`${MENU} li`).first().click();
        await expect(page.getByText('As a PDF')).toBeVisible();
        await page.locator(MENU).getByText('Share', { exact: true }).hover();
        await expect(page.getByText('By mail')).toBeVisible();
        const share = (await page.locator(`${MENU} li`, { hasText: 'By mail' }).first().boundingBox())!;
        const { left, top } = await measure(page, `${SUBMENU}:has-text("By mail")`);
        expect(Math.abs(left - share.x - share.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(top - share.y), 'in line with its item').toBeLessThanOrEqual(1);
        await expect(page.locator(MENU)).not.toHaveClass(/mobile/);
    });
});

test('on a wide touch screen one tap opens a submenu, and a tap on another item moves on to that', async ({ page }) => {
    // The browser says a finger entered the item, then that it clicked it: the first opened the submenu and the second closed it.
    await open(page, 'start', 1100);
    await PANELS['tiered menu'].open(page);
    await measure(page, '.p-tieredmenu-overlay');
    const tap = async (label: string) => {
        const { x, y, width, height } = (await page.locator('.p-tieredmenu-item-content:visible', { hasText: label }).first().boundingBox())!;
        await page.touchscreen.tap(x + width / 2, y + height / 2);
    };
    for (const [label, inside, other] of [
        ['Export', 'As a PDF', 'By mail'],
        ['Share', 'By mail', 'As a PDF']
    ]) {
        await tap(label);
        await expect(page.getByText(inside)).toBeVisible();
        await expect(page.getByText(other)).toBeHidden();
    }
    await tap('Share');
    await expect(page.getByText('By mail')).toBeHidden();
});
