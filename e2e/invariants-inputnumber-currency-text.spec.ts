import { expect, test, type Page } from '@playwright/test';

/**
 * InputNumber removes the currency text whole when it reads its own text back. Found by the
 * property parse(format(n)) === n in packages/angulux/src/inputnumber/inputnumber.properties.spec.ts,
 * once its generator covered Arabic, the dirham and `currencyDisplay`. The page is
 * apps/verify/src/invariants.ts, case `inputnumber-currency-text`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=inputnumber-currency-text');
    await expect(page.locator('#sec-inputnumber-currency-text')).toBeVisible();
}

test('inputnumber — 1.50 dirhams in Arabic steps up to 2.50, not from 150', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#ict-dirham');
    // The symbol (dal, dot, alef with hamza below, dot) holds the same point as the number.
    await expect(field).toHaveValue(/1\.50/);
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#ict-dirham-value')).toHaveText('2.5');
    await expect(field).toHaveValue(/2\.50/);
    expect(errors).toEqual([]);
});

test('inputnumber — an amount written as "US dollars" steps up from the amount it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#ict-named');
    await expect(field).toHaveValue('1,234.50 US dollars');
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#ict-named-value')).toHaveText('1235.5');
    await expect(field).toHaveValue('1,235.50 US dollars');
    expect(errors).toEqual([]);
});

test('inputnumber — a Swiss German field written as "US-Dollar" opens and steps up', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#ict-swiss-named');
    // The hyphen in the name made the parser's character class an invalid range, which threw.
    await expect(field).toHaveValue('12.00 US-Dollar');
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#ict-swiss-named-value')).toHaveText('13');
    await expect(field).toHaveValue('13.00 US-Dollar');
    expect(errors).toEqual([]);
});
