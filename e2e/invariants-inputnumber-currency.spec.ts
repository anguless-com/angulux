import { expect, test, type Page } from '@playwright/test';

/**
 * InputNumber in currency mode reads its own text back as its value. Found by the property
 * parse(format(n)) === n in packages/angulux/src/inputnumber/inputnumber.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `inputnumber-currency`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=inputnumber-currency');
    await expect(page.locator('#sec-inputnumber-currency')).toBeVisible();
}

test('inputnumber — a currency field with a prefix steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#inc-prefixed');
    await expect(field).toHaveValue(/1,234\.50/);
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#inc-prefixed-value')).toHaveText('1235.5');
    await expect(field).toHaveValue(/1,235\.50/);
    expect(errors).toEqual([]);
});

test('inputnumber — a currency field with a prefix keeps the digits typed into it', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#inc-prefixed');
    await field.selectText();
    await field.pressSequentially('42');
    await expect(page.locator('#inc-prefixed-value')).toHaveText('42');
    await expect(field).toHaveValue(/42\.00/);
    expect(errors).toEqual([]);
});

test('inputnumber — a negative amount in de-CH steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#inc-swiss');
    await expect(field).toHaveValue(/-5\.00/);
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#inc-swiss-value')).toHaveText('-4');
    expect(errors).toEqual([]);
});
