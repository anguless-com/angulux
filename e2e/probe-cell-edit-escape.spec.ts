import { expect, test, type Page } from '@playwright/test';

/**
 * Escape in the editor of a cell cancels the edit: the row holds what it held when the editor
 * opened, the cell shows it, and focus is back on the cell.
 *
 * The editor closed and the row kept what had been typed, so a cancelled edit was a saved one.
 * Table had a loop for it that never found the row, in either way of binding a cell: to its row,
 * or to its value. TreeTable had none. The page is apps/verify/src/cell-edit.ts.
 *
 * And the other ways out of a cell of TreeTable: a click in a calendar or a list attached to the
 * body closed it after the first pick, and after a click elsewhere the editor stayed on the screen
 * unless the page listened to onEditComplete.
 */

const rows = (page: Page, table: string): Promise<Record<string, unknown>[]> => page.evaluate((id) => JSON.parse((window as unknown as { __aglRows: (id: string) => string }).__aglRows(id)), table);
const events = async (page: Page): Promise<string[]> => JSON.parse((await page.locator('#events').textContent()) ?? '[]');
const cellOf = (page: Page, table: string, id: string, col: string) => page.locator(`#${table} tr[data-id="${id}"] td[data-col="${col}"]`);

let errors: string[];

test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/cell-edit');
    await expect(cellOf(page, 'tree-by-value', 'c', 'price')).toBeVisible();
});

test.afterEach(() => expect(errors).toEqual([]));

/** Opens the editor from the keyboard and replaces the text in it, without leaving it. */
async function type(page: Page, table: string, id: string, col: string, text: string) {
    const cell = cellOf(page, table, id, col);
    await cell.focus();
    await page.keyboard.press('Enter');
    await expect(cell.locator('input')).toBeFocused();
    await page.keyboard.press('ControlOrMeta+A');
    text ? await page.keyboard.type(text) : await page.keyboard.press('Delete');
    return cell;
}

const TABLES = ['by-row', 'by-value', 'tree-by-row', 'tree-by-value'];

for (const table of TABLES) {
    const bound = table.endsWith('by-row') ? 'the row' : 'its value';
    const name = `${table.startsWith('tree') ? 'TreeTable' : 'Table'}, a cell bound to ${bound}`;

    test(`${name}: Escape puts back the text that was there`, async ({ page }) => {
        const before = await rows(page, table);
        const cell = await type(page, table, 'a', 'name', 'Typed');
        // Premise: the row takes the text as it is typed.
        expect((await rows(page, table))[0]['name']).toBe('Typed');

        await page.keyboard.press('Escape');
        await expect(cell.locator('input')).toHaveCount(0);
        await expect(cell).toHaveText('Lamp');
        await expect(cell).toBeFocused();
        expect(await rows(page, table)).toEqual(before);
        expect((await events(page)).map((e) => e.split(':')[0])).toEqual(['init name', 'cancel name']);
    });

    test(`${name}: Escape puts back a value the editor writes as focus leaves it, in that row alone`, async ({ page }) => {
        const before = await rows(page, table);
        // Row b has the price row a has, and row c the price typed into it.
        const cell = await type(page, table, 'a', 'price', '25');

        await page.keyboard.press('Escape');
        await expect(cell.locator('input')).toHaveCount(0);
        await expect(cell).toHaveText('10');
        await expect(cell).toBeFocused();
        expect(await rows(page, table)).toEqual(before);
    });

    test(`${name}: Escape leaves an editor whose text is not valid, and the old text is back`, async ({ page }) => {
        const before = await rows(page, table);
        const cell = await type(page, table, 'b', 'name', '');
        await expect(cell.locator('input')).toHaveClass(/ng-invalid/);

        await page.keyboard.press('Escape');
        await expect(cell.locator('input')).toHaveCount(0);
        await expect(cell).toHaveText('Chair');
        expect(await rows(page, table)).toEqual(before);
    });

    test(`${name}: the cell opens again after Escape, and Enter then keeps what is typed`, async ({ page }) => {
        await type(page, table, 'a', 'name', 'First');
        await page.keyboard.press('Escape');
        const cell = await type(page, table, 'a', 'name', 'Second');
        await page.keyboard.press('Enter');

        await expect(cell.locator('input')).toHaveCount(0);
        await expect(cell).toHaveText('Second');
        expect((await rows(page, table)).map((r) => r['name'])).toEqual(['Second', 'Chair', 'Desk']);
        expect((await events(page)).map((e) => e.split(':')[0])).toEqual(['init name', 'cancel name', 'init name', 'complete name']);
    });

    test(`${name}: Enter keeps a number and leaves the cell closed`, async ({ page }) => {
        const cell = await type(page, table, 'a', 'price', '31');
        await page.keyboard.press('Enter');
        await expect(cell.locator('input')).toHaveCount(0);
        await expect(cell).toHaveText('31');
        await page.waitForTimeout(200);
        await expect(page.locator(`#${table} td input`)).toHaveCount(0);
        expect((await rows(page, table)).map((r) => r['price'])).toEqual([31, 10, 25]);
    });

    test(`${name}: a click elsewhere keeps what is typed`, async ({ page }) => {
        const cell = await type(page, table, 'c', 'name', 'Shelf');
        await page.locator('h1').click();
        await expect(cell.locator('input')).toHaveCount(0);
        expect((await rows(page, table))[2]['name']).toBe('Shelf');
    });
}

test('the page is told of the cancel once the row has its old value back', async ({ page }) => {
    for (const table of ['by-row', 'tree-by-row']) {
        await type(page, table, 'a', 'name', 'Typed');
        await page.keyboard.press('Escape');
    }
    await expect.poll(() => events(page)).toEqual(['init name: row with "Lamp"', 'cancel name: row with "Lamp"', 'init name: row with "Lamp"', 'cancel name: row with "Lamp"']);
});

test('Escape puts back a value inside an object of the row', async ({ page }) => {
    const before = await rows(page, 'by-row');
    const cell = await type(page, 'by-row', 'a', 'country', 'Peru');
    await page.keyboard.press('Escape');
    await expect(cell).toHaveText('Japan');
    expect(await rows(page, 'by-row')).toEqual(before);
});

test('a value set from the page does not open the editor of its cell', async ({ page }) => {
    const cell = cellOf(page, 'by-value', 'c', 'price');
    await page.locator('#set-price').click();
    await expect.poll(async () => (await rows(page, 'by-value'))[2]['price']).toBe(99);
    await page.waitForTimeout(200);
    await expect(cell.locator('input')).toHaveCount(0);
    await expect(cell).toHaveText('99');
    expect(await events(page)).toEqual([]);
});

/** The cells marked as being edited: `id col`, one at most. */
const marked = (page: Page) => page.locator('td[data-p-cell-editing="true"]').evaluateAll((cells) => cells.map((td) => `${td.closest('tr')!.getAttribute('data-id')} ${td.getAttribute('data-col')}`));

for (const table of [...TABLES, 'tree-quiet']) {
    test(`${table}: the mark of the cell being edited goes to the next cell, and goes when the edit ends`, async ({ page }) => {
        await type(page, table, 'a', 'name', 'One');
        expect(await marked(page)).toEqual(['a name']);
        await cellOf(page, table, 'b', 'name').click();
        await expect(cellOf(page, table, 'b', 'name').locator('input')).toBeFocused();
        expect(await marked(page)).toEqual(['b name']);

        // Where nothing listens, nothing but the component asks for a refresh.
        await page.locator('h1').click();
        await expect(page.locator(`#${table} td input`)).toHaveCount(0);
        expect(await marked(page)).toEqual([]);
        expect((await rows(page, table)).map((r) => r['name'])).toEqual(['One', 'Chair', 'Desk']);
    });
}

for (const table of ['by-row', 'tree-by-row']) {
    test(`${table}: a cell stays open while several days, or several options, are picked in a panel on the body`, async ({ page }) => {
        for (const { col, open, options } of [
            { col: 'due', open: 'input', options: '.p-datepicker-panel .p-datepicker-day:not(.p-disabled)' },
            { col: 'tags', open: '.p-multiselect-dropdown', options: '.p-multiselect-overlay .p-multiselect-option' }
        ]) {
            const cell = cellOf(page, table, 'b', col);
            await cell.click();
            await cell.locator(open).first().click();
            await page.locator(options).nth(1).click();
            await page.locator(options).nth(2).click();
            await expect.poll(async () => ((await rows(page, table))[1][col] as unknown[] | null)?.length).toBe(2);
            expect(await marked(page)).toEqual([`b ${col}`]);

            // A click outside both closes the cell, once, and keeps the two.
            await page.locator('h1').click();
            await expect(cell.locator('input')).toHaveCount(0);
            expect((await rows(page, table))[1][col]).toHaveLength(2);
        }
        expect((await events(page)).map((e) => e.split(':')[0])).toEqual(['init due', 'complete due', 'init tags', 'complete tags']);
    });
}

/** An editor with a panel: the first Escape closes the panel and nothing else, the second cancels. */
const PANELS = [
    { table: 'by-row', col: 'category', open: '.p-select-dropdown', panel: '.p-select-overlay', pick: null },
    { table: 'by-row', col: 'tags', open: '.p-multiselect-dropdown', panel: '.p-multiselect-overlay', pick: '.p-multiselect-option >> nth=1' },
    { table: 'by-row', col: 'due', open: 'input', panel: '.p-datepicker-panel', pick: '.p-datepicker-day:not(.p-disabled) >> nth=9' },
    { table: 'tree-by-row', col: 'due', open: 'input', panel: '.p-datepicker-panel', pick: '.p-datepicker-day:not(.p-disabled) >> nth=9' },
    { table: 'tree-by-row', col: 'tags', open: '.p-multiselect-dropdown', panel: '.p-multiselect-overlay', pick: '.p-multiselect-option >> nth=1' },
    { table: 'by-row', col: 'colour', open: 'input', panel: '.p-colorpicker-panel', pick: '.p-colorpicker-color-background' }
];

for (const { table, col, open, panel, pick } of PANELS) {
    test(`${table}, ${col}: Escape closes the open panel first and keeps the edit, and the next one cancels it`, async ({ page }) => {
        const before = await rows(page, table);
        const cell = cellOf(page, table, 'a', col);
        await cell.click();
        await cell.locator(open).first().click();
        await expect(page.locator(panel)).toBeVisible();
        if (pick) {
            await page.locator(panel).locator(pick).click();
            await expect.poll(async () => JSON.stringify((await rows(page, table))[0][col])).not.toBe(JSON.stringify(before[0][col]));
        }
        const picked = await rows(page, table);
        // From the field, where focus is after a pick with the pointer or a move back with Shift+Tab.
        await cell.locator('input, [role="combobox"]').first().focus();

        await page.keyboard.press('Escape');
        await expect(page.locator(panel)).toHaveCount(0);
        await expect(cell.locator('input, [role="combobox"]').first()).toBeFocused();
        expect(await rows(page, table)).toEqual(picked);
        expect((await events(page)).map((e) => e.split(':')[0])).toEqual([`init ${col}`]);

        await page.keyboard.press('Escape');
        await expect(cell.locator('input, [role="combobox"]')).toHaveCount(0);
        await expect(cell).toBeFocused();
        expect(await rows(page, table)).toEqual(before);
    });
}
