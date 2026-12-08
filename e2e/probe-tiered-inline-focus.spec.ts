import { expect, test, type Page } from '@playwright/test';

/**
 * An inline TieredMenu "entered" when it was created, and the end of that entrance focused its list.
 * On a page that renders one below the fold, focus went to the menu on load and the page scrolled
 * to it; a menu a button showed took focus from the button. Inherited from upstream; a sweep of the
 * showcase found it (focus sat in the unnamed demo menu as soon as /tieredmenu loaded).
 * The page is apps/verify/src/probes.ts, case `tiered-inline-focus`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=tiered-inline-focus');
    await expect(page.locator('#sec-tiered-inline-focus')).toBeVisible();
    return errors;
}

test('a TieredMenu below the fold takes neither focus nor the scroll when the page loads', async ({ page }) => {
    const errors = await open(page);
    await expect(page.getByRole('menu', { name: 'Far actions' })).toBeAttached();
    // The entrance lasts a few frames; focus moved when it ended.
    await page.waitForTimeout(500);

    expect(await page.evaluate(() => [document.activeElement === document.body, Math.round(window.scrollY)])).toEqual([true, 0]);
    expect(errors).toEqual([]);
});

test('a TieredMenu a button shows leaves focus on the button', async ({ page }) => {
    const errors = await open(page);
    const show = page.locator('#tf-show');
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu', { name: 'Late actions' })).toBeVisible();
    await page.waitForTimeout(500);

    await expect(show).toBeFocused();
    expect(errors).toEqual([]);
});

test('Tab still reaches the inline TieredMenu, and the arrow keys move in it', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#tf-show').focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: 'Late actions' });
    await expect(menu).toBeVisible();
    await page.keyboard.press('Tab');

    await expect(menu).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu).toHaveAttribute('aria-activedescendant', /.+/);
    expect(errors).toEqual([]);
});
