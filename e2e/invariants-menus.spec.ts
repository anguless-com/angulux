import { expect, Locator, Page, test } from '@playwright/test';

/**
 * The menus and the carousel on apps/verify/src/lux-menus.ts, used the way a person uses them.
 */
async function open(page: Page, query = ''): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lux-menus?preset=lux${query}`);
    await expect(page.locator('#model')).toContainText('events');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const events = (page: Page): Locator => page.locator('#model');
const item = (scope: Page | Locator, name: string): Locator => scope.getByRole('menuitem', { name, exact: true }).locator('> div');
const menu = (page: Page, name: string): Locator => page.getByRole('menu', { name, exact: true });

/** The item that has the ring, and is named to a screen reader. */
const marked = (page: Page): Promise<string | null | undefined> => page.evaluate(() => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label'));

test('menus — a bar opens its menus under the items and beside them, whole on the screen', async ({ page }) => {
    const errors = await open(page);
    const bar = page.locator('#bar');

    await item(bar, 'Products').click();
    const [at, below] = [await box(item(bar, 'Products')), await box(menu(page, 'Products'))];
    expect(Math.abs(below.x - at.x)).toBeLessThanOrEqual(1);
    expect(below.y).toBeGreaterThanOrEqual(at.y + at.height - 1);
    await item(bar, 'Export').hover();
    const [from, beside] = [await box(menu(page, 'Products')), await box(menu(page, 'Export'))];
    expect(beside.x).toBeGreaterThanOrEqual(from.x + from.width - 6);
    await item(bar, 'People').hover();
    await expect(menu(page, 'Products')).toHaveCount(0);
    await item(bar, 'Customers').click();
    await expect(events(page)).toContainText('"Customers"');
    await expect(menu(page, 'People')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('menus — a bar with the keyboard, and Tab goes on past it', async ({ page }) => {
    await open(page);
    await page.locator('#bar').getByLabel('Search').focus();
    await page.keyboard.press('Shift+Tab');
    await expect.poll(() => marked(page)).toBe('Home');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('New 3');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => marked(page)).toBe('Spreadsheet');
    await page.keyboard.press('Enter');
    await expect(events(page)).toContainText('["Spreadsheet"]');
    await page.keyboard.press('ArrowDown');
    await expect(menu(page, 'Products')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(menu(page, 'Products')).toHaveCount(0);
    await expect(page.locator('#bar').getByLabel('Search')).toBeFocused();
});

test('menus — right to left everything opens the other way', async ({ page }) => {
    await open(page, '&dir=rtl');
    const bar = page.locator('#bar');

    await item(bar, 'Products').click();
    const [at, below] = [await box(item(bar, 'Products')), await box(menu(page, 'Products'))];
    expect(Math.abs(below.x + below.width - at.x - at.width)).toBeLessThanOrEqual(1);
    await item(bar, 'Export').hover();
    expect((await box(menu(page, 'Export'))).x).toBeLessThan((await box(menu(page, 'Products'))).x);
    await page.locator('#products').getByRole('button', { name: 'Next Page' }).click();
    await expect(page.locator('#products').getByRole('group', { name: '4', exact: true })).toBeInViewport();
    await expect.poll(async () => Math.round((await box(page.locator('#products .card', { hasText: 'Dates' }))).x)).toBeGreaterThan(400);
});

test('menus — on a phone a bar is behind a button, with its menus under their items', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page);
    const bar = page.locator('#bar');
    const button = bar.getByRole('button', { name: 'Navigation' });

    await expect(menu(page, 'Main')).toBeHidden();
    await button.click();
    await item(bar, 'Products').click();
    await item(bar, 'Export').click();
    const [list, inner] = [await box(menu(page, 'Main')), await box(menu(page, 'Export'))];
    expect(inner.x).toBeGreaterThanOrEqual(list.x);
    expect(inner.x + inner.width).toBeLessThanOrEqual(list.x + list.width + 1);
    expect(list.x + list.width).toBeLessThanOrEqual(375);
    await item(bar, 'Spreadsheet').click();
    await expect(events(page)).toContainText('"Spreadsheet"');
    await expect(menu(page, 'Main')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('menus — a menu of columns goes down, across and on', async ({ page }) => {
    await open(page);
    const mega = page.locator('#mega');

    await item(mega, 'Garden').click();
    const [first, second] = [await box(mega.getByRole('group', { name: 'Tools' })), await box(mega.getByRole('group', { name: 'Seeds' }))];
    expect(second.x).toBeGreaterThanOrEqual(first.x + first.width - 1);
    expect(second.y).toBe(first.y);
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Rake');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => marked(page)).toBe('Peas');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => marked(page)).toBe('Wok');
    await item(mega, 'Grill').click();
    await expect(events(page)).toContainText('["Grill"]');
    await expect(menu(page, 'Kitchen')).toHaveCount(0);
});

test('menus — panels open and close, with every item in reach of the arrows', async ({ page }) => {
    await open(page);
    const panels = page.locator('#panels');
    const mail = panels.getByRole('button', { name: 'Mail' });

    await mail.focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Inbox 12');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => marked(page)).toBe('Work');
    await page.keyboard.press('Enter');
    await expect(events(page)).toContainText('["Work"]');
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowDown');
    await expect(panels.getByRole('button', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(panels.getByRole('treeitem', { name: 'Profile' })).toBeVisible();
    await expect(panels.getByRole('treeitem', { name: 'Inbox 12' })).toBeHidden();
    await expect(mail).toHaveAttribute('aria-expanded', 'false');
    await expect(panels.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '#overview');
});

test('menus — a right click opens a menu at the pointer, near an edge too', async ({ page }) => {
    await open(page);
    const area = page.locator('#area');
    const layer = menu(page, 'Picture').locator('..');
    const { x, y, width } = await box(area);

    await area.click({ button: 'right', position: { x: 20, y: 20 } });
    await expect(layer).not.toHaveAttribute('data-phase', /./);
    // The border of the area is one of them.
    const at = await box(layer);
    expect([Math.round(at.x - x - 20), Math.round(at.y - y - 20)]).toEqual([2, 2]);
    await item(page, 'Share').hover();
    await item(page, 'By mail').click();
    await expect(events(page)).toContainText('["By mail"]');
    await expect(layer).toHaveCount(0);

    await page.setViewportSize({ width: Math.round(x + width + 30), height: Math.round(y + 90) });
    await area.click({ button: 'right', position: { x: width - 10, y: 60 } });
    await expect(layer).not.toHaveAttribute('data-phase', /./);
    const edge = await box(layer);
    expect(edge.x + edge.width).toBeLessThanOrEqual(x + width + 30);
    expect(edge.y + edge.height).toBeLessThanOrEqual(y + 90);
});

test('menus — the menu of a table is about the row under the pointer', async ({ page }) => {
    await open(page);
    await page.getByRole('cell', { name: 'A-2' }).click({ button: 'right' });
    await item(page, 'Open').click();
    await expect(events(page)).toContainText('["open A-2"]');
    await page.getByRole('cell', { name: 'A-3' }).click({ button: 'right' });
    await page.getByRole('cell', { name: 'A-1' }).click({ button: 'right' });
    await item(page, 'Delete').click();
    await expect(events(page)).toContainText('"delete A-1"');
});

test('menus — in a dialog Escape closes the menu and leaves the dialog', async ({ page }) => {
    await open(page);
    await page.locator('#nested button').click();
    const dialog = page.getByRole('dialog', { name: 'Files' });

    await expect(dialog).not.toHaveAttribute('data-phase', /./);
    await page.locator('#file').click({ button: 'right' });
    await expect(menu(page, 'File')).toBeFocused();
    expect(await item(page, 'Copy').evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();

        return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    })).toBe(true);
    await page.keyboard.press('Escape');
    await expect(menu(page, 'File')).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
});

/** Playwright knows nothing of `inert`. */
const links = (scope: Locator): Locator => scope.locator('[role=group]:not([inert]) a');

test('menus — a carousel goes by pages, and links that are not shown cannot be reached', async ({ page }) => {
    await open(page);
    const products = page.locator('#products');
    const next = products.getByRole('button', { name: 'Next Page' });
    const card = (name: string) => products.locator('.card', { hasText: name });
    const { x, width } = await box(products.locator('[aria-live]'));

    await expect(links(products)).toHaveText(['Apple', 'Bread', 'Cheese']);
    await next.click();
    await expect(links(products)).toHaveText(['Dates', 'Eggs', 'Flour']);
    await expect.poll(async () => Math.round((await box(card('Dates'))).x - x)).toBe(4);
    await next.click();
    await expect.poll(async () => Math.round(x + width - (await box(card('Honey'))).x - (await box(card('Honey'))).width)).toBe(4);
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(products.locator('[aria-current]')).toHaveAccessibleName('3');
    await expect(events(page)).toContainText('["page 1","page 2"]');
});

test('menus — a carousel that goes round, and one that goes down', async ({ page }) => {
    await open(page);
    const round = page.locator('#round');
    const place = async (scope: Locator, name: string) => {
        const [view, card] = [await box(scope.locator('[aria-live]')), await box(scope.getByRole('group').filter({ hasText: name }))];

        return [Math.round(card.x - view.x), Math.round(card.y - view.y)];
    };

    await round.getByRole('button', { name: 'Previous Page' }).click();
    await expect.poll(() => place(round, 'Honey')).toEqual([0, 0]);
    await round.getByRole('button', { name: 'Next Page' }).click();
    await expect.poll(() => place(round, 'Apple')).toEqual([0, 0]);
    const down = page.locator('#down');
    await down.getByRole('button', { name: 'Next Page' }).click();
    await expect.poll(() => place(down, 'Bread')).toEqual([0, 0]);
    expect(Math.round((await box(down.locator('[aria-live]'))).height)).toBe(240);
});

test('menus — a carousel shows fewer items on a phone and stays inside the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await open(page);
    const products = page.locator('#products');

    await expect(links(products)).toHaveText(['Apple']);
    await page.setViewportSize({ width: 700, height: 700 });
    await expect(links(products)).toHaveText(['Apple', 'Bread']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(700);
});
