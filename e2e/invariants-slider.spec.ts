import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A slider in the hands of a person: a real pointer, a real keyboard, and what is drawn.
 *
 * It came from the attic with defects that no spec of its own could see, as most of those never drew a
 * slider: a press on a bar 3px high that had to hit it, a range whose handles said no value to a screen
 * reader, a press that moved the handle used last and not the nearest one, arrows and fingers that went
 * the wrong way right to left. slider.spec.ts holds the arithmetic; this holds what takes a browser.
 *
 * The page is apps/verify/src/lux-slider.ts.
 */

const model = async (page: Page) => JSON.parse((await page.locator('#model').textContent())!);
const handle = (page: Page, name: string): Locator => page.getByRole('slider', { name, exact: true });

/** The middle of an element. */
async function middle(locator: Locator): Promise<{ x: number; y: number }> {
    const { x, y, width, height } = (await locator.boundingBox())!;
    return { x: x + width / 2, y: y + height / 2 };
}

async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-slider?preset=${preset}`);
    // The models are written a moment after the first drawing.
    await expect(handle(page, 'Volume')).toHaveAttribute('aria-valuenow', '40');
    await expect(handle(page, 'Highest')).toHaveAttribute('aria-valuenow', '70');
    return errors;
}

for (const preset of ['lux', 'compact', 'aura']) {
    test(`slider (${preset}) — each handle stands on its value, in the middle of the bar`, async ({ page }) => {
        const errors = await open(page, preset);

        for (const [id, names, values] of [
            ['#one', ['Volume'], [40]],
            ['#range', ['Lowest price', 'Highest price'], [20, 60]],
            ['#rtl', ['Level'], [60]],
            ['#ends', ['Start', 'End'], [0, 100]]
        ] as const) {
            const bar = (await page.locator(id).boundingBox())!;
            for (const [i, name] of names.entries()) {
                const at = await middle(handle(page, name));
                expect(at.x, `${name}, along the bar`).toBeCloseTo(bar.x + (bar.width * values[i]) / 100, 0);
                expect(at.y, `${name}, across the bar`).toBeCloseTo(bar.y + bar.height / 2, 0);
            }
        }
        for (const [id, names, values] of [
            ['#upright', ['Height'], [40]],
            ['#upright-range', ['Lowest', 'Highest'], [20, 70]]
        ] as const) {
            const bar = (await page.locator(id).boundingBox())!;
            for (const [i, name] of names.entries()) {
                const at = await middle(handle(page, name));
                expect(at.x, `${name}, across the bar`).toBeCloseTo(bar.x + bar.width / 2, 0);
                expect(at.y, `${name}, along the bar`).toBeCloseTo(bar.y + bar.height * (1 - values[i] / 100), 0);
            }
        }

        // The filled part goes from the start to the handle, or from one handle to the other.
        const filled = async (id: string) => {
            const [bar, part] = [(await page.locator(id).boundingBox())!, (await page.locator(`${id} .p-slider-range`).boundingBox())!];
            return [Math.round(((part.x - bar.x) / bar.width) * 100), Math.round((part.width / bar.width) * 100)];
        };
        expect(await filled('#one')).toEqual([0, 40]);
        expect(await filled('#range')).toEqual([20, 40]);
        expect(await filled('#rtl'), 'right to left it starts on the right').toEqual([60, 40]);
        expect(errors).toEqual([]);
    });
}

test('slider — a handle follows the pointer, from where it was taken', async ({ page }) => {
    const errors = await open(page);
    const at = await middle(handle(page, 'Volume'));

    // Taken 6px beside its middle, it does not jump there.
    await page.mouse.move(at.x + 6, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 7, at.y);
    expect((await model(page)).one).toBeLessThanOrEqual(41);

    // The pointer may leave the bar.
    await page.mouse.move(at.x + 6 + 60, at.y + 80, { steps: 5 });
    expect((await model(page)).one).toBe(70);
    await expect(page.locator('#one')).toHaveAttribute('data-p-sliding', 'true');
    await page.mouse.up();
    await expect(page.locator('#one')).toHaveAttribute('data-p-sliding', 'false');
    await expect(handle(page, 'Volume')).toBeFocused();

    await page.mouse.move(at.x, at.y);
    expect((await model(page)).one, 'let go').toBe(70);
    expect(errors).toEqual([]);
});

test('slider — a press beside the thin bar is on it, and moves the nearest handle', async ({ page }) => {
    const errors = await open(page);
    const bar = (await page.locator('#range').boundingBox())!;

    await page.mouse.click(bar.x + bar.width * 0.9, bar.y - 6);
    expect((await model(page)).range).toEqual([20, 90]);
    await expect(handle(page, 'Highest price')).toBeFocused();

    await page.mouse.click(bar.x + bar.width * 0.1, bar.y + bar.height + 6);
    expect((await model(page)).range).toEqual([10, 90]);
    await expect(handle(page, 'Lowest price')).toBeFocused();

    // Farther than the edge of a handle it is the page.
    await page.mouse.click(bar.x + bar.width * 0.5, bar.y - 13);
    expect((await model(page)).range).toEqual([10, 90]);

    const steps = (await page.locator('#steps').boundingBox())!;
    await page.mouse.click(steps.x + steps.width * 0.69, steps.y + 1);
    expect((await model(page)).steps, 'the nearest step').toBe(60);
    expect(errors).toEqual([]);
});

test('slider — a handle dragged past the other one goes on as the other', async ({ page }) => {
    const errors = await open(page);
    const start = await middle(handle(page, 'Lowest price'));

    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 120, start.y, { steps: 12 });
    await page.mouse.up();

    expect((await model(page)).range).toEqual([60, 80]);
    await expect(handle(page, 'Highest price')).toBeFocused();
    await expect(handle(page, 'Lowest price')).toHaveAttribute('aria-valuenow', '60');
    await expect(handle(page, 'Lowest price')).toHaveAttribute('aria-valuemax', '80');
    await expect(handle(page, 'Highest price')).toHaveAttribute('aria-valuemin', '60');
    expect(errors).toEqual([]);
});

test('slider — the keys move it, and right to left the arrows go the way they point', async ({ page }) => {
    const errors = await open(page);
    const keys = async (name: string, ...pressed: string[]) => {
        await handle(page, name).focus();
        for (const key of pressed) await page.keyboard.press(key);
    };

    await keys('Volume', 'ArrowRight', 'ArrowUp', 'PageUp', 'ArrowLeft');
    expect((await model(page)).one).toBe(51);
    await keys('Size', 'End', 'ArrowDown');
    expect((await model(page)).steps).toBe(80);
    await keys('Lowest price', 'End');
    expect((await model(page)).range, 'a handle stops at the other one').toEqual([60, 60]);
    await keys('Height', 'Home', 'ArrowUp');
    expect((await model(page)).upright).toBe(1);

    const before = (await middle(handle(page, 'Level'))).x;
    await keys('Level', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft');
    expect((await model(page)).rtl).toBe(45);
    expect((await middle(handle(page, 'Level'))).x).toBeLessThan(before);

    await keys('Quota', 'ArrowRight');
    await expect(handle(page, 'Quota')).toHaveAttribute('aria-valuenow', '40');
    expect(errors).toEqual([]);
});

test('slider — an invalid one stays marked under the pointer, and the handle that moved last is on top', async ({ page }) => {
    await open(page);
    const paint = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el).backgroundColor);
    const invalid = handle(page, 'Share');
    const marked = await paint(invalid);

    expect(marked).toBe(await paint(page.locator('#invalid .p-slider-range')));
    expect(marked).not.toBe(await paint(handle(page, 'Volume')));
    await invalid.hover();
    await page.waitForTimeout(300);
    expect(await paint(invalid)).toBe(marked);

    await handle(page, 'Lowest price').focus();
    await page.keyboard.press('End');
    const at = await middle(handle(page, 'Lowest price'));
    expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)!.getAttribute('aria-label'), at)).toBe('Lowest price');
});

test('slider — a header that stays in place is over it', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 300 });
    await open(page);
    const range = await page.locator('#range').boundingBox();

    await page.evaluate((y) => scrollTo(0, y), range!.y - 20);
    const at = await middle(handle(page, 'Lowest price'));
    expect(at.y).toBeLessThan(37);
    expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)!.closest('header, agl-slider')!.tagName, at)).toBe('HEADER');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`slider — with animate a press on the bar ${reducedMotion === 'reduce' ? 'jumps' : 'glides'} (${reducedMotion})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await open(page);
        const bar = (await page.locator('#animated').boundingBox())!;
        const started = page.locator('#animated').evaluate(
            (el) =>
                new Promise<string[]>((resolve) => {
                    const names: string[] = [];
                    el.addEventListener('transitionrun', (e) => names.push((e as TransitionEvent).propertyName));
                    el.addEventListener('click', () => requestAnimationFrame(() => requestAnimationFrame(() => resolve(names.filter((n) => /left|inset|width/.test(n))))));
                })
        );

        await page.mouse.click(bar.x + bar.width * 0.8, bar.y + 1);
        expect((await model(page)).animated).toBe(80);
        expect((await started).length > 0).toBe(reducedMotion === 'no-preference');
        await expect.poll(async () => Math.round((await middle(handle(page, 'Speed'))).x - bar.x)).toBe(160);
    });
}

test.describe('under a finger', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('slider — a handle takes a touch 20px from its middle, and a tap on the bar brings it', async ({ page }) => {
        const errors = await open(page);
        expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
        const at = await middle(handle(page, 'Volume'));

        for (const [x, y] of [[0, -20], [0, 20], [-20, 0], [20, 0]]) {
            expect(await page.evaluate(([px, py]) => document.elementFromPoint(px, py)!.getAttribute('aria-label'), [at.x + x, at.y + y]), `${x}, ${y}`).toBe('Volume');
        }

        const bar = (await page.locator('#one').boundingBox())!;
        await page.touchscreen.tap(bar.x + bar.width * 0.8, bar.y + 1);
        expect((await model(page)).one).toBe(80);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the larger area makes the page no wider').toBe(true);
        expect(errors).toEqual([]);
    });

    test('slider — a finger drags the handle and not the page', async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'The drag is sent through the DevTools protocol, which only Chromium has.');
        const errors = await open(page);
        const client = await page.context().newCDPSession(page);
        const at = await middle(handle(page, 'Level'));
        const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) => client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });

        await send('touchStart', at.x + 12, at.y + 12);
        for (let i = 1; i <= 10; i++) await send('touchMove', at.x + 12 - i * 4, at.y + 12 - i * 6);
        await send('touchEnd', at.x - 28, at.y - 48);

        await expect.poll(async () => (await model(page)).rtl, 'right to left, to the left is up').toBe(60);
        expect(await page.evaluate(() => scrollY)).toBe(0);
        expect(errors).toEqual([]);
    });
});

test.describe('in forced colors', () => {
    test.use({ forcedColors: 'active' });

    test('slider — the bar, its filled part and the handle are drawn', async ({ page }) => {
        await open(page);
        const [page_, filled, thumb, off] = await page.evaluate(() =>
            ['main', '#one .p-slider-range', '#one .p-slider-handle', '#disabled .p-slider-range'].map((s) => getComputedStyle(document.querySelector(s)!).backgroundColor)
        );

        expect(filled).not.toBe(page_);
        expect(thumb).not.toBe(page_);
        expect(thumb).not.toBe(filled);
        expect(off).not.toBe(filled);
        expect(await page.locator('#one').evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    });
});
