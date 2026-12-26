import { expect, test, type Page } from '@playwright/test';
import { calendarsDrawn } from './calendars-drawn';

/**
 * DatePicker's time picker, for a screen reader. A browser probe of a consumer app found, on the
 * library as it stood after 22.7.9 (both inherited from upstream):
 * - the time picker's buttons change the time shown, and nothing announced the new time;
 * - the AM/PM buttons both switch between AM and PM, yet were named "am" and "pm": the one named for
 *   the half of the day shown switched away from it.
 * Range and multiple selection, the other buttons, Tab in the panel and the time-only picker passed.
 * The page is apps/verify/src/probes.ts, case `datepicker-time`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=datepicker-time');
    await expect(page.locator('#sec-datepicker-time')).toBeVisible();
    await calendarsDrawn(page);
    return errors;
}

const picker = (page: Page) => page.locator('agl-datepicker.dpt-call');
/** The live region that holds the time shown. */
const announced = (page: Page) => picker(page).locator('[aria-live]').filter({ hasText: /^\d\d:\d\d/ });
/** The AM/PM buttons: the last two of the eight time buttons (hour, minute and second come first). */
const ampm = (page: Page, i: number) => picker(page).locator('[data-pc-group-section="timepickerbutton"] button').nth(6 + i);

test('the new time is announced after Next Hour and Next Minute, pressed from the keyboard', async ({ page }) => {
    const errors = await open(page);

    await picker(page).getByRole('button', { name: 'Next Hour' }).focus();
    await page.keyboard.press('Enter');
    await expect(announced(page)).toHaveText('11:30:00 AM');

    await picker(page).getByRole('button', { name: 'Next Minute' }).focus();
    await page.keyboard.press('Space');
    await expect(announced(page)).toHaveText('11:31:00 AM');
    expect(errors).toEqual([]);
});

test('each AM/PM button gives the half of the day it is named for', async ({ page }) => {
    const errors = await open(page);

    await expect(picker(page).locator('[data-pc-group-section="timepickerbutton"] button')).toHaveCount(8);
    for (const i of [0, 1, 0, 1]) {
        const name = (await ampm(page, i).getAttribute('aria-label'))!;
        expect(['am', 'pm']).toContain(name);
        await ampm(page, i).focus();
        await page.keyboard.press('Enter');
        await expect(announced(page)).toHaveText(new RegExp(` ${name.toUpperCase()}$`));
    }
    expect(errors).toEqual([]);
});
