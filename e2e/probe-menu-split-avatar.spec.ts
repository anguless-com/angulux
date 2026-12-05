import { expect, test, type Page } from '@playwright/test';

/**
 * A popup Menu, a SplitButton and an Avatar image. A browser probe of a consumer app on main after
 * 22.7.3 found that:
 * - Tab in an open popup menu kept beside its trigger left focus on the page body: Tab went on
 *   from the trigger into the closing list, which then left. A click on an item did the same.
 * - the SplitButton's dropdown button had no name without `expandAriaLabel`;
 * - `onMenuHide` came two or three times for one close, and once for each click of the main
 *   button while the menu was closed;
 * - the avatar's img had no alt.
 * A follow-up measurement on the same app found that Tab from an open SplitButton menu, which is
 * appended to the body, left focus on the page body, and that Tab into an inline TieredMenu marked
 * no item, so nothing on the page showed where focus was.
 * The page is apps/verify/src/probes.ts, case `menu-split-avatar`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=menu-split-avatar');
    const section = page.locator('#sec-menu-split-avatar');
    await expect(section).toBeVisible();
    return { errors, section };
}

test('popup menu — Tab and Shift+Tab close it and move on from the trigger; a clicked item gives focus back to the trigger', async ({ page }) => {
    const { errors, section } = await open(page);
    const trigger = section.locator('#msa-open');
    const menu = section.getByRole('menu', { name: 'Actions' });

    await trigger.click();
    await expect(menu).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(menu).toBeHidden();
    await expect(section.locator('#msa-after')).toBeFocused();

    await trigger.click();
    await expect(menu).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(menu).toBeHidden();
    await expect(section.locator('#msa-before')).toBeFocused();

    await trigger.click();
    await expect(menu).toBeFocused();
    await menu.getByRole('menuitem', { name: 'Edit' }).click();
    await expect(menu).toBeHidden();
    await expect(section.locator('#msa-ran')).toHaveText('edit');
    await expect(trigger).toBeFocused();
    expect(errors).toEqual([]);
});

test('split button — the dropdown button is named, and onMenuHide comes once for each close', async ({ page }) => {
    const { errors, section } = await open(page);
    const more = section.getByRole('button', { name: 'More options' });
    const hides = section.locator('#msa-hides');
    // The SplitButton's menu is appended to the body; the inline tiered menu is a menu too.
    const menu = page.getByRole('menu').filter({ hasText: 'Update' });

    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await section.getByRole('button', { name: 'Save' }).click();
    await expect(section.locator('#msa-ran')).toHaveText('save');
    await expect(hides).toHaveText('0');

    await more.click();
    await expect(menu).toBeFocused();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(more).toBeFocused();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await expect(hides).toHaveText('1');

    await more.click();
    await menu.getByRole('menuitem', { name: 'Update' }).click();
    await expect(menu).toBeHidden();
    await expect(section.locator('#msa-ran')).toHaveText('save,update');
    await expect(hides).toHaveText('2');

    await more.click();
    await expect(menu).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(menu).toBeHidden();
    await expect(section.locator('#msa-after-split')).toBeFocused();
    await expect(hides).toHaveText('3');

    await more.click();
    await expect(menu).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(menu).toBeHidden();
    await expect(section.getByRole('button', { name: 'Save', exact: true })).toBeFocused();
    expect(errors).toEqual([]);
});

test('inline tiered menu — Tab into it marks the first item', async ({ page }) => {
    const { errors, section } = await open(page);
    const menu = section.getByRole('menu', { name: 'Document' });
    const file = menu.getByRole('menuitem', { name: 'File' });

    await section.locator('#msa-after-split').focus();
    await page.keyboard.press('Tab');
    await expect(menu).toBeFocused();
    await expect(file).toHaveAttribute('data-p-focused', 'true');
    await expect(menu).toHaveAttribute('aria-activedescendant', (await file.getAttribute('id')) ?? 'no id');

    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('menuitem', { name: 'Print' })).toHaveAttribute('data-p-focused', 'true');
    expect(errors).toEqual([]);
});

test('avatar — an unnamed image is decoration (alt=""), a named one carries the name', async ({ page }) => {
    const { errors, section } = await open(page);
    await expect(section.locator('#msa-photo img')).toHaveAttribute('alt', '');
    await expect(section.getByRole('img', { name: 'Ann' })).toHaveCount(1);
    expect(errors).toEqual([]);
});
