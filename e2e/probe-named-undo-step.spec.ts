import { expect, test, type Page } from '@playwright/test';

/**
 * Four defects a browser probe of a consumer app found on 22.7.11, all inherited from upstream.
 * A Drawer, a Dialog (and so a ConfirmDialog) with only a header template had no name: the Drawer
 * named itself only from header text, and the Dialog pointed at an id only the template could place.
 * A toast whose Undo button cleared it with focus on the button dropped focus on the page body.
 * An InputNumber with a step of 0.1 showed 0.3 and gave the model 0.30000000000000004.
 * The page is apps/verify/src/probes.ts, case `named-undo-step`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=named-undo-step');
    await expect(page.locator('#sec-named-undo-step')).toBeVisible();
    return errors;
}

test('a drawer with only a header template is named by it', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nu-drawer-open').focus();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('a dialog with only a header template is named by it', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nu-dialog-open').focus();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('dialog', { name: 'Notes' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('Undo in a toast clears it, and focus goes back to the button that showed it', async ({ page }) => {
    const errors = await open(page);
    const del = page.locator('#nu-delete');
    await del.focus();
    await page.keyboard.press('Enter');
    const undo = page.getByRole('button', { name: 'Undo' });
    await expect(undo).toBeVisible();

    // The message comes before Delete row; its close button comes after its content.
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(undo).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(del).toBeFocused();
    expect(errors).toEqual([]);
});

test('a step of 0.1 from 0.2 gives the model 0.3, as the field shows', async ({ page }) => {
    const errors = await open(page);
    const ratio = page.locator('#nu-ratio');
    await ratio.focus();
    await page.keyboard.press('ArrowUp');

    await expect(ratio).toHaveValue('0.3');
    await expect(page.locator('#nu-ratio-value')).toHaveText('0.3');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#nu-ratio-value')).toHaveText('0.2');
    expect(errors).toEqual([]);
});
