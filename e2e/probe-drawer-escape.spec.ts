import { expect, test, type Page } from '@playwright/test';

/**
 * One Escape closes what is open inside a drawer, and leaves the drawer open. Found by a browser
 * probe of a consumer app on 22.6.35: with a popup menu, a password meter, a popover or a colour
 * picker open inside a drawer, one Escape closed that panel and the drawer under it. A dialog
 * already kept itself open in the same place.
 * The page is apps/verify/src/probes.ts, case `drawer-escape`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function openDrawer(page: Page) {
    await page.goto('/probes?case=drawer-escape');
    await page.locator('#de-open').click();
    const drawer = page.locator('.p-drawer');
    await expect(drawer).toBeVisible();
    // The drawer moves focus inside once it has entered; a key pressed before that goes nowhere.
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.p-drawer'))).toBe(true);
    return drawer;
}

async function escapeTwice(page: Page, drawer: ReturnType<Page['locator']>, panel: ReturnType<Page['locator']>) {
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    // Give a drawer that is closing the time to start: it must not.
    await page.waitForTimeout(400);
    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
}

test('drawer escape — a popup menu opened inside closes on Escape, and the drawer stays until the next one', async ({ page }) => {
    const errors = watchErrors(page);
    const drawer = await openDrawer(page);

    await page.locator('#de-menu-button').focus();
    await page.keyboard.press('Enter');
    const menu = page.locator('.p-menu-overlay');
    await expect(menu).toBeVisible();

    await escapeTwice(page, drawer, menu);
    expect(errors).toEqual([]);
});

test('drawer escape — a password meter closes on Escape, and the drawer stays until the next one', async ({ page }) => {
    const errors = watchErrors(page);
    const drawer = await openDrawer(page);

    await page.locator('#de-password').click();
    await page.keyboard.type('abc12');
    const meter = page.locator('.p-password-overlay');
    await expect(meter).toBeVisible();

    await escapeTwice(page, drawer, meter);
    expect(errors).toEqual([]);
});
