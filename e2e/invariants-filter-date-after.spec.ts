import { expect, test, type Page } from '@playwright/test';

/**
 * Filtering a table with "date is after" leaves the row data as it was. Found by the property
 * "every matcher leaves the row value and the filter value as they were" in
 * packages/angulux/src/api/filterservice.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `filter-date-after`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=filter-date-after');
    await expect(page.locator('#sec-filter-date-after')).toBeVisible();
}

test('table — filtering with "date is after" keeps the time of day in every row', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const time = (id: string) => page.locator(`[data-visit="${id}"] .time`);
    await expect(time('v2')).toHaveText('15:30');

    await page.locator('#fda-after').click();
    await expect(page.locator('[data-visit]')).toHaveCount(2);
    await expect(time('v2')).toHaveText('15:30');
    await expect(time('v3')).toHaveText('09:05');

    // The rows are the application's own objects: clearing the filter must give them back unchanged.
    await page.locator('#fda-clear').click();
    await expect(page.locator('[data-visit]')).toHaveCount(3);
    await expect(time('v2')).toHaveText('15:30');
    await expect(time('v3')).toHaveText('09:05');
    expect(errors).toEqual([]);
});
