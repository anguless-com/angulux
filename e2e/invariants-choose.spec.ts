import { expect, Locator, Page, test } from '@playwright/test';

/**
 * The fields to choose in, the tree and the gallery on apps/verify/src/lux-choose.ts, used the way a person uses them.
 */
async function open(page: Page, query = ''): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lux-choose?preset=lux${query}`);
    await expect(page.locator('#model')).toContainText('files');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const model = async (page: Page): Promise<Record<string, unknown>> => JSON.parse((await page.locator('#model').textContent()) ?? '{}');
const field = (page: Page, label: string): Locator => page.getByRole('combobox', { name: label, exact: true });
const option = (page: Page, name: string): Locator => page.getByRole('option', { name, exact: true });
/** A node in a panel, or in the tree of many: the tree of files has some of the same names. */
const node = (page: Page, name: string): Locator => page.locator('[role=tree]:not(#files *)').getByRole('treeitem', { name, exact: true });

/** The option that has the ring, and is named to a screen reader. */
const marked = (page: Page): Promise<string | null | undefined> => page.evaluate(() => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label'));

/** Waits till a panel stands still, and says where. */
async function still(locator: Locator) {
    await locator.evaluate(async (element) => {
        const panel = element.closest('.p-overlay-content') ?? element;

        await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null)));
        await Promise.all(panel.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => null)));
    });

    return box(locator);
}

test('auto complete — suggestions under the field, chosen with the mouse and with the keyboard', async ({ page }) => {
    const errors = await open(page);
    const city = field(page, 'City').first();

    await city.click();
    await page.keyboard.type('h');
    await expect(option(page, 'Hue')).toBeVisible();
    const [at, list] = [await box(city), await still(page.getByRole('listbox'))];
    expect(list.y).toBeGreaterThanOrEqual(at.y + at.height - 1);
    expect(Math.abs(list.width - at.width)).toBeLessThanOrEqual(12);
    await option(page, 'Hanoi').click();
    await expect(city).toHaveValue('Hanoi');
    await expect(city).toBeFocused();
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await city.fill('l');
    await expect(option(page, 'Lagos')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Lima');
    await page.keyboard.press('Enter');
    await expect(city).toHaveValue('Lima');
    await expect.poll(async () => (await model(page)).city).toEqual({ name: 'Lima', code: 'LIM' });
    await page.getByRole('button', { name: 'Clear' }).first().click();
    await expect(city).toHaveValue('');
    await expect.poll(async () => (await model(page)).city).toBeNull();
    expect(errors).toEqual([]);
});

test('auto complete — a field of a list takes nothing else, and finds the name of a value', async ({ page }) => {
    await open(page);
    const strict = field(page, 'One of the list');

    await expect(strict).toHaveValue('PAR');
    await strict.locator('..').getByRole('button').click();
    await expect(option(page, 'Berlin')).toBeVisible();
    // The suggestions are the first the page has seen: now the value has a name, and is what is marked.
    await expect(strict).toHaveValue('Paris');
    await expect(option(page, 'Paris')).toHaveAttribute('aria-selected', 'true');
    await expect(option(page, 'Paris')).toBeInViewport();
    await page.keyboard.press('Escape');
    await strict.fill('nowhere');
    await expect(page.getByText('No results found').last()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(strict).toHaveValue('');
    await expect.poll(async () => (await model(page)).strict).toBeNull();
});

test('auto complete — several values wrap inside the field, and go with the keyboard', async ({ page }) => {
    await open(page);
    const several = field(page, 'Several cities');
    const whole = page.locator('agl-autocomplete', { has: page.locator('#several') });

    await several.click();
    for (const name of ['Da Nang', 'Chicago', 'Prague']) {
        await page.keyboard.type(name.slice(0, 3));
        await option(page, name).click();
    }
    await expect.poll(async () => (await model(page)).several).toEqual(['HAN', 'HO ', 'DA ', 'CHI', 'PRA']);
    const [outer, inner] = [await box(whole), await box(several)];
    expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height + 1);
    for (const chip of await whole.locator('agl-chip').all()) {
        const at = await box(chip);

        expect(at.x).toBeGreaterThanOrEqual(outer.x - 1);
        expect(at.x + at.width).toBeLessThanOrEqual(outer.x + outer.width + 1);
    }
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('button', { name: 'Remove Prague' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Delete');
    await expect(page.getByRole('button', { name: 'Remove Prague' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(several).toBeFocused();
    await page.keyboard.press('Backspace');
    await expect.poll(async () => (await model(page)).several).toEqual(['HAN', 'HO ', 'DA ']);
});

test('auto complete — words are values without suggestions', async ({ page }) => {
    await open(page);
    const words = page.getByRole('textbox', { name: 'Words' });

    await words.click();
    await page.keyboard.type('green,');
    await page.keyboard.type('blue');
    await page.keyboard.press('Enter');
    await page.keyboard.type('red');
    await page.keyboard.press('Tab');
    await expect.poll(async () => (await model(page)).words).toEqual(['red', 'green', 'blue']);
});

test('cascade select — each list beside the one before it, whole on the screen', async ({ page }) => {
    const errors = await open(page);
    const place = field(page, 'Place').first();

    await place.locator('xpath=ancestor::agl-cascadeselect').click();
    await node(page, 'Vietnam').hover();
    await node(page, 'North').hover();
    await expect(node(page, 'Hanoi')).toBeVisible();
    const [first, second] = [await box(node(page, 'Vietnam')), await still(node(page, 'North'))];
    expect(second.x >= first.x + first.width - 4 || second.x + second.width <= first.x + 4).toBe(true);
    await node(page, 'Hanoi').click();
    await expect(page.locator('.p-cascadeselect-overlay')).toHaveCount(0);
    await expect.poll(async () => (await model(page)).place).toBe('HAN');
    // Again, without the mouse.
    await place.focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Hanoi');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await model(page)).place).toBe('HPH');
    await page.locator('agl-cascadeselect').first().getByRole('button', { name: 'Clear' }).click();
    await expect.poll(async () => (await model(page)).place).toBeNull();
    expect(errors).toEqual([]);
});

test('tree select — the panel is used with the keyboard, and Tab goes on from the field', async ({ page }) => {
    const errors = await open(page);
    const folder = field(page, 'Folder').first();

    await folder.focus();
    await page.keyboard.press('ArrowDown');
    await expect(node(page, 'Work')).toBeVisible();
    await page.keyboard.type('spr');
    await expect(node(page, 'Spring')).toBeVisible();
    await expect(node(page, 'Music')).toHaveCount(0);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(node(page, 'Spring')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.p-treeselect-overlay')).toHaveCount(0);
    await expect(folder).toBeFocused();
    await expect(folder).toHaveValue('Spring');
    await expect.poll(async () => (await model(page)).folder).toBe('spring');
    await page.keyboard.press('ArrowDown');
    // The way to what is chosen is open.
    await expect(node(page, 'Spring')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(folder).toBeFocused();
    expect(errors).toEqual([]);
});

test('tree select — several folders, with their children', async ({ page }) => {
    await open(page);
    const folders = page.locator('agl-treeselect', { has: page.locator('#folders') });
    const height = (await box(folders)).height;

    await folders.click();
    const panel = page.getByRole('tree', { name: 'Several folders' });
    const inside = (name: string): Locator => panel.getByRole('treeitem', { name, exact: true });

    await inside('Work').getByRole('button').click();
    // The box is for the eye: the node is what is ticked.
    await inside('Work').click();
    await expect(inside('Notes')).toHaveAttribute('aria-checked', 'true');
    await expect.poll(async () => (await model(page)).chosen).toEqual(expect.arrayContaining(['s-work', 's-plans', 's-spring', 's-autumn', 's-notes']));
    await inside('Notes').click();
    await expect(inside('Work')).toHaveAttribute('aria-checked', 'mixed');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tree', { name: 'Several folders' })).toHaveCount(0);
    const [outer, chips] = [await box(folders), await folders.locator('agl-chip').all()];
    expect(chips.length).toBeGreaterThan(1);
    expect(outer.height).toBeGreaterThanOrEqual(height - 1);
    for (const chip of chips) {
        const at = await box(chip);

        expect(at.y + at.height).toBeLessThanOrEqual(outer.y + outer.height);
        expect(at.x + at.width).toBeLessThanOrEqual(outer.x + outer.width);
    }
});

test('input mask — the caret goes over what stands in the mask, and an unfinished text goes', async ({ page }) => {
    await open(page);
    const phone = page.getByRole('textbox', { name: 'Phone', exact: true }).first();

    await phone.click();
    await page.keyboard.type('0912x345678');
    await expect(phone).toHaveValue('(091) 234-5678');
    await expect.poll(async () => (await model(page)).phone).toBe('(091) 234-5678');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('9');
    await expect(phone).toHaveValue('(091) 234-5679');

    const date = page.getByRole('textbox', { name: 'Date, in a field of your own' });

    await date.click();
    await expect(date).toHaveValue('dd/mm/yyyy');
    await page.keyboard.type('3112');
    await expect(date).toHaveValue('31/12/yyyy');
    await page.keyboard.press('Tab');
    await expect(date).toHaveValue('');
    await date.click();
    await page.keyboard.insertText('01022027');
    await expect(date).toHaveValue('01/02/2027');
    await expect.poll(async () => (await model(page)).date).toBe('01/02/2027');
});

test('float labels — a label goes out of the way of what is typed, and stands in an empty field', async ({ page }) => {
    await open(page);
    const floats = page.locator('#floats');
    const label = (id: string): Locator => floats.locator(`label[for="${id}"]`);
    /** Whether the label is on the upper border of its field. */
    const above = async (id: string): Promise<boolean> => {
        const [text, whole] = [await box(label(id)), await box(floats.locator('agl-floatlabel', { has: page.locator(`#${id}`) }))];

        return text.y + text.height / 2 < whole.y + whole.height / 3;
    };

    for (const id of ['float-city', 'float-place', 'float-folder', 'float-phone']) expect(await above(id), id).toBe(false);
    for (const id of ['float-city', 'float-place', 'float-folder', 'float-phone']) {
        await page.locator(`#${id}`).focus();
        await expect.poll(() => above(id), id).toBe(true);
    }
    await page.locator('#float-city').fill('zzz');
    await page.keyboard.press('Tab');
    await expect.poll(() => above('float-city')).toBe(true);
});

test('fields in a dialog — Escape closes the panel first', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Move', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Move' });

    await expect(dialog).toBeVisible();
    await field(page, 'Near').fill('b');
    await expect(option(page, 'Berlin')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await field(page, 'To').focus();
    await page.keyboard.press('ArrowDown');
    await expect(node(page, 'Work')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(node(page, 'Work')).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
});

test('tree — opened, ticked and searched, and a node is dropped on another', async ({ page }) => {
    const errors = await open(page);
    const files = page.locator('#files');
    const row = (name: string): Locator => files.getByRole('treeitem', { name, exact: true });

    await row('Work').getByRole('button').click();
    await row('Notes').click();
    await expect(files.getByRole('treeitem', { name: 'Work', exact: true })).toHaveAttribute('aria-checked', 'mixed');
    await expect.poll(async () => (await model(page)).ticked).toEqual(['f-notes']);
    await files.getByRole('searchbox').fill('letters');
    await expect(row('Letters')).toBeVisible();
    await expect(row('Work')).toHaveCount(0);
    await files.getByRole('searchbox').fill('');
    await expect(row('Work')).toBeVisible();
    await row('Music').dragTo(row('Home'));
    await expect.poll(async () => (await model(page)).files).toEqual(['f-work:f-plans,f-notes', 'f-home:f-bills,f-letters,f-music', 'f-old:f-taxes']);
    expect(errors).toEqual([]);
});

test('tree — a menu about a node, from the keyboard too', async ({ page }) => {
    await open(page);
    const home = page.locator('#files').getByRole('treeitem', { name: 'Home', exact: true });
    const menu = page.getByRole('menu', { name: 'File' });

    await home.click({ button: 'right' });
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await home.focus();
    // What the browser sends for the menu key, which not every system has.
    await home.dispatchEvent('contextmenu', { button: 0, bubbles: true, cancelable: true });
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(home).toBeFocused();
});

test('tree — a thousand nodes with the keyboard', async ({ page }) => {
    await open(page);
    const many = page.locator('#many');

    await many.getByRole('treeitem').first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(node(page, 'Record 1')).toBeFocused();
    expect(await many.getByRole('treeitem').count()).toBeLessThan(60);
    await page.keyboard.press('End');
    await expect(node(page, 'Record 999')).toBeFocused();
    await expect(node(page, 'Record 999')).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await model(page)).one).toBe('n999');
});

test('gallery — pictures with the mouse, the keyboard and by themselves in full screen', async ({ page }) => {
    const errors = await open(page);
    const holiday = page.getByRole('region', { name: 'Holiday' });
    const shown = (scope: Locator): Locator => scope.locator('.picture');

    await expect(shown(holiday)).toHaveAttribute('alt', 'Dunes');
    await holiday.getByRole('button', { name: 'Previous' }).first().click();
    await expect(shown(holiday)).toHaveAttribute('alt', 'Harbour');
    await expect.poll(async () => (await model(page)).at).toBe(4);

    const [frame, picture] = [await box(holiday), await box(shown(holiday))];
    expect(picture.x).toBeGreaterThanOrEqual(frame.x);
    expect(picture.x + picture.width).toBeLessThanOrEqual(frame.x + frame.width + 1);

    const opener = page.getByRole('button', { name: 'Show all' });

    await opener.focus();
    await page.keyboard.press('Enter');
    const full = page.getByRole('dialog', { name: 'All pictures' });
    await expect(shown(full)).toBeVisible();
    await still(shown(full));
    expect(await full.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    const at = await box(full);
    expect([at.x, at.y]).toEqual([0, 0]);
    await page.keyboard.press('Escape');
    await expect(full).toHaveCount(0);
    await expect(opener).toBeFocused();
    expect(errors).toEqual([]);
});

test('at the bottom of the screen — a panel over its field stays off it as it grows', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 520 });
    await open(page);
    const folder = field(page, 'Folder').first();
    const whole = page.locator('agl-treeselect', { has: page.locator('#folder') });
    const over = async (panel: Locator, name: string) => {
        const at = await still(panel);
        const below = await box(whole);

        expect(at.y, name).toBeGreaterThanOrEqual(0);
        expect(at.y + at.height, name).toBeLessThanOrEqual(below.y + 1);
    };

    // Room above the field, whatever stands there on the page.
    await page.evaluate(() => (document.body.style.paddingTop = '600px'));
    await whole.evaluate((element) => scrollTo(0, scrollY + element.getBoundingClientRect().bottom - innerHeight + 12));
    await folder.focus();
    await page.keyboard.press('ArrowDown');
    const panel = page.locator('.p-treeselect-overlay');

    await expect(panel).toBeVisible();
    await over(panel, 'as it opens');
    await node(page, 'Work').getByRole('button').click();
    await expect(node(page, 'Notes')).toBeVisible();
    await expect(async () => over(panel, 'with a node open')).toPass({ timeout: 2000 });
    await panel.getByRole('searchbox').fill('mus');
    await expect(node(page, 'Work')).toHaveCount(0);
    await expect(async () => {
        await over(panel, 'with fewer nodes');
        const [at, below] = [await box(panel), await box(whole)];
        expect(below.y - at.y - at.height, 'beside the field').toBeLessThanOrEqual(12);
    }).toPass({ timeout: 2000 });
});

test('on a phone — nothing is wider than the screen, and the panels are whole on it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 720 });
    await open(page);
    const inside = async (locator: Locator, name: string) => {
        const at = await still(locator);

        expect(at.x, name).toBeGreaterThanOrEqual(0);
        expect(at.x + at.width, name).toBeLessThanOrEqual(375);
    };

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await field(page, 'City').first().fill('h');
    await inside(page.getByRole('listbox'), 'suggestions');
    await page.keyboard.press('Escape');
    await field(page, 'Place').first().locator('xpath=ancestor::agl-cascadeselect').click();
    await node(page, 'Vietnam').click();
    await node(page, 'North').click();
    await inside(node(page, 'Hanoi'), 'cities');
    await node(page, 'Hanoi').click();
    await expect.poll(async () => (await model(page)).place).toBe('HAN');
    await field(page, 'Folder').first().locator('xpath=ancestor::agl-treeselect').click();
    await inside(page.locator('.p-treeselect-overlay'), 'folders');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Show all' }).click();
    await inside(page.getByRole('dialog', { name: 'All pictures' }).locator('.p-galleria'), 'gallery');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('from right to left — the button, the lists and the arrows are turned round', async ({ page }) => {
    await open(page, '&dir=rtl');
    const strict = field(page, 'One of the list');
    const [button, input] = [await box(strict.locator('..').getByRole('button')), await box(strict)];

    expect(button.x + button.width).toBeLessThanOrEqual(input.x + 1);
    await field(page, 'Place').first().focus();
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Vietnam');
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => marked(page)).toBe('North');
    const [first, second] = [await box(node(page, 'Vietnam')), await still(node(page, 'North'))];
    expect(second.x + second.width).toBeLessThanOrEqual(first.x + 4);
    await page.keyboard.press('Escape');
    await field(page, 'Several cities').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('button', { name: 'Remove Ho Chi Minh City' })).toBeFocused();
});

test('tree — a node is 4px shorter in Lux Compact, as an option of a list is', async ({ page }) => {
    const heights: number[] = [];

    for (const preset of ['lux', 'compact']) {
        await page.goto(`/lux-choose?preset=${preset}`);
        heights.push((await box(page.locator('#files [role=treeitem]').first())).height);
    }
    expect(heights[0] - heights[1]).toBeCloseTo(4, 1);
});
