import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * An accordion in the hands of a person: a real pointer, a real keyboard, and what is drawn.
 *
 * It came from the attic with defects that its own spec did not look for: the arrows, Home and End of a
 * field inside a panel did nothing, panels written without a value were all open and could not be closed,
 * and a panel opened with the keyboard told the application nothing. accordion.spec.ts holds the rules;
 * this holds what takes a browser.
 *
 * The page is apps/verify/src/lux-accordion.ts.
 */

const header = (page: Page, id: string, name: string | RegExp): Locator => page.locator(`#${id}`).getByRole('button', { name }).first();
const region = (page: Page, name: string | RegExp): Locator => page.getByRole('region', { name });
const log = (page: Page) => page.locator('#log');

async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-accordion?preset=${preset}`);
    await expect(page.locator('#street')).toBeVisible();
    return errors;
}

/** Waits for a panel to stop growing or shrinking. */
const settled = (page: Page) => page.evaluate(async () => void (await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)))));

test('accordion — a field in an open panel has all of its keys', async ({ page }) => {
    const errors = await open(page);
    const at = (id: string) => page.locator(id).evaluate((el: HTMLInputElement) => el.selectionStart);
    const put = (id: string, place: number) => page.locator(id).evaluate((el: HTMLInputElement, p) => (el.focus(), el.setSelectionRange(p, p)), place);

    await put('#note', 1);
    await page.keyboard.press('ArrowDown');
    expect(await at('#note'), 'one line down').toBe(5);
    await page.keyboard.press('ArrowUp');
    expect(await at('#note')).toBe(1);

    await put('#street', 3);
    await page.keyboard.press('ArrowRight');
    expect(await at('#street')).toBe(4);
    const kept = await page.evaluate(() =>
        ['Home', 'End', 'ArrowDown', 'ArrowUp'].map((key) => document.querySelector('#street')!.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true })))
    );
    expect(kept, 'Home and End are the platform’s, so what is held is that nobody takes them').toEqual([true, true, true, true]);
    expect(errors).toEqual([]);
});

test('accordion — a pointer and the keys open and close a panel, and the application is told', async ({ page }) => {
    const errors = await open(page);
    const first = header(page, 'faq', 'When will');

    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(region(page, 'When will')).toBeVisible();
    await expect(page.locator('#street'), 'one at a time').toBeHidden();
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Space');
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(log(page)).toHaveText('open:delivery close:delivery open:delivery');

    await header(page, 'many', 'Color').click();
    await expect(region(page, 'Size'), 'with multiple the other stays').toBeVisible();
    await expect(region(page, 'Color')).toBeVisible();
    await expect(page.locator('#model')).toContainText('"many":["a","b"]');
    expect(errors).toEqual([]);
});

test('accordion — Tab goes past what is closed, the arrows from header to header', async ({ page }) => {
    await open(page);
    const words = () => page.evaluate(() => document.activeElement!.textContent!.trim().slice(0, 9));

    await header(page, 'faq', 'When will').focus();
    await page.keyboard.press('Tab');
    expect(await words(), 'not to the link of the closed panel').toBe('Can I cha');
    await page.keyboard.press('Tab');
    await expect(page.locator('#street')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('ArrowDown');
    expect(await words(), 'past the disabled one').toBe('How do I ');
    await page.keyboard.press('ArrowDown');
    expect(await words(), 'round the end').toBe('When will');

    await header(page, 'headed', 'Prices').focus();
    await page.keyboard.press('ArrowDown');
    expect(await words(), 'past the words between, and the accordion inside').toBe('My accoun');
});

test('accordion — panels without a value open and close one by one', async ({ page }) => {
    await open(page);

    await expect(region(page, 'No value, first')).toBeHidden();
    await expect(region(page, 'No value, second')).toBeHidden();
    await header(page, 'plain', 'No value, first').click();
    await expect(region(page, 'No value, first')).toBeVisible();
    await expect(region(page, 'No value, second')).toBeHidden();
    await header(page, 'plain', 'No value, second').click();
    await expect(region(page, 'No value, first')).toBeHidden();
    await expect(region(page, 'No value, second')).toBeVisible();
});

test('accordion — selectOnFocus: Tab opens, and a click does not close what its own focus opened', async ({ page }) => {
    await open(page);
    const one = header(page, 'follows', 'focus, one');

    await one.click();
    await expect(region(page, 'focus, one')).toBeVisible();
    await expect(one).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(region(page, 'focus, two')).toBeVisible();
    await expect(one).toHaveAttribute('aria-expanded', 'false');
});

test('accordion — a button in a header does its own work', async ({ page }) => {
    await open(page);

    await page.locator('#action').click();
    await page.locator('#action').focus();
    await page.keyboard.press('Enter');
    await expect(log(page)).toHaveText('action:1 action:1');
    await expect(region(page, 'My account')).toBeHidden();
});

for (const preset of ['lux', 'aura']) {
    test(`accordion (${preset}) — a header in a heading looks like one on its own`, async ({ page }) => {
        await open(page, preset);
        const look = (locator: Locator) =>
            locator.evaluate((el) => {
                const { fontSize, fontWeight, color, backgroundColor, paddingLeft } = getComputedStyle(el);
                return { fontSize, fontWeight, color, backgroundColor, paddingLeft, height: el.getBoundingClientRect().height };
            });

        await settled(page);
        expect(await page.locator('#many').evaluate((el) => getComputedStyle(el).display), 'a block, so that a margin above it counts').toBe('block');
        // Open, closed, and closed under the pointer.
        expect(await look(header(page, 'headed', 'Prices'))).toEqual(await look(header(page, 'many', 'Size')));
        const plain = header(page, 'many', 'Color');
        const headed = header(page, 'headed', 'My account');
        const { height: _own, ...closed } = await look(plain);
        expect(await look(headed)).toMatchObject(closed);
        const hovered = async (locator: Locator) => {
            await locator.hover({ position: { x: 5, y: 5 } });
            await settled(page);
            return (await look(locator)).color;
        };
        expect(await hovered(headed)).toBe(await hovered(plain));
    });
}

test('accordion — a list opened in a panel is not cut by it, and nothing sticks out of a narrow phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const box = (await header(page, 'faq', 'Can I change').boundingBox())!;
    const icon = (await header(page, 'faq', 'Can I change').locator('svg').boundingBox())!;
    expect(box.x + box.width - icon.x - icon.width, 'the arrow keeps its place beside a long header').toBeCloseTo(18, 0);
    expect(icon.width).toBe(16);

    await page.locator('#city').click();
    const last = page.getByRole('option', { name: 'Da Nang' });
    await last.click();
    await expect(page.locator('#city')).toContainText('Da Nang');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`accordion — a panel ${reducedMotion === 'reduce' ? 'is open at once' : 'grows as it opens'} (${reducedMotion})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await open(page);
        const names = await page.evaluateHandle(() => {
            const names: string[] = [];
            document.addEventListener('animationstart', (e) => names.push(e.animationName), true);
            return names;
        });
        const grew = () => names.evaluate((all) => all.some((name) => name.includes('collapsible')));

        await header(page, 'many', 'Color').click();
        await expect(region(page, 'Color')).toBeVisible();
        if (reducedMotion === 'no-preference') {
            await expect.poll(grew).toBe(true);
        } else {
            // Two frames on, an animation would have started, and after `settled` it would have been recorded.
            await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            await settled(page);
            expect(await grew()).toBe(false);
        }
    });
}

test('accordion — a header is 8px shorter in Lux Compact', async ({ page }) => {
    const heights: number[] = [];
    for (const preset of ['lux', 'compact']) {
        await open(page, preset);
        heights.push((await header(page, 'many', 'Color').boundingBox())!.height);
    }
    expect(heights[0] - heights[1]).toBeCloseTo(8, 0);
});
