import { expect, test, type Page } from '@playwright/test';

/**
 * Controls inside a hidden wrapper, from the keyboard. A browser probe of a consumer app on 22.7.8
 * found that FocusTrap, Drawer and Popover counted such a control among their own, since only each
 * element's own display was read. Focus given to it went nowhere:
 * - Tab into a focus-trapped panel, or Tab from its last shown control, stopped on an edge of the
 *   trap, and the next Tab left it; Shift+Tab did the same at the other end;
 * - an opened Drawer left focus on the button that opened it, outside the drawer;
 * - an opened Popover left focus on its trigger, and Tab past its last shown control went on to the
 *   end of the page with the panel still open.
 * The page is apps/verify/src/probes.ts, case `hidden-wrapper-keys`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=hidden-wrapper-keys');
    await expect(page.locator('#sec-hidden-wrapper-keys')).toBeVisible();
    return errors;
}

test('focustrap — Tab into the panel lands on its first shown control, and Tab from its last shown control wraps to it', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#hwk-before').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwk-keyword')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwk-search')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#hwk-keyword')).toBeFocused();
    expect(errors).toEqual([]);
});

test('focustrap — Shift+Tab from its first shown control wraps to its last, and Shift+Tab from after the panel comes back to it', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#hwk-keyword').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#hwk-search')).toBeFocused();
    await page.locator('#hwk-after-panel').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#hwk-search')).toBeFocused();
    expect(errors).toEqual([]);
});

test('drawer — opened from the keyboard, focus goes to its first shown control', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#hwk-open-filters').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();

    await expect(page.locator('#hwk-filter-keyword')).toBeFocused();
    expect(errors).toEqual([]);
});

test('popover — opened, focus goes to its first shown control; Tab past its last shown control closes it and goes on from its trigger', async ({ page }) => {
    const errors = await open(page);
    const panel = page.getByRole('dialog', { name: 'Shipping options' });

    await page.locator('#hwk-shipping').focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await expect(page.locator('#hwk-express')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#hwk-standard')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel).toBeHidden();
    await expect(page.locator('#hwk-after')).toBeFocused();
    expect(errors).toEqual([]);
});
