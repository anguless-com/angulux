import { expect, test, type Page } from '@playwright/test';

/**
 * Overlays holding app content inside hidden wrappers, from the keyboard. A browser probe of a
 * consumer app on 22.7.9 found that Tooltip, DatePicker, Select and MultiSelect counted a control
 * inside a hidden wrapper among their own, since only each element's own display was read. Focus
 * given to it went nowhere:
 * - Tab from the target of a persistent tooltip whose first link was hidden stayed on the target at
 *   every press; Tab past its last shown link, or towards a hidden control after the target, sent
 *   focus to the page body;
 * - Tab from Clear in a DatePicker whose footer held a hidden control stayed on Clear at every press;
 *   and Tab from a control the app put in the footer left the panel, which stayed open;
 * - Tab or Shift+Tab from an open Select or MultiSelect left focus on an invisible focus guard, and a
 *   panel whose only control was hidden kept Tab between the guard and the combobox. With the panel
 *   appended to the body, the Select looked for its first control outside the panel.
 * The page is apps/verify/src/probes.ts, case `hidden-wrapper-overlays`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=hidden-wrapper-overlays');
    await expect(page.locator('#sec-hidden-wrapper-overlays')).toBeVisible();
    return errors;
}

test('tooltip — Tab from the target reaches its first shown link, and Tab past its last shown link goes on past a hidden control', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#hwo-tip-before').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-tip')).toBeFocused();
    await expect(page.getByRole('link', { name: 'Rate table' })).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-tip-link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-tip-after')).toBeFocused();
    expect(errors).toEqual([]);
});

test('datepicker — Tab from Clear passes over a hidden footer control, and Tab from the app control in the footer wraps inside the panel', async ({ page }) => {
    const errors = await open(page);
    const panel = page.getByRole('dialog', { name: 'Choose Date' });

    await page.locator('#hwo-date').focus();
    await expect(panel).toBeVisible();
    await panel.getByRole('button', { name: 'Clear' }).focus();

    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-date-hours')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('button', { name: 'Previous Month' })).toBeFocused();
    await expect(panel).toBeVisible();
    expect(errors).toEqual([]);
});

test('select appended to the body — Tab and Shift+Tab from the open combobox reach the first and last shown controls of its templates', async ({ page }) => {
    const errors = await open(page);
    const combobox = page.locator('#hwo-city');

    await combobox.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-city-recent')).toBeFocused();

    await combobox.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#hwo-city-add')).toBeFocused();
    expect(errors).toEqual([]);
});

test('select — Tab from the open combobox closes a panel whose only control is hidden and goes on', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#hwo-region').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-region-after')).toBeFocused();
    await expect(page.getByRole('listbox')).toBeHidden();
    expect(errors).toEqual([]);
});

test('multiselect — Tab and Shift+Tab from the open combobox reach the first and last shown controls of its templates', async ({ page }) => {
    const errors = await open(page);
    const combobox = page.locator('#hwo-tags');

    await combobox.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwo-tags-popular')).toBeFocused();

    await combobox.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#hwo-tags-new')).toBeFocused();
    expect(errors).toEqual([]);
});
