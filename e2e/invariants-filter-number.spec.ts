import { expect, test, type Page } from '@playwright/test';

/**
 * A number given to the "starts with" and "ends with" filters filters the rows. Found by the
 * property "answers a numeric filter value without throwing" in
 * packages/angulux/src/api/filterservice.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `filter-number`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=filter-number');
    await expect(page.locator('#sec-filter-number')).toBeVisible();
}

test('table — a number given to "starts with" and "ends with" filters the rows instead of throwing', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const rows = page.locator('[data-part]');
    await expect(rows).toHaveCount(4);

    await page.locator('#fnu-starts').click();
    await expect(rows).toHaveCount(2);
    await expect(page.locator('[data-part="1207"]')).toBeVisible();
    await expect(page.locator('[data-part="1250"]')).toBeVisible();

    await page.locator('#fnu-ends').click();
    await expect(rows).toHaveCount(2);
    await expect(page.locator('[data-part="1207"]')).toBeVisible();
    await expect(page.locator('[data-part="3127"]')).toBeVisible();
    expect(errors).toEqual([]);
});
