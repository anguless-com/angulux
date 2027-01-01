import { expect, Locator, Page, test } from '@playwright/test';

/**
 * What is moved, measured and typed into on apps/verify/src/lux-tools.ts, used the way a person uses it.
 */
async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lux-tools?preset=${preset}`);
    await expect(page.locator('#model')).toContainText('volume');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const model = (page: Page): Locator => page.locator('#model');

/** Drags from one place to another, with the pointer going over whatever lies between. */
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }): Promise<void> {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2);
    await page.mouse.move(to.x, to.y);
    await page.mouse.up();
}

test('tools — a splitter is moved with the pointer and with the keys, and stops at its least size', async ({ page }) => {
    const errors = await open(page);
    const splitter = page.locator('#splitter');
    const [outer] = [await box(splitter)];
    const line = splitter.getByRole('separator').first();
    const panel = splitter.locator('> .p-splitterpanel').first();
    const { x, y, width } = await box(line);

    await drag(page, { x: x + width / 2, y: y + 5 }, { x: x + 100, y: y + 60 });
    expect(Math.abs((await box(panel)).width - (outer.width * 0.25 + 100))).toBeLessThanOrEqual(4);
    await expect(model(page)).toContainText('"sizes":"');
    await expect(line).toBeFocused();

    const before = (await box(panel)).width;
    await page.keyboard.press('ArrowLeft');
    await expect.poll(async () => Math.round(before - (await box(panel)).width)).toBe(5);
    await page.keyboard.press('Home');
    await expect.poll(async () => Math.abs((await box(panel)).width - outer.width * 0.1)).toBeLessThanOrEqual(2);
    // Words in a panel stay a line of words, also beside a panel that holds another splitter.
    await expect(splitter.locator('> .p-splitterpanel').first()).toHaveCSS('display', 'block');
    expect(errors).toEqual([]);
});

test('tools — a scroll panel scrolls with its bar and with the keys, and the short one is no stop for Tab', async ({ page, browserName }) => {
    await open(page);
    const content = page.locator('#scroll .p-scrollpanel-content');
    const bar = page.locator('#scroll .p-scrollpanel-bar-y');

    await content.hover();
    await expect(bar).toHaveCSS('opacity', '1');
    const [area, handle] = [await box(page.locator('#scroll')), await box(bar)];
    expect(Math.abs(handle.x + handle.width - area.x - area.width)).toBeLessThanOrEqual(1);
    await drag(page, { x: handle.x + 3, y: handle.y + 5 }, { x: handle.x - 40, y: area.y + area.height + 100 });
    await expect.poll(() => content.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop))).toBe(0);
    expect((await box(bar)).y + (await box(bar)).height).toBeLessThanOrEqual(area.y + area.height + 0.5);

    await content.evaluate((el) => {
        el.scrollTop = 0;
        el.focus();
    });
    await page.keyboard.press('ArrowDown');
    // Playwright's WebKit on a Mac does not scroll with the arrow keys, as Safari does.
    if (browserName !== 'webkit') await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

    await expect(page.locator('#short .p-scrollpanel-bar')).toHaveCount(0);
    await expect(page.locator('#short .p-scrollpanel-content')).not.toHaveAttribute('tabindex');
});

test('tools — a knob follows the pointer, also outside of it, and the keys', async ({ page }) => {
    await open(page);
    const dial = page.locator('#knob svg');
    const { x, y, width, height } = await box(dial);
    const middle = { x: x + width / 2, y: y + height / 2 };

    await drag(page, { x: middle.x, y: y + 10 }, { x: middle.x + 160, y: middle.y });
    await expect(model(page)).toContainText('"volume":80');
    await expect(page.locator('#class')).toHaveClass('one two');
    await page.keyboard.press('ArrowDown');
    await expect(model(page)).toContainText('"volume":79');
    await page.keyboard.press('Home');
    await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '0');
});

test('tools — a code is typed, taken back and left with Tab', async ({ page }) => {
    await open(page);
    const fields = page.locator('#otp input');

    await fields.first().focus();
    await page.keyboard.type('12a3');
    await expect(model(page)).toContainText('"code":"123"');
    await expect(fields.nth(3)).toBeFocused();
    await page.keyboard.press('Backspace');
    await expect(fields.nth(2)).toBeFocused();
    await page.keyboard.press('Backspace');
    await expect(model(page)).toContainText('"code":"12"');
    await page.keyboard.type('99');
    await expect(model(page)).toContainText('"code":"1');
    await fields.last().focus();
    await page.keyboard.press('Tab');
    await expect(fields.last()).not.toBeFocused();
});

test('tools — the handle of two images uncovers the one on top', async ({ page }) => {
    await open(page);
    const handle = page.getByRole('slider', { name: 'Before and after' });
    const over = page.locator('#images img').nth(1);

    await expect(over).toHaveCSS('clip-path', /50%/);
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await expect(over).toHaveCSS('clip-path', /51%/);
    const { x, y, width, height } = await box(page.locator('#images'));
    // The size it is given, and the height that goes with it: it was as high as a line of text. The pictures fill it.
    expect([width, height]).toEqual([320, 180]);
    expect(await box(over)).toMatchObject({ x, y, width, height });
    await page.mouse.click(x + width * 0.8, y + height / 2);
    await expect.poll(async () => +(await handle.inputValue())).toBeGreaterThan(75);
});

test('tools — a terminal answers under the command, and stays at its end', async ({ page }) => {
    await open(page);
    const terminal = page.locator('#terminal');

    await terminal.click();
    for (const command of ['help', 'date', 'who', 'help']) {
        await page.keyboard.type(command);
        await page.keyboard.press('Enter');
    }
    await expect(terminal.getByRole('log')).toContainText('31 December');
    await expect(terminal.locator('input')).toBeInViewport();
    expect(await terminal.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThanOrEqual(1);
});

test('tools — the parts of a meter lie on its bar, and what is too much does not stick out', async ({ page }) => {
    await open(page);
    for (const meter of await page.getByRole('meter').all()) {
        const bar = await box(meter);

        for (const part of await meter.locator('.p-metergroup-meter').all()) {
            const { x, y, width, height } = await box(part);

            expect(Math.min(width, height)).toBeGreaterThan(0);
            expect(x + width).toBeLessThanOrEqual(bar.x + bar.width + 0.5);
            expect(y + height).toBeLessThanOrEqual(bar.y + bar.height + 0.5);
            await expect(part).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        }
    }
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`tools — a button shows its menu and hides it, motion: ${reducedMotion}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await open(page);
        const button = page.locator('#menu button');
        const field = page.getByLabel('Filter');

        for (let times = 0; times < 2; times++) {
            await button.click();
            await expect(field).toBeVisible();
            await button.click();
            await expect(field).toBeHidden();
        }
        await button.click();
        await field.focus();
        await page.keyboard.press('Escape');
        await expect(field).toBeHidden();
        await button.click();
        await page.locator('#class').click();
        await expect(field).toBeHidden();
    });

    test(`tools — what comes in on scrolling is there at the end, motion: ${reducedMotion}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await open(page);
        const item = page.locator('#come');

        await expect(item).toHaveCSS('opacity', reducedMotion === 'reduce' ? '1' : '0');
        await item.scrollIntoViewIfNeeded();
        await expect(item).toHaveCSS('opacity', '1');
        await expect(item).not.toHaveClass(/come/);
    });
}

test('tools — on a phone nothing is wider than the screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
