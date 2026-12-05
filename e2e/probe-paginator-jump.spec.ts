import { expect, test, type Page } from '@playwright/test';

/**
 * The paginator's jump-to-page controls. A browser probe of a consumer app on 22.7.3 found that
 * the number input had no accessible name, and that the dropdown's name went on the agl-select
 * host, which takes no focus, so the combobox announced its value ("1") as its name.
 * The page is apps/verify/src/probes.ts, case `paginator-jump`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

test('paginator jump — both jump controls and the rows-per-page choice have names, and the input jumps', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/probes?case=paginator-jump');
    const section = page.locator('#sec-paginator-jump');
    await expect(section).toBeVisible();

    await expect(section.getByRole('combobox', { name: 'Jump to Page Dropdown' })).toBeVisible();
    await expect(section.getByRole('combobox', { name: 'Rows per page' })).toBeVisible();
    const input = section.getByRole('spinbutton', { name: 'Jump to Page Input' });
    await expect(input).toBeVisible();
    await expect(section.locator('agl-select[aria-label]')).toHaveCount(0);

    await input.click();
    await input.press('ControlOrMeta+a');
    await input.pressSequentially('7');
    await input.press('Enter');
    await expect(section.locator('[aria-current=page]')).toHaveText('7');
    expect(errors).toEqual([]);
});
