import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The states of a Lux form control keep their meaning in both schemes.
 *
 * Three things the states sweep of the Lux preset found:
 *
 * - On a dark page a disabled field was filled far lighter than an enabled one, so the field a person
 *   cannot use was the one that stood out. It is a faint wash over whatever lies under it.
 * - A disabled switch showed the same grey on and off. One that is on keeps a wash of its colour.
 * - On a light page the border of an invalid field was under 3:1 against the white of the field,
 *   which is what a boundary that carries meaning needs (WCAG 1.4.11).
 *
 * The pages are apps/verify/src/lux-disabled.ts and lux-invalid.ts.
 */

const fill = (box: Locator): Promise<string> => box.evaluate((el) => getComputedStyle(el).backgroundColor);

/** The relative luminance of an opaque `rgb()` colour, as WCAG defines it. */
function luminance(rgb: string): number {
    const channels = rgb.match(/[\d.]+/g)!.slice(0, 3).map((n) => {
        const c = Number(n) / 255;

        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

const contrast = (a: string, b: string): number => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

    return (hi + 0.05) / (lo + 0.05);
};

async function open(page: Page, scene: string, last: string): Promise<void> {
    await page.goto(`/${scene}?preset=lux`);
    await expect(page.locator(last)).toBeVisible();
}

test.describe('dark scheme', () => {
    test.use({ colorScheme: 'dark' });

    test('Lux states — a disabled field is a faint wash on a dark page, not a lighter block', async ({ page }) => {
        await open(page, 'lux-disabled', '#switch-on');

        // form.field.disabled.background: white at 6%, as Chrome reports a color-mix().
        for (const id of ['#off-text', '#off-select', '#off-check .p-checkbox-box', '#off-radio .p-radiobutton-box']) {
            expect(await fill(page.locator(id)), id).toMatch(/^color\(srgb 1 1 1 \/ 0\.06\)$/);
        }
        // The field a person can use is the opaque one.
        expect(await fill(page.locator('#on-text'))).toMatch(/^rgb\(/);
    });

    test('Lux states — a disabled switch that is on is told from one that is off, on a dark page', async ({ page }) => {
        await open(page, 'lux-disabled', '#switch-on');

        const off = await fill(page.locator('#switch-off .p-toggleswitch-slider'));
        const on = await fill(page.locator('#switch-on .p-toggleswitch-slider'));

        expect(off).toMatch(/^rgb\(/);
        expect(on).not.toBe(off);
        expect(on).toMatch(/\/ 0\.45\)$/);
    });
});

test('Lux states — a disabled switch that is on is told from one that is off, on a light page', async ({ page }) => {
    await open(page, 'lux-disabled', '#switch-on');

    const off = await fill(page.locator('#switch-off .p-toggleswitch-slider'));
    const on = await fill(page.locator('#switch-on .p-toggleswitch-slider'));

    expect(on).not.toBe(off);
    expect(on).toMatch(/\/ 0\.45\)$/);
});

test('Lux states — the border of an invalid field is 3:1 against the field, on a light page', async ({ page }) => {
    await open(page, 'lux-invalid', '#inv-switch .p-toggleswitch-slider');
    const field = page.locator('#inv-text');

    const border = await field.evaluate((el) => getComputedStyle(el).borderTopColor);

    expect(contrast(border, await fill(field))).toBeGreaterThanOrEqual(3);
});
