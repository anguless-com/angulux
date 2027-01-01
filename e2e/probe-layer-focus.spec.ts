import { expect, test, type Page } from '@playwright/test';

/**
 * Focus in a dialog, a drawer and a popover: on the control the application names, and never on the
 * page behind a mask.
 *
 * `initialFocus` takes a selector, and what an application has at hand is the id it wrote on the tag
 * of a component. Focus given to that tag goes nowhere, so the layer opened on its first field. And a
 * layer without a control let the keyboard out to the page behind its mask: with Shift+Tab when it
 * opened that way, with the second Tab when its last button was disabled while it saved.
 * The page is apps/verify/src/layer-focus.ts.
 */

const LAYERS = [
    { name: 'dialog', layer: '.p-dialog' },
    { name: 'drawer', layer: '.p-drawer' },
    { name: 'popover', layer: '.p-popover' }
];

/** In groups of five, a test each: the drawer opens and closes in about 2s here, and all fifteen in one test took 28 to 31s of its 30. */
const COMPONENTS = [
    ['select', 'editable', 'multiselect', 'datepicker', 'inputnumber'],
    ['password', 'checkbox', 'radiobutton', 'toggleswitch', 'togglebutton'],
    ['selectbutton', 'colorpicker', 'splitbutton', 'button', 'group']
];

/** Whether the element, or one in it, has focus. */
const holdsFocus = (page: Page, selector: string) => expect.poll(() => page.evaluate((s) => !!document.activeElement?.closest(s), selector), { message: `focus is in ${selector}` }).toBe(true);

async function openWithKey(page: Page, opener: string): Promise<void> {
    await page.locator(opener).focus();
    await page.keyboard.press('Enter');
}

for (const { name, layer } of LAYERS) {
    for (const ids of COMPONENTS) {
        test(`a ${name} opens with focus in the component that initialFocus names: ${ids.join(', ')}`, async ({ page }) => {
            await page.goto('/layer-focus');
            for (const id of ids) {
                await page.locator('#named').fill(`#${id}`);
                await openWithKey(page, `#${name}`);
                await holdsFocus(page, `${layer} #${id}`);
                if (id === 'datepicker') {
                    // It opens its calendar on focus, and the first Escape is for the calendar.
                    await expect(page.locator('.p-datepicker-panel')).toBeVisible();
                    await page.keyboard.press('Escape');
                    await expect(page.locator('.p-datepicker-panel')).toHaveCount(0);
                }
                await page.keyboard.press('Escape');
                await expect(page.locator(layer), id).toHaveCount(0);
                await expect(page.locator(`#${name}`), id).toBeFocused();
            }
        });
    }

    test(`a ${name} opens with focus on a heading that initialFocus names, and on its first field when what it names has no control`, async ({ page }) => {
        await page.goto('/layer-focus');
        for (const [id, focused] of [
            ['#heading', '#heading'],
            ['#text', '#first'],
            ['#disabled', '#first'],
            ['', '#first']
        ]) {
            await page.locator('#named').fill(id);
            await openWithKey(page, `#${name}`);
            await expect(page.locator(`${layer} ${focused}`), id).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(page.locator(layer), id).toHaveCount(0);
        }
    });
}

for (const id of ['text-drawer', 'headless-drawer', 'headless-dialog']) {
    test(`${id}: a modal layer without a control keeps the keyboard from the page behind it`, async ({ page }) => {
        await page.goto('/layer-focus');
        await openWithKey(page, `#${id}`);

        const inside = '[role=dialog] :not([data-p-hidden-focusable])';
        await holdsFocus(page, inside);
        for (const key of ['Shift+Tab', 'Shift+Tab', 'Tab', 'Tab', 'Enter', 'Shift+Tab']) {
            await page.keyboard.press(key);
            expect(await page.evaluate((s) => document.activeElement?.closest(s)?.textContent?.trim(), inside), `after ${key}`).toBe('Please wait.');
        }
    });
}

for (const id of ['busy-dialog', 'busy-drawer']) {
    for (const key of ['Tab', 'Shift+Tab']) {
        test(`${id}: ${key} stays in a modal layer whose last control is disabled while it saves`, async ({ page }) => {
            await page.goto('/layer-focus');
            await openWithKey(page, `#${id}`);
            const save = page.getByRole('dialog', { name: 'Edit' }).getByRole('button', { name: 'Save' });
            await expect(save).toBeFocused();
            await page.keyboard.press('Enter');
            await expect(save).toBeDisabled();

            for (let i = 1; i <= 4; i++) {
                await page.keyboard.press(key);
                await holdsFocus(page, '[role=dialog] :not([data-p-hidden-focusable])');
            }
        });
    }
}
