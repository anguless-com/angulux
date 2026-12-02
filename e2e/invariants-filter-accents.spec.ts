import { expect, test, type Page } from '@playwright/test';

/**
 * A plain-letter search ignores the accents of every Latin letter. Found by the property
 * "ignores accents, as it strips them from both sides" in
 * packages/angulux/src/api/filterservice.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `filter-accents`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=filter-accents');
    await expect(page.locator('#sec-filter-accents')).toBeVisible();
}

test('table — a plain-letter search finds names with Vietnamese letters and with decomposed accents', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const search = page.locator('#fac-search');
    const rows = page.locator('[data-person]');
    await expect(rows).toHaveCount(5);

    for (const [query, id] of [
        ['nguyen', 'an'],
        ['tran thi', 'binh'],
        ['quyen', 'quyen'],
        ['jose garcia', 'jose']
    ]) {
        await search.fill(query);
        await expect(rows, query).toHaveCount(1);
        await expect(page.locator(`[data-person="${id}"]`), query).toBeVisible();
    }
    expect(errors).toEqual([]);
});

test('table — a search with a comma finds a name that has a comma and an accent', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const rows = page.locator('[data-person]');
    await page.locator('#fac-search').fill(', h');
    await expect(rows).toHaveCount(1);
    await expect(page.locator('[data-person="hans"]')).toBeVisible();
    expect(errors).toEqual([]);
});
