import { expect, test, type Page } from '@playwright/test';

/**
 * A tree table sorted by several columns puts its rows in the order single sort would, and lets
 * the next column decide between two rows that tie on the first. Found by the properties "gives
 * opposite answers when the two rows swap places" and "breaks a tie on the first column with the
 * second" in packages/angulux/src/treetable/treetable.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `treetable-multisort`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=treetable-multisort');
    await expect(page.locator('#sec-treetable-multisort')).toBeVisible();
}

const order = (page: Page, table: string) => page.locator(`#${table} [data-row]`).evaluateAll((rows) => rows.map((row) => row.getAttribute('data-row')));

test('treetable — rows on the same day are ordered by the second sort column', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await expect(page.locator('#tms-dates [data-row]')).toHaveCount(4);
    expect(await order(page, 'tms-dates')).toEqual(['bravo', 'alpha', 'charlie', 'delta']);
    expect(errors).toEqual([]);
});

test('treetable — multiple sort puts an empty cell where single sort does', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await expect(page.locator('#tms-single [data-row]')).toHaveCount(4);
    expect(await order(page, 'tms-single')).toEqual(['none', 'alpha', 'omega', 'zeta']);
    expect(await order(page, 'tms-empty')).toEqual(['none', 'alpha', 'omega', 'zeta']);
    expect(errors).toEqual([]);
});
