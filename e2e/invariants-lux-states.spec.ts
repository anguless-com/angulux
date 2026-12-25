import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The states of a Lux control keep their meaning in both schemes.
 *
 * What the states sweeps of the Lux preset found:
 *
 * - On a dark page a disabled field was filled far lighter than an enabled one, so the field a person
 *   cannot use was the one that stood out. It is a faint wash over whatever lies under it.
 * - A disabled switch showed the same grey on and off. One that is on keeps a wash of its colour.
 * - On a light page the border of an invalid field was under 3:1 against the white of the field,
 *   which is what a boundary that carries meaning needs (WCAG 1.4.11).
 * - Under the pointer, today and the days inside a chosen range took the fill of any other day: the
 *   mark went, and on a dark page today grew darker. They keep it, a step stronger.
 * - The remove icon of a chip did not answer the pointer.
 *
 * The pages are apps/verify/src/lux-disabled.ts, lux-invalid.ts and lux-hover.ts.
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

/** The colour a box shows, its fill laid over the page behind it, as `rgb()`. */
const painted = (box: Locator, property: 'backgroundColor' | 'color' = 'backgroundColor'): Promise<string> =>
    box.evaluate((el, name) => {
        const canvas = document.createElement('canvas').getContext('2d')!;
        const layers = [getComputedStyle(document.querySelector('main')!).backgroundColor, getComputedStyle(el).backgroundColor];

        for (const layer of name === 'color' ? [...layers, getComputedStyle(el).color] : layers) {
            canvas.fillStyle = layer;
            canvas.fillRect(0, 0, 1, 1);
        }

        return `rgb(${[...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ')})`;
    }, property);

/** Puts the pointer on a box and waits for its colours to arrive. */
async function point(box: Locator): Promise<void> {
    await box.hover();
    await expect.poll(() => box.evaluate((el) => el.matches(':hover') && el.getAnimations().every((a) => a.playState === 'finished'))).toBe(true);
}

for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`the pointer, ${colorScheme} scheme`, () => {
        test.use({ colorScheme });

        test.beforeEach(async ({ page }) => {
            // The middle of a month: the whole range, three days either side of today, is on the page.
            await page.clock.setFixedTime(new Date(2026, 5, 17, 10, 0, 0));
            await open(page, 'lux-hover', '#chip-off');
        });

        test(`Lux states — today keeps its mark under the pointer, on a ${colorScheme} page`, async ({ page }) => {
            const today = page.locator('#plain .p-datepicker-today > .p-datepicker-day');
            const other = page.locator('#plain .p-datepicker-day-cell:not(.p-datepicker-today) > .p-datepicker-day', { hasText: /^\s*10\s*$/ });
            const behind = await painted(page.locator('main'));

            await point(other);
            const plainHover = await painted(other);
            const rest = await painted(today);
            await point(today);
            const hover = await painted(today);

            expect(await today.textContent()).toMatch(/^\s*17\s*$/);
            expect(hover).not.toBe(plainHover);
            // Stronger than at rest, as the hover of any other day is: further from the page, not nearer.
            expect(contrast(hover, behind)).toBeGreaterThan(contrast(rest, behind));
            expect(contrast(await painted(today, 'color'), hover)).toBeGreaterThanOrEqual(4.5);
        });

        test(`Lux states — a day inside a chosen range keeps its mark under the pointer, on a ${colorScheme} page`, async ({ page }) => {
            const inside = page.locator('#range .p-datepicker-day-selected-range');
            const other = page.locator('#range .p-datepicker-day-cell:not(.p-datepicker-today) > .p-datepicker-day', { hasText: /^\s*10\s*$/ });
            const behind = await painted(page.locator('main'));

            // The 15th to the 19th, today among them; the 14th and the 20th are the two ends.
            await expect(inside).toHaveText(['15', '16', '17', '18', '19']);
            await point(other);
            const plainHover = await painted(other);

            for (const box of [inside.nth(1), inside.nth(2)]) {
                const rest = await painted(box);
                await point(box);
                const hover = await painted(box);

                expect(hover).not.toBe(plainHover);
                expect(contrast(hover, behind)).toBeGreaterThan(contrast(rest, behind));
                expect(contrast(await painted(box, 'color'), hover)).toBeGreaterThanOrEqual(4.5);
            }
        });

        test(`Lux states — the remove icon of a chip answers the pointer, on a ${colorScheme} page`, async ({ page }) => {
            const icon = page.locator('#chip .p-chip-remove-icon');
            const off = page.locator('#chip-off .p-chip-remove-icon');

            expect(await fill(icon)).toBe('rgba(0, 0, 0, 0)');
            await point(icon);
            expect(await fill(icon)).toMatch(/\/ 0\.16\)$/);

            // The pointer goes through a disabled chip.
            const box = (await off.boundingBox())!;
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            await expect.poll(() => fill(icon)).toBe('rgba(0, 0, 0, 0)');
            expect(await fill(off)).toBe('rgba(0, 0, 0, 0)');
        });
    });
}
