import { expect, test, type Page } from '@playwright/test';
import { calendarsDrawn } from './calendars-drawn';

/**
 * DatePicker's month and year views, from the keyboard. A browser probe of a consumer app found, on
 * the library as it stood after 22.7.10's fixes were merged (all inherited from upstream):
 * - in an inline month or year view, the Tab stop stayed on the first month or year, not the one
 *   the app's value chose;
 * - Tab in an inline year view went round the view's own controls and never left it;
 * - ArrowUp on the first row, or ArrowDown on the last, took the Tab stop from the month or year
 *   and gave it to none.
 * Moving between the day, month and year views, choosing a month or a year, and Escape passed.
 * A screen reader was given the months and years as plain text, the chosen one marked by its colour
 * alone; they are grids now, as the day view is.
 * The page is apps/verify/src/probes.ts, case `datepicker-month-year`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=datepicker-month-year');
    await expect(page.locator('#sec-datepicker-month-year')).toBeVisible();
    await calendarsDrawn(page);
    return errors;
}

/** The month cells of a picker, January first. The chosen one also holds its name in a live region. */
const months = (page: Page, picker: string) => page.locator(`agl-datepicker.${picker} [data-pc-section="month"]`);

/** Tabs from `from` until focus reaches `to`, and returns the cells passed on the way. */
async function tabTo(page: Page, from: string, to: string, back = false) {
    await page.locator(from).focus();
    const seen: string[] = [];
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press(back ? 'Shift+Tab' : 'Tab');
        if (await page.locator(to).evaluate((el) => el === document.activeElement)) return seen;
        seen.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.firstChild?.textContent?.trim() ?? ''));
    }
    throw new Error(`Tab never reached ${to}: ${seen.join(' > ')}`);
}

test('inline month view — the chosen month is the Tab stop, and Tab goes on past the calendar', async ({ page }) => {
    const errors = await open(page);

    const passed = await tabTo(page, '#dpy-month-before', '#dpy-month-after');
    expect(passed).toContain('Mar');
    expect(passed).not.toContain('Jan');
    expect(errors).toEqual([]);
});

test('inline year view — the chosen year is the Tab stop, and Tab goes on past the calendar', async ({ page }) => {
    const errors = await open(page);

    const passed = await tabTo(page, '#dpy-year-before', '#dpy-year-after');
    expect(passed).toContain('2026');
    expect(errors).toEqual([]);
});

test('month view — ArrowUp on the first row keeps the month the Tab stop', async ({ page }) => {
    const errors = await open(page);
    const march = months(page, 'dpy-month').nth(2);

    await march.focus();
    await page.keyboard.press('ArrowUp');
    await expect(march).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#dpy-month-after')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(march).toBeFocused();
    expect(errors).toEqual([]);
});

test('month and year views — grids of rows, the chosen month and year selected for a screen reader', async ({ page }) => {
    const errors = await open(page);

    for (const [picker, title, rows, chosen] of [['dpy-month', '2026', 4, 'Mar'], ['dpy-year', '2020 - 2029', 5, '2026']] as const) {
        const grid = page.locator(`agl-datepicker.${picker}`).getByRole('grid', { name: title, exact: true });
        await expect(grid.getByRole('row')).toHaveCount(rows);
        await expect(grid.getByRole('gridcell', { selected: true })).toHaveAccessibleName(chosen);
        await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(1);
    }
    expect(errors).toEqual([]);
});
