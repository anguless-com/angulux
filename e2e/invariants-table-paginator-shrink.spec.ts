import { expect, test, type Page } from '@playwright/test';

/**
 * A paginated table that loses rows while it shows a page that no longer exists moves to the last
 * page that does. Found by the property "moves to a page that exists when the record count drops,
 * by any amount" in packages/angulux/src/paginator/paginator.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `table-paginator-shrink`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=table-paginator-shrink');
    await expect(page.locator('#sec-table-paginator-shrink')).toBeVisible();
}

test('table — losing half its rows on the last page moves the table to its new last page', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const section = page.locator('#sec-table-paginator-shrink');
    await expect(section.locator('[data-order]')).toHaveCount(10);
    await expect(section.locator('[data-order="o91"]')).toBeVisible();
    await expect(section.locator('[data-pc-section="current"]')).toHaveText('91 to 100 of 100');

    await page.locator('#tps-keep').click();
    await expect(section.locator('[data-pc-section="current"]')).toHaveText('41 to 50 of 50');
    await expect(section.locator('[data-order]')).toHaveCount(10);
    await expect(section.locator('[data-order="o41"]')).toBeVisible();
    await expect(section.locator('[data-order="o50"]')).toBeVisible();
    await expect(section.locator('[aria-current="page"]')).toHaveText('5');
    expect(errors).toEqual([]);
});
