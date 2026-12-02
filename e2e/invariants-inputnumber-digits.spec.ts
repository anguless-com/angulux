import { expect, test, type Page } from '@playwright/test';

/**
 * InputNumber reads back every digit in locales that write their own digits. Found by the property
 * parse(format(n)) === n in packages/angulux/src/inputnumber/inputnumber.properties.spec.ts.
 * The page is apps/verify/src/invariants.ts, case `inputnumber-digits`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/invariants?case=inputnumber-digits');
    await expect(page.locator('#sec-inputnumber-digits')).toBeVisible();
}

test('inputnumber — a number with the digit one in Arabic (Egypt) steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#ind-arabic');
    await field.focus();
    await field.press('ArrowUp');
    // 10 used to read back as 0, so the step gave 1.
    await expect(page.locator('#ind-arabic-value')).toHaveText('11');
    expect(errors).toEqual([]);
});

test('inputnumber — a number with the digit one in Bengali steps up from the value it shows', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const field = page.locator('#ind-bengali');
    await field.focus();
    await field.press('ArrowUp');
    await expect(page.locator('#ind-bengali-value')).toHaveText('16');
    expect(errors).toEqual([]);
});
