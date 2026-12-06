import { expect, test, type Page } from '@playwright/test';

/**
 * Dialogs and toggles, used from the keyboard and as a screen reader reads them. A browser probe of
 * a consumer app on 22.7.7 found that:
 * - Enter on a dialog's Maximize button maximized the dialog and restored it at once;
 * - a dialog with neither a mask nor a focus trap said it was modal, so a screen reader stayed in
 *   it while Tab went on to the page;
 * - a confirmation said nothing of its message: a screen reader read the header and the button;
 * - a disabled SelectButton option was a tab stop, and nothing said it was disabled;
 * - Space on a read-only ToggleSwitch or Checkbox turned its input off, which a screen reader read
 *   out, while the control still showed on.
 * The page is apps/verify/src/probes.ts, case `dialogs-toggles-keys`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=dialogs-toggles-keys');
    const section = page.locator('#sec-dialogs-toggles-keys');
    await expect(section).toBeVisible();
    return { errors, section };
}

/** Opens the Notes dialog from the keyboard and waits for focus to go into it. */
async function openNotes(page: Page) {
    await page.locator('#dtk-open').focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Notes' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('#dtk-in-dialog')).toBeFocused();
    return dialog;
}

test('dialog — Enter on Maximize maximizes the dialog, and the button is renamed', async ({ page }) => {
    const { errors } = await open(page);
    const dialog = await openNotes(page);
    const before = (await dialog.boundingBox())!.width;

    await dialog.getByRole('button', { name: 'Maximize' }).focus();
    await page.keyboard.press('Enter');

    await expect(dialog.getByRole('button', { name: 'Minimize' })).toBeFocused();
    await expect.poll(async () => (await dialog.boundingBox())!.width).toBeGreaterThan(before * 2);
    expect(errors).toEqual([]);
});

test('dialog — with neither a mask nor a focus trap, it does not say it is modal, and Tab reaches the page', async ({ page }) => {
    const { errors } = await open(page);
    const dialog = await openNotes(page);

    expect(await dialog.getAttribute('aria-modal')).toBeNull();
    for (let i = 0; i < 4 && (await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))); i++) {
        await page.keyboard.press('Tab');
    }
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(false);
    expect(errors).toEqual([]);
});

test('confirmdialog — the alertdialog is described by its message', async ({ page }) => {
    const { errors } = await open(page);
    await page.locator('#dtk-ask').focus();
    await page.keyboard.press('Enter');
    const confirm = page.getByRole('alertdialog', { name: 'Discard the draft?' });
    await expect(confirm.getByRole('button', { name: 'Yes' })).toBeFocused();

    await expect(confirm).toHaveAccessibleDescription('The draft cannot be brought back.');
    expect(errors).toEqual([]);
});

test('selectbutton — Tab goes past the disabled option, which says it is disabled', async ({ page }) => {
    const { errors, section } = await open(page);
    const group = section.getByRole('group', { name: 'View' });

    await page.locator('#dtk-ask').focus();
    await page.keyboard.press('Tab');
    await expect(group.getByRole('button', { name: 'Day' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(group.getByRole('button', { name: 'Month' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#dtk-after-views')).toBeFocused();
    await expect(group.getByRole('button', { name: 'Year' })).toBeDisabled();
    expect(errors).toEqual([]);
});

test('toggleswitch and checkbox — Space on a read-only one leaves it on', async ({ page }) => {
    const { errors, section } = await open(page);
    const toggle = section.getByRole('switch', { name: 'Locked switch' });
    const box = section.getByRole('checkbox', { name: 'Locked box' });
    await expect(toggle).toBeChecked();
    await expect(box).toBeChecked();

    await toggle.focus();
    await page.keyboard.press('Space');
    await box.focus();
    await page.keyboard.press('Space');

    await expect(toggle).toBeChecked();
    await expect(box).toBeChecked();
    expect(errors).toEqual([]);
});
