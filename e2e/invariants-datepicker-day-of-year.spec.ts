import { expect, test, type Page } from '@playwright/test';

/**
 * DatePicker reads a day-of-year date as the day it names. Found by the property
 * parse(format(d)) === d in packages/angulux/src/datepicker/datepicker.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `datepicker-day-of-year`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=datepicker-day-of-year');
    await expect(page.locator('#sec-datepicker-day-of-year')).toBeVisible();
}

test('datepicker — a day-of-year date typed into the field is the day it names', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const input = page.locator('#ddy-input');
    const value = page.locator('#ddy-value');
    // Typed key by key: the picker reads its input only after a keydown, as a user produces.

    // Day 60 of 2041 is March 1. It was read as March 4.
    await input.clear();
    await input.pressSequentially('2041-060');
    await expect(value).toHaveText('Fri Mar 01 2041');

    // Day 61 of the leap year 2040 is March 1 too. It was rejected as an invalid date.
    await input.clear();
    await input.pressSequentially('2040-061');
    await expect(value).toHaveText('Thu Mar 01 2040');

    // A January day, the one month the old code could get right by luck.
    await input.clear();
    await input.pressSequentially('2041-015');
    await expect(value).toHaveText('Tue Jan 15 2041');
    expect(errors).toEqual([]);
});
