import { expect, Locator, Page, test } from '@playwright/test';

/**
 * What asks, opens and draws records on apps/verify/src/lux-ask.ts, used the way a person uses it.
 */
async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lux-ask?preset=${preset}`);
    await expect(page.locator('#model')).toContainText('step');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const events = (page: Page): Locator => page.locator('#model');

/** The layer when it has come to rest. */
async function shown(layer: Locator): Promise<Locator> {
    await expect(layer).toBeVisible();
    await expect(layer).not.toHaveAttribute('data-phase', /./);

    return layer;
}

test('ask — a question stands at its button, takes the focus and gives it back', async ({ page }) => {
    const errors = await open(page);
    const button = page.locator('#ask button');
    const popup = page.getByRole('alertdialog', { name: 'Delete this order?' });

    await button.focus();
    await page.keyboard.press('Enter');
    await shown(popup);
    await expect(popup.getByRole('button', { name: 'Yes' })).toBeFocused();
    const [at, below] = [await box(button), await box(popup)];
    expect(below.y).toBeGreaterThan(at.y + at.height);
    expect(below.y).toBeLessThan(at.y + at.height + 16);
    expect(Math.abs(below.x - at.x)).toBeLessThanOrEqual(1);
    await page.keyboard.press('Tab');
    await expect(popup.getByRole('button', { name: 'No' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(popup).toBeHidden();
    await expect(button).toBeFocused();
    await expect(events(page)).toContainText('"no"');
    expect(errors).toEqual([]);
});

test('ask — Escape answers the question and leaves the dialog it was asked in', async ({ page }) => {
    await open(page);
    await page.locator('#nested button').click();
    const dialog = await shown(page.getByRole('dialog', { name: 'Files' }));

    await page.locator('#ask-inside button').click();
    const popup = await shown(page.getByRole('alertdialog'));
    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(events(page)).toContainText('"no"');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
});

test('ask — on a phone the question stays on the screen, and its arrow at the button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    for (const id of ['#ask', '#edge']) {
        const button = page.locator(`${id} button`);

        await button.click();
        const popup = await shown(page.getByRole('alertdialog'));
        const [at, of] = [await box(button), await box(popup)];
        const arrow = of.x + (await popup.evaluate((el) => el.clientLeft + parseFloat(getComputedStyle(el, '::before').left)));

        expect(of.x).toBeGreaterThanOrEqual(0);
        expect(of.x + of.width).toBeLessThanOrEqual(375);
        expect(arrow).toBeGreaterThanOrEqual(at.x);
        expect(arrow).toBeLessThanOrEqual(at.x + at.width);
        await page.keyboard.press('Escape');
        await expect(popup).toBeHidden();
    }
});

test('ask — a component opens in a dialog, and its answer comes back', async ({ page }) => {
    await open(page);
    const button = page.locator('#dialog button');

    await button.focus();
    await page.keyboard.press('Enter');
    const dialog = await shown(page.getByRole('dialog', { name: 'Address' }));
    await dialog.getByLabel('Street').fill('Side Street');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    await expect(events(page)).toContainText('street Side Street');
    await expect(page.locator('agl-dynamicdialog')).toHaveCount(0);
    await expect(button).toBeFocused();
});

test('ask — an image opens over the page and closes beside it', async ({ page }) => {
    await open(page);
    const button = page.getByRole('button', { name: 'Zoom Image: Mountains' });

    await button.focus();
    await page.keyboard.press('Enter');
    const layer = await shown(page.getByRole('dialog', { name: 'Mountains' }));
    await expect(layer.getByRole('button', { name: 'Close' })).toBeFocused();
    const picture = layer.getByRole('img', { name: 'Mountains' });
    const { width } = await box(picture);
    await layer.getByRole('button', { name: 'Zoom In' }).click();
    await expect.poll(async () => Math.round(((await box(picture)).width / width) * 10)).toBe(11);
    await picture.click();
    await expect(layer).toBeVisible();
    await page.mouse.click(10, 500);
    await expect(layer).toBeHidden();
    await expect(button).toBeFocused();
});

test('ask — a dial opens with the keys, is run, and closes', async ({ page }) => {
    await open(page);
    const button = page.locator('#dial button[aria-haspopup]');

    await button.focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#dial').getByRole('menuitem', { name: 'Add' })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(events(page)).toContainText('"change"');
    await expect(button).toBeFocused();
    await expect(page.locator('#dial').getByRole('menuitem', { includeHidden: true }).first()).toBeHidden();
    // The actions of the circle lie all as far from its button.
    const middle = async (locator: Locator) => {
        const { x, y, width, height } = await box(locator);

        return { x: x + width / 2, y: y + height / 2 };
    };
    const center = await middle(page.locator('#circle button[aria-haspopup]'));
    for (const action of await page.locator('#circle [role=menuitem]').all()) {
        await expect.poll(async () => middle(action).then(({ x, y }) => Math.round(Math.hypot(x - center.x, y - center.y)))).toBe(80);
    }
});

test('ask — a dock is a menu that one Tab goes to, with a ring around the item in use', async ({ page }) => {
    await open(page);
    const menu = page.getByRole('menu', { name: 'Programs' });

    // The picture with a badge stands in line with the others.
    const middles = await menu.locator('.p-dock-item-icon').evaluateAll((icons) => icons.map((icon) => icon.getBoundingClientRect()).map(({ top, height }) => Math.round(top + height / 2)));

    expect(middles).toHaveLength(4);
    expect(new Set(middles).size).toBe(1);
    await menu.focus();
    await page.keyboard.press('ArrowRight');
    await expect(menu.getByRole('menuitem', { name: 'Mail' })).toHaveClass(/p-focus/);
    await page.keyboard.press('Enter');
    await expect(events(page)).toContainText('"mail"');
    await menu.getByRole('menuitem', { name: 'Photos' }).click();
    await expect(events(page)).toContainText('"photos"');
});

test('ask — steps lead to what is chosen, with their line through the middle of the numbers', async ({ page }) => {
    await open(page);
    const steps = page.getByRole('navigation', { name: 'Order', exact: true });

    await steps.getByRole('button', { name: 'Check' }).click();
    await expect(events(page)).toContainText('"step":2');
    await expect(steps.locator('[aria-current=step]')).toContainText('Check');
    await expect(page.getByRole('navigation', { name: 'Only to be read' }).getByRole('button')).toHaveCount(0);
    for (const step of await steps.locator('li').all()) {
        const { y, height } = await box(step.locator('.p-steps-item-number'));
        const line = await step.evaluate((el) => el.getBoundingClientRect().top + parseFloat(getComputedStyle(el, '::before').top) + 1);

        expect(Math.abs(line - y - height / 2)).toBeLessThanOrEqual(1);
    }
});

test('ask — people are chosen and folded with the keys', async ({ page }) => {
    await open(page);
    const chart = page.getByRole('tree', { name: 'People' });

    await chart.getByRole('treeitem', { name: 'Lan', exact: true }).focus();
    for (const key of ['ArrowDown', 'ArrowRight', 'Enter']) await page.keyboard.press(key);
    await expect(events(page)).toContainText('person An');
    await expect(chart.getByRole('treeitem', { name: 'An', exact: true })).toHaveAttribute('aria-selected', 'true');
    for (const key of ['ArrowUp', 'ArrowUp']) await page.keyboard.press(key);
    await expect(chart.getByText('Hoa', { exact: true })).toBeHidden();
    // The ring is around the person, not around everybody below.
    await expect(chart.getByRole('treeitem', { name: 'Minh' })).toBeFocused();
});

test('ask — records are turned over, and keep their place in the other layout', async ({ page }) => {
    await open(page);
    const records = page.locator('#records .record');

    await expect(records).toHaveText(['Apple', 'Bag', 'Chair']);
    await page.locator('#records').getByRole('button', { name: 'Next Page' }).click();
    await expect(records).toHaveText(['Desk', 'Egg', 'Flower']);
    await page.locator('#records').getByRole('button', { name: 'Grid' }).click();
    await expect(records).toHaveText(['Desk', 'Egg', 'Flower']);
    // Beside one another.
    await expect.poll(async () => (await box(records.nth(1))).y - (await box(records.nth(0))).y).toBe(0);
});

test('ask — a file is dragged to the folder, and nowhere else', async ({ page }) => {
    await open(page);
    await page.locator('#file').dragTo(page.locator('#bin'));
    await page.locator('#file').dragTo(page.locator('#folder'));
    await expect(events(page)).toContainText('"dropped"');
    await expect(events(page)).not.toContainText('wrong');
    await expect(page.locator('#folder')).not.toHaveClass(/p-draggable-enter/);
});
