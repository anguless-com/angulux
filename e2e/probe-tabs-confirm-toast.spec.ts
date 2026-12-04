import { expect, test, type Page } from '@playwright/test';

/**
 * Three keyboard paths a browser probe of a consumer app on 22.7.1 found broken: Escape with focus
 * on a tab did not close the modal dialog around the tabs; a confirmation opened with focus on its
 * reject button, so Enter rejected; closing a toast from the keyboard dropped focus to the page.
 * The page is apps/verify/src/probes.ts, case `tabs-confirm-toast`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    await page.goto('/probes?case=tabs-confirm-toast');
    await expect(page.locator('#sec-tabs-confirm-toast')).toBeVisible();
}

test('tabs confirm toast — Escape with focus on a tab closes the modal dialog around the tabs', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#tct-open').click();
    const dialog = page.getByRole('dialog', { name: 'Settings' });
    await expect(dialog).toBeVisible();
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.p-dialog'))).toBe(true);

    await dialog.getByRole('tab', { name: 'General' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByRole('tab', { name: 'Privacy' })).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
});

test('tabs confirm toast — a confirmation opens with focus on accept, so Enter accepts, and focus goes back', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#tct-save').focus();
    await page.keyboard.press('Enter');
    const confirm = page.getByRole('alertdialog', { name: 'Save the changes?' });
    await expect(confirm).toBeVisible();

    await expect(confirm.locator('.p-confirmdialog-accept-button')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(confirm).toBeHidden();
    await expect(page.locator('#tct-result')).toHaveText('accepted');
    await expect(page.locator('#tct-save')).toBeFocused();
    expect(errors).toEqual([]);
});

test('tabs confirm toast — closing a toast from the keyboard puts focus back where it was', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#tct-notify').click();
    const toast = page.locator('.p-toast-message');
    await expect(toast).toBeVisible();
    const close = toast.getByRole('button');

    // The toast comes first in the section, so Shift+Tab from the first button reaches it.
    await page.locator('#tct-open').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(toast).toBeHidden();
    await expect(page.locator('#tct-open')).toBeFocused();
    expect(errors).toEqual([]);
});
