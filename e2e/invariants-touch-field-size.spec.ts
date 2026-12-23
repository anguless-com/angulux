import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * Under a finger, no field is set in less than 16px.
 *
 * WHY: Safari on iOS zooms the page into a focused field whose text is smaller, and leaves it zoomed
 * when the field is left. Measured in Safari on the iOS 27 simulator: a tap on a 14px input scales the
 * page by 1.142, on a 16px one by nothing. Lux sets its fields in 14px, so it raises the three size
 * tokens where the pointer is coarse. The read-only input that is the swatch of a colour picker had no
 * size at all and took Safari's 11px: 1.455, under every preset.
 *
 * WHAT THIS CANNOT SHOW: the zoom. Chromium does not do it. This holds the sizes that prevent it.
 *
 * The pages are apps/verify/src/lux-shape.ts and, for the colour picker, the case `select-color-tab`
 * of apps/verify/src/probes.ts, which runs the upstream preset.
 */

const TOKENS = ['--p-form-field-font-size', '--p-form-field-sm-font-size', '--p-form-field-lg-font-size'];

async function open(browser: Browser, baseURL: string | undefined, preset: string, touch: boolean): Promise<Page> {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
    const page = await context.newPage();
    await page.goto(`/lux-shape?preset=${preset}`);
    await expect(page.locator('.p-datatable tbody tr')).toHaveCount(5);
    // The premise. Without it every reading below would be of a mouse.
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(touch);
    return page;
}

/** What each token comes to, in pixels, on an element that is set in it. */
const tokenSizes = (page: Page): Promise<string[]> =>
    page.evaluate((tokens) => {
        const probe = document.body.appendChild(document.createElement('span'));
        const sizes = tokens.map((token) => {
            probe.style.fontSize = `var(${token})`;
            return getComputedStyle(probe).fontSize;
        });
        probe.remove();
        return sizes;
    }, TOKENS);

for (const preset of ['lux', 'compact']) {
    test(`${preset}: a field of any size is 16px under a finger, and the button and the select beside it stay level with it`, async ({ browser, baseURL }) => {
        const page = await open(browser, baseURL, preset, true);

        expect(await tokenSizes(page)).toEqual(['16px', '16px', '16px']);
        for (const control of ['#name', '#probe-button button', '.p-select-label', '.p-multiselect-label']) {
            await expect(page.locator(control)).toHaveCSS('font-size', '16px');
        }
        const height = (selector: string) => page.locator(selector).evaluate((found) => found.getBoundingClientRect().height);
        expect(await height('.p-select')).toBeCloseTo(await height('#name'), 0);
        expect(await height('.p-multiselect')).toBeCloseTo(await height('#name'), 0);

        // An application that sets its root in 14px: 1rem is then too small, and 16px still holds.
        await page.evaluate(() => (document.documentElement.style.fontSize = '14px'));
        expect(await tokenSizes(page)).toEqual(['16px', '16px', '16px']);
        await page.context().close();
    });
}

test('with a mouse Lux keeps its own sizes', async ({ browser, baseURL }) => {
    const page = await open(browser, baseURL, 'lux', false);
    expect(await tokenSizes(page)).toEqual(['14px', '13px', '16px']);
    await page.context().close();
});

test('a preset built on Lux with larger fields keeps them under a finger', async ({ browser, baseURL }) => {
    const page = await open(browser, baseURL, 'lux-large', true);
    expect(await tokenSizes(page)).toEqual(['18px', '16px', '16px']);
    await page.context().close();
});

test('the swatch of a colour picker is set in 16px, whatever the preset', async ({ page }) => {
    await page.goto('/probes?case=select-color-tab');
    await expect(page.locator('#sct-color')).toHaveCSS('font-size', '16px');
});
