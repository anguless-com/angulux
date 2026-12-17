import { expect, test, type Page } from '@playwright/test';

/**
 * DatePicker reads epoch milliseconds (format `@`) outside the years 1970 to 5138. Found by the
 * property parse(format(d)) === d in packages/angulux/src/datepicker/datepicker.properties.spec.ts,
 * once its generator drew years from 1000 to 9999. The page is apps/verify/src/invariants.ts,
 * case `datepicker-epoch`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=datepicker-epoch');
    await expect(page.locator('#sec-datepicker-epoch')).toBeVisible();
}

test('datepicker — a day before 1970 and a day after 5138, typed as epoch milliseconds, are the days they name', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const input = page.locator('#dep-input');
    const value = page.locator('#dep-value');
    // Typed key by key: the picker reads its input only after a keydown, as a user produces.

    // Noon UTC on 1 January 1965, the same day in every time zone from UTC-11 to UTC+11. A minus
    // sign was not read, so the field kept no date.
    await input.clear();
    await input.pressSequentially('-157723200000');
    await expect(value).toHaveText('Fri Jan 01 1965');

    // Noon UTC on 15 June 6000: 15 digits, one more than were read.
    await input.clear();
    await input.pressSequentially('127188878400000');
    await expect(value).toHaveText('Thu Jun 15 6000');

    // A day inside the old range still reads.
    await input.clear();
    await input.pressSequentially('1781524800000');
    await expect(value).toHaveText('Mon Jun 15 2026');
    expect(errors).toEqual([]);
});
