import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Two tab stops showed no focus. The shown TabPanel is a tab stop and the Tabs theme draws its ring for
 * .p-tabpanel:focus-visible, but the host is a custom element, inline by default, and around block content the
 * ring had no box to follow. The Scroller's root is a tab stop so the keyboard can scroll it, but it set
 * outline: 0 and drew nothing else (upstream). A Tab walk over every showcase page found both: the box around
 * each was the same focused and unfocused. The page is apps/verify/src/probes.ts, case `focus-rings`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=focus-rings');
    await expect(page.locator('#sec-focus-rings')).toBeVisible();
    return errors;
}

/** The box around an element, with room for a ring outside it, captured as it is now. */
async function shot(page: Page, target: Locator) {
    const box = (await target.boundingBox())!;
    return page.screenshot({ clip: { x: Math.max(0, box.x - 6), y: Math.max(0, box.y - 6), width: box.width + 12, height: box.height + 12 }, animations: 'disabled' });
}

async function showsFocus(page: Page, target: Locator) {
    await expect(target).toBeFocused();
    await expect(target).toHaveJSProperty('tabIndex', 0);
    expect(await target.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
    const focused = await shot(page, target);
    await target.evaluate((el) => (el as HTMLElement).blur());
    const unfocused = await shot(page, target);
    expect(focused.equals(unfocused), 'the box looks different while it has focus').toBe(false);
}

test('the shown tab panel, reached with Tab after its tab, shows focus', async ({ page }) => {
    const errors = await open(page);
    await page.getByRole('tab', { name: 'Overview' }).focus();
    await page.keyboard.press('Tab');

    await showsFocus(page, page.locator('#sec-focus-rings agl-tabpanel[value="0"]'));
    expect(errors).toEqual([]);
});

test('the shown tab panel is a block, and the hidden one stays hidden', async ({ page }) => {
    const errors = await open(page);

    expect(await page.locator('#sec-focus-rings agl-tabpanel[value="0"]').evaluate((el) => getComputedStyle(el).display)).toBe('block');
    await expect(page.locator('#sec-focus-rings agl-tabpanel[value="1"]')).toBeHidden();
    expect(errors).toEqual([]);
});

test('the scroller, reached with Tab, shows focus, and a click on it shows none', async ({ page }) => {
    const errors = await open(page);
    const list = page.locator('#fr-list [data-pc-name="virtualscroller"]');
    await page.locator('#fr-before').focus();
    await page.keyboard.press('Tab');

    await showsFocus(page, list);
    await list.click({ position: { x: 20, y: 20 } });
    expect(await list.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
    expect(errors).toEqual([]);
});
