import { expect, test, type Page } from '@playwright/test';

/**
 * Tab out of a popover opened inside a modal dialog stays in the dialog. Found by a browser probe of
 * a consumer app on 22.6.35: the popover is appended to the body, so Tab past its last control went
 * on in document order, past the end of the page and onto the page behind the dialog's mask.
 * The page is apps/verify/src/probes.ts, case `popover-tab`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function openPopover(page: Page) {
    await page.goto('/probes?case=popover-tab');
    await page.locator('#pt-open').click();
    const dialog = page.getByRole('dialog', { name: 'Edit the task' });
    await expect(dialog).toBeVisible();
    // The dialog moves focus inside once it has entered (#272); a popover opened before that loses
    // its focus to the dialog's.
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.p-dialog'))).toBe(true);
    await page.locator('#pt-note').focus();
    await page.keyboard.press('Enter');
    const popover = page.locator('.p-popover');
    await expect(popover).toBeVisible();
    await expect(page.locator('#pt-text')).toBeFocused();
    return { dialog, popover };
}

const focusedId = (page: Page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

test('popover tab — Tab past the last control closes the popover and goes on to the field after its button, inside the dialog', async ({ page }) => {
    const errors = watchErrors(page);
    const { dialog, popover } = await openPopover(page);

    await page.keyboard.press('Tab');
    await expect(page.locator('#pt-done')).toBeFocused();
    await page.keyboard.press('Tab');

    await expect(popover).toBeHidden();
    await expect(page.locator('#pt-due'), `focus on ${await focusedId(page)}`).toBeFocused();
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
});

test('popover tab — Shift+Tab before the first control closes the popover and goes back to its button', async ({ page }) => {
    const { popover } = await openPopover(page);

    await page.keyboard.press('Shift+Tab');

    await expect(popover).toBeHidden();
    await expect(page.locator('#pt-note'), `focus on ${await focusedId(page)}`).toBeFocused();
});

test('popover tab — Escape still closes the popover with focus back on its button, and the dialog stays', async ({ page }) => {
    const { dialog, popover } = await openPopover(page);

    await page.keyboard.press('Escape');

    await expect(popover).toBeHidden();
    await expect(page.locator('#pt-note')).toBeFocused();
    await expect(dialog).toBeVisible();
});
