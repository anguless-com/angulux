import { expect, test, type Page } from '@playwright/test';

/**
 * A field the user cannot change offers no clear icon, so its value stays. Found by a browser
 * probe of a consumer app on 22.6.34: the icon emptied a disabled or read-only InputNumber and a
 * disabled Password, and with a reactive form disabled, the form value too.
 * The page is apps/verify/src/probes.ts, case `clear-icons`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/probes?case=clear-icons');
    await expect(page.locator('#sec-clear-icons')).toBeVisible();
}

test('clear icons — a disabled or read-only number and a disabled password offer none, and keep their values', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const section = page.locator('#sec-clear-icons');

    await expect(section.locator('#ci-number-disabled-field .p-inputnumber-clear-icon')).toHaveCount(0);
    await expect(section.locator('#ci-number-readonly-field .p-inputnumber-clear-icon')).toHaveCount(0);
    await expect(section.locator('#ci-password-disabled-field .p-password-clear-icon')).toHaveCount(0);
    await expect(page.locator('#ci-number-disabled')).toHaveValue('42');
    await expect(page.locator('#ci-number-readonly')).toHaveValue('7');
    await expect(page.locator('#ci-password-disabled')).toHaveValue('secret');
    expect(errors).toEqual([]);
});

test('clear icons — a form that is disabled offers none on its number field, and its value stays', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const section = page.locator('#sec-clear-icons');

    await expect(section.locator('#ci-form-field .p-inputnumber-clear-icon')).toHaveCount(1);
    await page.locator('#ci-form-toggle').click();
    await expect(page.locator('#ci-form')).toBeDisabled();
    await expect(section.locator('#ci-form-field .p-inputnumber-clear-icon')).toHaveCount(0);
    await expect(page.locator('#ci-form-value')).toHaveText('12');
    expect(errors).toEqual([]);
});

test('clear icons — a field the user can change still offers one, and it empties the field', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const section = page.locator('#sec-clear-icons');

    await section.locator('#ci-number-field .p-inputnumber-clear-icon').click();
    await expect(page.locator('#ci-number')).toHaveValue('');
    await expect(page.locator('#ci-number-value')).toHaveText('null');
    expect(errors).toEqual([]);
});
