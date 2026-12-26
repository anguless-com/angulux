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
 * - On a dark page the shadow of a floating layer could not be seen. A list, a menu or a popover has
 *   the fill of the card or the dialog it opens over, so nothing but a hairline set it apart, and the
 *   words it cut off read as its own. Its shadow darkens what lies beside it.
 * - On a light page the focus ring of a success, an info and a warn button, and of the close button of
 *   a warn message, was under 3:1 against what it is drawn on (WCAG 1.4.11). Lux had moved the fills
 *   and the words of the severities to darker steps and left the rings behind.
 * - The item of a menu, or the option of a list, that the arrow keys are on had a faint fill and nothing
 *   else, under 1.3:1 against the layer. It has the focus ring too, and one under the pointer does not.
 *
 * The pages are apps/verify/src/lux-disabled.ts, lux-invalid.ts, lux-hover.ts, lux-layers.ts and
 * contrast.ts.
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

/**
 * The red channel of what is painted 2 to 5px under the bottom edge of a layer. The value a fifth of
 * the middle of that strip is darker than: on a dark page a word or a line that runs through it is
 * lighter than the ground, and does not count.
 */
async function beside(page: Page, layer: Locator): Promise<number> {
    const { x, y, width, height } = (await layer.boundingBox())!;
    const strip = await page.screenshot({ clip: { x: Math.round(x + width / 4), y: Math.ceil(y + height) + 2, width: Math.round(width / 2), height: 3 } });

    return page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d')!;
        canvas.drawImage(image, 0, 0);
        const reds = canvas
            .getImageData(0, 0, image.width, image.height)
            .data.filter((_, i) => i % 4 === 0)
            .sort();

        return reds[Math.floor(reds.length / 5)];
    }, strip.toString('base64'));
}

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

    const STACKED = [
        { name: 'the list of a select over a card', view: 'on-card', open: '.p-select', layer: '.p-select-overlay', under: '.sheet' },
        { name: 'a menu over a card', view: 'on-card', open: '#menu-open button', layer: '.p-menu-overlay', under: '.sheet' },
        { name: 'a popover over a card', view: 'on-card', open: '#popover-open button', layer: '.p-popover', under: '.sheet' },
        { name: 'the list of a select over a dialog', view: 'in-dialog', open: '.p-dialog .p-select', layer: '.p-select-overlay', under: '.p-dialog' }
    ];

    for (const { name, view, open: opener, layer, under } of STACKED) {
        test(`Lux states — ${name} casts a shadow that can be seen, on a dark page`, async ({ page }) => {
            await page.goto(`/lux-layers?preset=lux&view=${view}`);
            await page.locator(opener).click();
            const box = page.locator(layer);
            await expect(box).toBeVisible();
            await expect.poll(() => page.evaluate(() => document.getAnimations().every((a) => a.playState === 'finished' || a.effect?.getComputedTiming().endTime === Infinity))).toBe(true);

            // The two have one fill: without a shadow only the hairline is left.
            const [r] = (await fill(page.locator(under))).match(/\d+/g)!.map(Number);
            expect(await fill(box)).toBe(await fill(page.locator(under)));

            expect(await beside(page, box), `the card is ${r}`).toBeLessThanOrEqual(r * 0.8);
        });
    }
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

/** Two frames: by then the change of colour that focus starts is among the element's animations. WebKit lists it a frame late. */
const frames = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

/** The focus ring of a box: its shape, and the colours of the ring and of what it is drawn on, which is the box itself when the ring is inside its edge. */
const ring = (box: Locator): Promise<{ shape: string; colour: string; under: string }> =>
    box.evaluate((el) => {
        const { outlineColor, outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(el);
        const canvas = document.createElement('canvas').getContext('2d')!;
        const chain: Element[] = [];

        for (let up = parseFloat(outlineOffset) < 0 ? el : el.parentElement; up; up = up.parentElement) chain.unshift(up);

        const paint = (colours: string[]): string => {
            for (const colour of ['#ffffff', ...colours]) {
                canvas.fillStyle = colour;
                canvas.fillRect(0, 0, 1, 1);
            }

            return `rgb(${[...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ')})`;
        };
        const under = chain.map((up) => getComputedStyle(up).backgroundColor);

        return { shape: `${outlineStyle} ${outlineWidth} ${outlineOffset}`, colour: paint([...under, outlineColor]), under: paint(under) };
    });

for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`the keyboard, ${colorScheme} scheme`, () => {
        test.use({ colorScheme });

        const SCENES = [
            { name: 'a button of any severity', boxes: ':is(#buttons, #buttons-outlined, #buttons-text, #splitbuttons) .p-button', count: 34 },
            { name: 'the close button of a message or a toast', boxes: ':is(.p-message-close-button, .p-toast-close-button)', count: 12 }
        ];

        for (const { name, boxes, count } of SCENES) {
            for (const under of ['content', 'ground']) {
                test(`Lux states — the focus ring of ${name} is 3:1 against what it is drawn on, ${colorScheme}, over the ${under}`, async ({ page }) => {
                    await page.goto(`/contrast?preset=lux&under=${under}`);
                    await page.locator('#show-toasts').click();
                    await expect(page.locator('.p-toast-message')).toHaveCount(6);
                    await expect(page.locator(boxes)).toHaveCount(count);
                    // Focus moved by a script shows a ring only after a key.
                    await page.keyboard.press('Tab');

                    const faint: string[] = [];

                    for (const box of await page.locator(boxes).all()) {
                        await box.focus();
                        await frames(page);
                        await expect.poll(() => box.evaluate((el) => el.matches(':focus-visible') && el.getAnimations().every((a) => a.playState === 'finished'))).toBe(true);
                        const { shape, colour, under: ground } = await ring(box);

                        expect(shape).toBe('solid 2px 2px');
                        if (contrast(colour, ground) < 3) {
                            faint.push(`${contrast(colour, ground).toFixed(2)} ${colour} on ${ground}: ${await box.evaluate((el) => `${el.className} in ${el.closest('.p-message, .p-toast-message, .row')!.className}`)}`);
                        }
                    }

                    expect(faint).toEqual([]);
                });
            }
        }

        const MENUS = [
            { name: 'a menu', path: '/lux-layers?preset=lux&view=menu', open: '#open button', items: '.p-menu-item > .p-menu-item-content', first: 'Duplicate', second: 'Export as PDF' },
            { name: 'the menu of a split button', path: '/contrast?preset=lux', open: '#splitbuttons .p-splitbutton-dropdown', items: '.p-tieredmenu-item > .p-tieredmenu-item-content', first: 'Update', second: 'Delete' }
        ];

        for (const { name, path, open: opener, items, first, second } of MENUS) {
            test(`Lux states — the item of ${name} that the keyboard is on has a ring of 3:1, from the moment a key opens it, ${colorScheme}`, async ({ page }) => {
                await page.goto(path);
                await page.locator(opener).first().focus();
                await page.keyboard.press('Enter');
                await expect(page.locator(items).first()).toBeVisible();
                await expect(page.getByRole('menu').first()).toBeFocused();

                for (const [key, label] of [[null, first], ['ArrowDown', second]] as const) {
                    if (key) await page.keyboard.press(key);
                    const item = page.locator(items, { hasText: label });
                    await expect(item.locator('xpath=..')).toHaveClass(/p-focus/);
                    await expect.poll(() => item.evaluate((el) => el.getAnimations({ subtree: true }).every((a) => a.playState === 'finished'))).toBe(true);
                    const { shape, colour, under } = await ring(item);

                    expect(shape, label).toBe('solid 2px -2px');
                    expect(contrast(colour, under), label).toBeGreaterThanOrEqual(3);
                    // The one item, and no other.
                    expect(await page.locator(items).evaluateAll((all) => all.filter((el) => getComputedStyle(el).outlineStyle !== 'none').length), label).toBe(1);
                }
            });

            test(`Lux states — an item of ${name} under the pointer has a fill and no ring, ${colorScheme}`, async ({ page }) => {
                await page.goto(path);
                await page.locator(opener).first().click();
                const item = page.locator(items, { hasText: first });
                await expect(item).toBeVisible();
                const rest = await fill(item);

                await point(item);
                expect(await fill(item)).not.toBe(rest);
                expect(await page.locator(items).evaluateAll((all) => all.filter((el) => getComputedStyle(el).outlineStyle !== 'none').length)).toBe(0);
            });
        }

        const LISTS = [
            { name: 'a select', field: '#one', option: '.p-select-option' },
            { name: 'a select with a filter, in the body', field: '#filtered', option: '.p-select-option' },
            { name: 'a multi-select, in the body', field: '#many', option: '.p-multiselect-option' }
        ];

        for (const { name, field, option } of LISTS) {
            test(`Lux states — the option of ${name} has a ring of 3:1 while the arrow keys are on it, and none under the pointer, ${colorScheme}`, async ({ page }) => {
                await page.goto('/lux-layers?preset=lux&view=lists');
                const options = page.locator(option);
                const ringed = (): Promise<string[]> => options.evaluateAll((all) => all.filter((el) => getComputedStyle(el).outlineStyle !== 'none').map((el) => el.textContent!.trim()));
                const marked = page.locator(`${option}.p-focus`);

                // Opened with the pointer: the chosen option is marked by its fill, as it was.
                await page.locator(field).click();
                await expect(options).toHaveCount(5);
                await options.nth(2).hover();
                await expect(marked).toHaveText('Ho Chi Minh City');
                expect(await ringed()).toEqual([]);

                await page.keyboard.press('ArrowDown');
                await expect(marked).toHaveText('Hai Phong');
                await expect.poll(ringed).toEqual(['Hai Phong']);
                await expect.poll(() => marked.evaluate((el) => el.getAnimations().every((a) => a.playState === 'finished'))).toBe(true);
                const { shape, colour, under } = await ring(marked);
                expect(shape).toBe('solid 2px -2px');
                expect(contrast(colour, under)).toBeGreaterThanOrEqual(3);

                // Back to the pointer.
                await options.nth(0).hover();
                await expect(marked).toHaveText('Hanoi');
                await expect.poll(ringed).toEqual([]);

                // Closed by a key, opened again with the pointer: no ring is left over.
                await page.keyboard.press('ArrowDown');
                await expect.poll(ringed).toEqual(['Da Nang']);
                await page.keyboard.press('Escape');
                await expect(options).toHaveCount(0);
                await page.mouse.move(0, 0);
                await page.locator(field).click();
                await expect(options).toHaveCount(5);
                expect(await ringed()).toEqual([]);
            });
        }

        test(`Lux states — the match mode of a column filter has a ring of 3:1 while the arrow keys are on it, and none under the pointer, ${colorScheme}`, async ({ page }) => {
            await page.goto('/lux-layers?preset=lux&view=filter');
            const modes = page.locator('.p-datatable-filter-constraint');
            const ringed = (): Promise<string[]> => modes.evaluateAll((all) => all.filter((el) => getComputedStyle(el).outlineStyle !== 'none').map((el) => el.textContent!.trim()));

            // Opened with the pointer: the mode in force has the focus and its own fill, as it had.
            await page.locator('.p-datatable-column-filter-button').click();
            await expect(modes.first()).toBeFocused();
            await modes.nth(2).hover();
            expect(await ringed()).toEqual([]);

            // Down to the last one, which clears the filter. The first is the mode in force, with a fill of its own.
            for (const [key, index] of [['ArrowDown', 1], ['ArrowUp', 0], ['ArrowDown', 1], ['ArrowDown', 2], ['ArrowDown', 3], ['ArrowDown', 4], ['ArrowDown', 5], ['ArrowDown', 6]] as const) {
                const mode = modes.nth(index);

                await page.keyboard.press(key);
                await expect(mode).toBeFocused();
                expect(await ringed()).toEqual([(await mode.innerText()).trim()]);
                await expect.poll(() => mode.evaluate((el) => el.getAnimations().every((a) => a.playState === 'finished'))).toBe(true);
                const { shape, colour, under } = await ring(mode);
                expect(shape).toBe('solid 2px -2px');
                expect(contrast(colour, under)).toBeGreaterThanOrEqual(3);
            }
            await expect(modes).toHaveCount(7);
        });
    });
}
