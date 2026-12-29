import { expect, test, type Page } from '@playwright/test';
import { calendarsDrawn } from './calendars-drawn';

/**
 * DatePicker across months, from the keyboard, and `responsiveOptions`. A browser probe of a consumer
 * app on 22.7.9 found, all inherited from upstream:
 * - the right arrow on a Saturday and the left arrow on a Sunday went to another month, and at the
 *   edge of a month the up and down arrows went to its first or last day, not a week on or back;
 * - with two months, the right arrow from the last day of the first went back to the first day of
 *   the first, and PageUp from the second threw and left focus where it was;
 * - past the last month shown, or before the first, focus went to the first or last day of the
 *   months shown, not to the next or previous day;
 * - with two months, Enter on Next Month sent focus to the page, since the first month's Next
 *   Month button, which is hidden, was the one given focus;
 * - `responsiveOptions` did nothing: every month stayed shown on a narrow screen.
 * The page is apps/verify/src/probes.ts, case `datepicker-months`. The window is 1280 pixels wide,
 * below the 1400px breakpoint of the third picker.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/probes?case=datepicker-months');
    await expect(page.locator('#sec-datepicker-months')).toBeVisible();
    await calendarsDrawn(page);
    return errors;
}

/** Puts focus on a day of a picker, as the keyboard leaves it, and returns a locator for a day. */
async function from(page: Page, picker: string, date: string) {
    // A day of another month is shown greyed in the grid next to it, and marked aria-disabled.
    await page.locator(`agl-datepicker.${picker} span[data-date="${date}"]:not([aria-disabled])`).evaluate((day: HTMLElement) => {
        day.tabIndex = 0;
        day.focus();
    });
    return (key: string) => page.locator(`agl-datepicker.${picker} span[data-date="${key}"]:not([aria-disabled]):visible`);
}

const grids = (page: Page, picker: string) => page.locator(`agl-datepicker.${picker} table[role="grid"]:visible`);

test('one month — the arrows go to the next or previous day and the same weekday a week on, across rows and months', async ({ page }) => {
    const errors = await open(page);

    const day = await from(page, 'dpm-one', '2026-11-12');
    await page.keyboard.press('ArrowRight');
    await expect(day('2026-11-13')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(day('2026-11-12')).toBeFocused();

    await from(page, 'dpm-one', '2026-11-29');
    await page.keyboard.press('ArrowDown');
    await expect(day('2027-0-5')).toBeFocused();
    await expect(grids(page, 'dpm-one')).toHaveAttribute('aria-label', 'January 2027');
    expect(errors).toEqual([]);
});

test('two months — the right arrow and PageUp move between the two months shown', async ({ page }) => {
    const errors = await open(page);

    const day = await from(page, 'dpm-two', '2026-11-31');
    await page.keyboard.press('ArrowRight');
    await expect(day('2027-0-1')).toBeFocused();

    await from(page, 'dpm-two', '2027-0-15');
    await page.keyboard.press('PageUp');
    await expect(day('2026-11-15')).toBeFocused();
    expect(errors).toEqual([]);
});

test('two months — past the last month shown, and before the first, focus goes to the next or previous day', async ({ page }) => {
    const errors = await open(page);

    const day = await from(page, 'dpm-two', '2027-0-31');
    await page.keyboard.press('ArrowRight');
    await expect(day('2027-1-1')).toBeFocused();
    await expect(grids(page, 'dpm-two')).toHaveCount(2);
    await expect(grids(page, 'dpm-two').first()).toHaveAttribute('aria-label', 'January 2027');

    await from(page, 'dpm-two', '2027-0-1');
    await page.keyboard.press('ArrowUp');
    await expect(day('2026-11-25')).toBeFocused();
    expect(errors).toEqual([]);
});

test('two months — Enter on Next Month moves on a month and keeps focus on the button', async ({ page }) => {
    const errors = await open(page);
    const next = page.locator('agl-datepicker.dpm-two').getByRole('button', { name: 'Next Month' }).locator('visible=true');

    await next.focus();
    await page.keyboard.press('Enter');
    await expect(grids(page, 'dpm-two').first()).toHaveAttribute('aria-label', 'January 2027');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(grids(page, 'dpm-two').first()).toHaveAttribute('aria-label', 'February 2027');
    expect(errors).toEqual([]);
});

test('responsiveOptions — one month is shown below the breakpoint, its Next Month button works, and the arrows stay on shown days', async ({ page }) => {
    const errors = await open(page);
    const picker = page.locator('agl-datepicker.dpm-narrow');

    await expect(grids(page, 'dpm-narrow')).toHaveCount(1);
    await expect(grids(page, 'dpm-narrow')).toHaveAttribute('aria-label', 'December 2026');
    await picker.getByRole('button', { name: 'Next Month' }).locator('visible=true').click();
    await expect(grids(page, 'dpm-narrow')).toHaveAttribute('aria-label', 'January 2027');

    await picker.getByRole('button', { name: 'Previous Month' }).locator('visible=true').click();
    const day = await from(page, 'dpm-narrow', '2026-11-31');
    await page.keyboard.press('ArrowRight');
    await expect(day('2027-0-1')).toBeFocused();
    await expect(grids(page, 'dpm-narrow')).toHaveCount(1);
    expect(errors).toEqual([]);
});

test('a range that began last month opens on the month of its first day', async ({ page }) => {
    // The range of lux-hover.ts runs from three days before today to three days after.
    await page.clock.setFixedTime(new Date(2027, 0, 2, 10, 0, 0));
    await page.goto('/lux-hover');
    const range = page.locator('#range');

    await expect(range.locator('table[role="grid"]')).toHaveAttribute('aria-label', 'December 2026');
    await expect(range.locator('span[data-date="2026-11-30"].p-datepicker-day-selected')).toBeVisible();
});
