import { expect, test, type Page } from '@playwright/test';

/**
 * DatePicker reads ticks (format `!`, 100 ns steps since the year 1) as the day they name. Ticks pass
 * `Number.MAX_SAFE_INTEGER`, so the number read is off by a few hundred ticks, and the fraction of a
 * millisecond was cut off: before 1970 that moved the last millisecond of a day into the next one.
 * Found by the property parse(format(d)) === d in
 * packages/angulux/src/datepicker/datepicker.properties.spec.ts (CI seed 412457566). The page is
 * apps/verify/src/invariants.ts, case `datepicker-ticks`.
 */

// The day a moment falls on depends on the zone; these values name days in UTC.
test.use({ timezoneId: 'UTC' });

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=datepicker-ticks');
    await expect(page.locator('#sec-datepicker-ticks')).toBeVisible();
}

test('datepicker — the last millisecond of 31 December 1969, typed as ticks, is 31 December', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const input = page.locator('#dtk-input');
    const value = page.locator('#dtk-value');
    // Typed key by key: the picker reads its input only after a keydown, as a user produces.

    // 1969-12-31T23:59:59.999Z exactly, the text the picker itself writes for it. It read as
    // 1 January 1970.
    await input.clear();
    await input.pressSequentially('621355967999990000');
    await expect(value).toHaveText('Wed Dec 31 1969');

    // Noon on 15 June 2026 still reads.
    await input.clear();
    await input.pressSequentially('639171216000000000');
    await expect(value).toHaveText('Mon Jun 15 2026');
    expect(errors).toEqual([]);
});
