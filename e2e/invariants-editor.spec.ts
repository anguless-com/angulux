import { expect, Locator, Page, test } from '@playwright/test';

/**
 * The editor on apps/verify/src/lux-editor.ts, used the way a person uses it: with a mouse, a finger and the keyboard.
 */
async function open(page: Page, query = ''): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(`/lux-editor?preset=lux${query}`);
    await expect(text(page, 'Read only')).toBeVisible();

    return errors;
}

const text = (page: Page, name: string): Locator => page.getByRole('textbox', { name, exact: true });
const bar = (page: Page, name = 'Description'): Locator => page.getByRole('toolbar', { name, exact: true });
const control = (page: Page, name: string): Locator => bar(page).getByRole('button', { name });
const expectValue = (page: Page, value: string | null) => expect.poll(async () => JSON.parse((await page.locator('#model').textContent()) ?? '')).toBe(value);
const focused = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.className ?? '');
const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };

/** Takes all that is written away. */
async function clear(page: Page): Promise<void> {
    await text(page, 'Description').focus();
    await page.keyboard.press('ControlOrMeta+a');
    // Without it an empty heading stays, and what is written next is one.
    await control(page, 'Remove Styles').click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Backspace');
    await expectValue(page, null);
}

test('editor — what is written is the value, as HTML, and null when it is empty', async ({ page }) => {
    const errors = await open(page);

    await clear(page);
    await page.keyboard.type('Hello there');
    await expectValue(page, '<p>Hello there</p>');
    await page.keyboard.press('ControlOrMeta+a');
    await control(page, 'Bold').click();
    await expectValue(page, '<p><strong>Hello there</strong></p>');
    await expect(text(page, 'Description')).toBeFocused();
    expect(errors).toEqual([]);
});

test('editor — undo stops at the text that the form gave', async ({ page }) => {
    await open(page);
    const before = await text(page, 'Description').innerText();

    await text(page, 'Description').locator('h2').click();
    await page.keyboard.type('x');
    await page.keyboard.press('ControlOrMeta+z');
    await page.keyboard.press('ControlOrMeta+z');
    await page.keyboard.press('ControlOrMeta+z');
    expect(await text(page, 'Description').innerText()).toBe(before);
});

test('editor — lists are numbered, marked and checked, in the editor as in the value', async ({ page }) => {
    await open(page);
    const marks = await text(page, 'Description')
        .locator('li > .ql-ui')
        .evaluateAll((all) => all.map((each) => getComputedStyle(each, '::before').content));

    expect(marks).toEqual([expect.stringContaining('list-0'), expect.stringContaining('list-1'), expect.stringContaining('list-0'), '"•"', '"☑"', '"☐"']);

    const mark = await box(text(page, 'Description').locator('li', { hasText: 'shoes' }));

    await page.mouse.click(mark.x + 12, mark.y + mark.height / 2);
    await expect.poll(async () => JSON.parse((await page.locator('#model').textContent()) ?? '')).toContain('<li data-list="checked">shoes</li>');
});

test('editor — Tab goes through the toolbar in one step, into the text, and out of it', async ({ page }) => {
    await open(page);
    await control(page, 'Text style').focus();
    await page.keyboard.press('Tab');
    await expect(text(page, 'Description')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#after')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(text(page, 'Description')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(control(page, 'Text style')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(control(page, 'Bold')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(control(page, 'Font')).toBeFocused();
});

test('editor — in a list Tab moves the line, and Escape and Tab leave', async ({ page }) => {
    await open(page);
    const line = text(page, 'Description').locator('li', { hasText: 'The covered market' });

    // At the start of its text.
    await line.click({ position: { x: 22, y: 10 } });
    await page.keyboard.press('Tab');
    await expect(line).toHaveClass('ql-indent-1');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(page.locator('#after')).toBeFocused();
    await expect(line).toHaveClass('ql-indent-1');
});

test('editor — a list of the toolbar is opened, gone through and closed with the keyboard', async ({ page }) => {
    await open(page);
    await clear(page);
    await page.keyboard.type('Hello');
    await control(page, 'Text style').focus();
    await page.keyboard.press('Space');
    await expect(control(page, 'Text style')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expectValue(page, '<h2>Hello</h2>');
    await expect(control(page, 'Text style')).toHaveAttribute('aria-expanded', 'false');

    await control(page, 'Text color').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(control(page, 'Text color')).toBeFocused();
    await expect(control(page, 'Text color')).toHaveAttribute('aria-expanded', 'false');
    await expectValue(page, '<h2>Hello</h2>');
});

test('editor — Escape closes the list of the toolbar first, and then the dialog', async ({ page }) => {
    await open(page);
    await page.locator('#open').getByRole('button').click();
    await expect(text(page, 'Note')).toBeVisible();
    await bar(page, 'Note').getByRole('button', { name: 'Alignment' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(page.locator('.ql-expanded')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('editor — a link is read, written and taken away, with the keyboard too', async ({ page }) => {
    await open(page);
    await text(page, 'Description').getByRole('link', { name: 'a map' }).click();
    const tooltip = page.locator('#full .ql-tooltip');

    await expect(tooltip.getByText('https://example.com/map')).toBeVisible();

    const [edit, area] = [tooltip.getByRole('button').first(), text(page, 'Description')];

    await edit.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Link', exact: true })).toBeFocused();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('https://example.com/new');
    await page.keyboard.press('Enter');
    await expect(area.getByRole('link', { name: 'a map' })).toHaveAttribute('href', 'https://example.com/new');
    await expect(page).toHaveURL(/lux-editor/);
});

for (const width of [800, 390]) {
    test(`editor — what opens stays over the editor, in a window of ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });

        for (const query of ['', '&dir=rtl']) {
            await open(page, query);
            const editor = await box(page.locator('#full agl-editor'));
            const inside = async (what: Locator) => {
                const { x, width: wide } = await box(what);

                expect(x, `${await what.getAttribute('class')} ${query}`).toBeGreaterThanOrEqual(0);
                expect(x + wide).toBeLessThanOrEqual(width);

                return { x, wide };
            };

            for (const name of ['Text style', 'Font', 'Text color', 'Background color', 'Alignment']) {
                await control(page, name).click();
                await inside(page.locator('#full .ql-expanded .ql-picker-options'));
                await control(page, name).click();
            }

            await text(page, 'Description').getByRole('link', { name: 'a map' }).click();
            await page.locator('#full .ql-tooltip .ql-action').click();

            const { x, wide } = await inside(page.locator('#full .ql-tooltip'));

            expect(x).toBeGreaterThanOrEqual(editor.x);
            expect(x + wide).toBeLessThanOrEqual(editor.x + editor.width + 1);
            expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
        }
    });
}

test('editor — read only and disabled take no text, and read only can be read with the keyboard', async ({ page }) => {
    await open(page);

    for (const name of ['Disabled', 'Read only']) {
        await text(page, name).click({ force: true });
        await page.keyboard.type('x');
        await expect(text(page, name)).toHaveText('Two lines of text', { useInnerText: true });
    }

    await expect(bar(page, 'Disabled')).toHaveAttribute('inert', '');
    await expect(text(page, 'Invalid')).toHaveAttribute('aria-invalid', 'true');
    await text(page, 'Read only').focus();
    expect(await focused(page)).toContain('ql-editor');
});
