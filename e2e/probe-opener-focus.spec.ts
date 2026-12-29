import { expect, test, type Page } from '@playwright/test';
import { clickLikeMacSafari } from './mac-safari-click';

/**
 * An overlay gives focus back to the button that opened it, opened with a click in Safari on a Mac.
 *
 * Safari gives no focus to a button that is clicked. Dialog and Drawer remembered what had focus
 * when they opened, found the page there, and left a reader who closed them with Escape at the top
 * of the page (#426). Every overlay a button opens is here, so that the next one is caught in the
 * pull request that adds it. The click is made to move focus as on a Mac (mac-safari-click.ts):
 * Chromium, and WebKit on the Linux machine that runs the gate, focus the button.
 * The page is apps/verify/src/opener-focus.ts.
 */

const CASES = [
    { name: 'Dialog', opener: '#dialog button', layer: '.p-dialog', close: '.p-dialog-close-button' },
    { name: 'Dialog, from a plain button', opener: '#dialog-plain', layer: '.p-dialog', close: '.p-dialog-close-button' },
    { name: 'Dialog without a mask', opener: '#modeless button', layer: '.p-dialog', close: '.p-dialog-close-button' },
    { name: 'Drawer', opener: '#drawer button', layer: '.p-drawer', close: '.p-drawer-close-button' },
    { name: 'Drawer without a mask', opener: '#side button', layer: '.p-drawer', close: '.p-drawer-close-button' },
    { name: 'Drawer beside the page', opener: '#help button', layer: '.p-drawer', close: '.p-drawer-close-button' },
    { name: 'ConfirmDialog', opener: '#confirm button', layer: '.p-confirmdialog', close: '.p-confirmdialog-reject-button' },
    { name: 'Popover', opener: '#popover button', layer: '.p-popover' },
    { name: 'Menu', opener: '#menu button', layer: '.p-menu' },
    { name: 'TieredMenu', opener: '#tiered button', layer: '.p-tieredmenu' },
    { name: 'SplitButton', opener: '#split .p-splitbutton-dropdown', layer: '.p-tieredmenu' },
    { name: 'the menu of a column filter', opener: '#filter .p-datatable-column-filter-button', layer: '.p-datatable-filter-overlay' }
];

async function openWithClick(page: Page, opener: string, layer: string): Promise<string[]> {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await clickLikeMacSafari(page);
    await page.addInitScript(() => window.addEventListener('click', () => ((window as unknown as { atClick?: string }).atClick ??= document.activeElement?.tagName), true));
    await page.goto('/opener-focus');

    await page.locator('#before').focus();
    await page.locator(opener).click();
    // Premise: the button took no focus from the click.
    expect(await page.evaluate(() => (window as unknown as { atClick?: string }).atClick)).toBe('BODY');
    await expect(page.locator(layer)).toBeVisible();
    await expect.poll(() => page.locator(layer).evaluate((el) => el.contains(document.activeElement)), { message: 'focus moves into the layer' }).toBe(true);
    return errors;
}

for (const { name, opener, layer, close } of CASES) {
    test(`${name}: opened with a click, Escape gives focus back to the button`, async ({ page }) => {
        const errors = await openWithClick(page, opener, layer);

        await page.keyboard.press('Escape');
        await expect(page.locator(layer)).toBeHidden();
        await expect(page.locator(opener)).toBeFocused();
        expect(errors).toEqual([]);
    });

    if (!close) continue;

    test(`${name}: opened with a click and closed with one, focus goes back to the button`, async ({ page }) => {
        const errors = await openWithClick(page, opener, layer);

        await page.locator(layer).locator(close).click();
        await expect(page.locator(layer)).toBeHidden();
        await expect(page.locator(opener)).toBeFocused();
        expect(errors).toEqual([]);
    });
}

test('a drawer without a mask takes focus where the application asks for it, and is read by the name it was given', async ({ page }) => {
    await openWithClick(page, '#side button', '.p-drawer');

    await expect(page.getByRole('complementary', { name: 'A drawer without a mask' }).getByRole('textbox', { name: 'Note' })).toBeFocused();
});

/** Presses the key this many times; the name of the control that has focus after each. */
async function round(page: Page, key: string, times: number): Promise<string[]> {
    const met: string[] = [];
    for (let i = 0; i < times; i++) {
        await page.keyboard.press(key);
        met.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim() ?? ''));
    }
    return met;
}

test('Tab goes on from a drawer beside the page to the page, and comes back', async ({ page }) => {
    await openWithClick(page, '#help button', '.p-drawer');
    await expect(page.getByLabel('Find in the help')).toBeFocused();

    expect(await round(page, 'Tab', 1)).toEqual(['After']);
    expect(await round(page, 'Shift+Tab', 3)).toEqual(['Find in the help', 'Close', 'Show Filter Menu']);
    await expect(page.locator('.p-drawer')).toBeVisible();
});

test('Tab goes round a drawer without a mask that does not let it go', async ({ page }) => {
    await openWithClick(page, '#side button', '.p-drawer');

    expect(await round(page, 'Tab', 3)).toEqual(['Close', 'In the drawer without a mask', 'Note']);
});

/** A dialog without a control left focus on the button behind its mask, where Enter saved again. */
test('a modal dialog of text alone keeps the keyboard from the page behind it', async ({ page }) => {
    await page.goto('/opener-focus');
    const text = page.getByRole('dialog', { name: 'Saving' }).getByText('Please wait.');

    await page.locator('#save').focus();
    await page.keyboard.press('Enter');
    await expect(text).toBeFocused();

    for (const key of ['Enter', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Enter']) {
        await page.keyboard.press(key);
        await expect(text, `after ${key}`).toBeFocused();
    }
    await expect(page.locator('#save')).toHaveText('Save, 1 times');
});
