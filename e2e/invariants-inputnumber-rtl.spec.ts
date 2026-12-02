import { expect, test, type Page } from '@playwright/test';

/**
 * InputNumber reads negative numbers back in right-to-left locales. Found by the property
 * parse(format(n)) === n in packages/angulux/src/inputnumber/inputnumber.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `inputnumber-rtl`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=inputnumber-rtl');
    await expect(page.locator('#sec-inputnumber-rtl')).toBeVisible();
}

test('inputnumber — a negative number in Arabic (Egypt) steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#inr-arabic');
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#inr-arabic-value')).toHaveText('-4');
    expect(errors).toEqual([]);
});

test('inputnumber — a negative amount in Hebrew steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#inr-hebrew');
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#inr-hebrew-value')).toHaveText('-4');
    expect(errors).toEqual([]);
});
