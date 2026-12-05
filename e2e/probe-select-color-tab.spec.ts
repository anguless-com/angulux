import { expect, test, type Page } from '@playwright/test';

/**
 * A Select, a MultiSelect, a ColorPicker and a Password. A browser probe of a consumer app on 22.7.4
 * found that:
 * - Tab from an open Select list, with the panel kept beside the combobox, left focus on the page
 *   body: the browser's Tab went into the closing panel, to its first focus guard or to its list
 *   when the list scrolls, and the panel then left. A MultiSelect whose panel has nothing to focus
 *   did the same;
 * - Tab from a ColorPicker input with the panel open did the same through the colour area;
 * - a label for the inputId did not name a Select, whose combobox is a span, and the default
 *   aria-label of a ColorPicker won over its label;
 * - the strength a Password shows was never announced.
 * The page is apps/verify/src/probes.ts, case `select-color-tab`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=select-color-tab');
    const section = page.locator('#sec-select-color-tab');
    await expect(section).toBeVisible();
    return { errors, section };
}

test('select — named by its label; Tab from the open list picks the option and moves on', async ({ page }) => {
    const { errors, section } = await open(page);
    const combobox = section.getByRole('combobox', { name: 'Trip city', exact: true });

    await expect(combobox).toBeVisible();
    await combobox.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(section.locator('#sct-after-select')).toBeFocused();
    await expect(combobox).toHaveText('Athens');
    expect(errors).toEqual([]);
});

test('multiselect without a header — Tab from the open list moves on', async ({ page }) => {
    const { errors, section } = await open(page);
    const combobox = section.getByRole('combobox', { name: 'Stops', exact: true });

    await section.locator('agl-multiselect').click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(combobox).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(section.locator('#sct-after-multi')).toBeFocused();
    expect(errors).toEqual([]);
});

test('colorpicker — named by its label; Tab from the input with the panel open moves on', async ({ page }) => {
    const { errors, section } = await open(page);
    const input = section.getByRole('textbox', { name: 'Background', exact: true });

    await input.click();
    const area = page.getByRole('slider', { name: 'Saturation and brightness' });
    await expect(area).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(area).toBeHidden();
    await expect(section.locator('#sct-after-color')).toBeFocused();
    expect(errors).toEqual([]);
});

test('password — the strength is read out through a status region', async ({ page }) => {
    const { errors, section } = await open(page);

    await section.getByLabel('New password', { exact: true }).click();
    await page.keyboard.type('ab');
    await expect(page.getByRole('status')).toHaveText('Weak');
    await page.keyboard.type('Cd12345!xyZ');
    await expect(page.getByRole('status')).toHaveText('Strong');
    expect(errors).toEqual([]);
});
