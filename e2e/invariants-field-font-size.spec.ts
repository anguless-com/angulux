import { expect, test, type Page } from '@playwright/test';

/**
 * A field, a button and a select are set in `form.field.font.size`, and where a preset has no such
 * token they are set in 1rem, as they were before the token existed. They never take the size of
 * whatever they sit in.
 *
 * WHY: the token is Lux's. The rules that read it ship in @anguless/angulux-styles, which every
 * application installs with @anguless/angulux, whatever preset it runs: the upstream one, a Lux of
 * an earlier release, or one of its own. A token a preset does not define is a CSS variable that is
 * not set, and `font-size: var(--p-form-field-font-size)` with nothing set is not 1rem: it is the
 * size of the parent. An application whose body text is 13px would have seen its fields shrink to
 * 13px on an update that changed nothing it chose. The rules carry 1rem as the fallback of the
 * variable, and this file holds them to it.
 *
 * How a preset without the token is made here: the variable is set to `initial` on the root, which
 * leaves it unset, exactly as a preset that never declared it does. Then the text around the
 * controls is made 13px, a size no preset uses, so a control that inherits it cannot pass.
 *
 * The page is apps/verify/src/lux-shape.ts.
 */

const CONTROLS = { field: '#name', button: '#probe-button button', select: '.p-select-label' };

async function sizes(page: Page): Promise<Record<keyof typeof CONTROLS, string>> {
    return page.evaluate((controls) => {
        const size = (selector: string): string => {
            const found = document.querySelector(selector);
            if (!found) throw new Error(`nothing matches ${selector}`);
            return getComputedStyle(found).fontSize;
        };
        return { field: size(controls.field), button: size(controls.button), select: size(controls.select) };
    }, CONTROLS);
}

test('a control is set in the size its preset names, and in 1rem where the preset names none, never in the size of its parent', async ({ page }) => {
    await page.goto('/lux-shape?preset=lux');
    await expect(page.locator('.p-datatable tbody tr')).toHaveCount(5);

    // Lux names a size: the rules read the token.
    expect(await sizes(page)).toEqual({ field: '14px', button: '14px', select: '14px' });

    await page.evaluate(() => {
        document.documentElement.style.setProperty('--p-form-field-font-size', 'initial');
        document.body.style.fontSize = '13px';
    });

    // 1rem of a 16px root, not the 13px around them.
    expect(await sizes(page)).toEqual({ field: '16px', button: '16px', select: '16px' });
});

/**
 * A multi-select had no size of its own before the token: its label takes the size of what it sits in,
 * and a preset without the token still leaves it so. Under Lux it stands beside fields and selects, so
 * it is set like them. The text around it is made 13px BEFORE the first reading: at the 14px of this
 * page an inherited size and the token are the same number, which is how the gap went unseen.
 */
test('a multi-select is set in the size its preset names, as tall as the select beside it, and keeps the size of its parent where the preset names none', async ({ page }) => {
    await page.goto('/lux-shape?preset=lux');
    await expect(page.locator('.p-datatable tbody tr')).toHaveCount(5);
    await page.evaluate(() => (document.body.style.fontSize = '13px'));

    const label = page.locator('.p-multiselect-label');
    const height = (selector: string) => page.locator(selector).first().evaluate((found) => found.getBoundingClientRect().height);

    await expect(label).toHaveCSS('font-size', '14px');
    expect(await height('.p-multiselect')).toBeCloseTo(await height('.p-select'), 0);

    await page.evaluate(() => document.documentElement.style.setProperty('--p-form-field-font-size', 'initial'));
    await expect(label).toHaveCSS('font-size', '13px');
});
