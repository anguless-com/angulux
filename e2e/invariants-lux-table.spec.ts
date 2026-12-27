import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The parts of a data table stand in line in Lux.
 *
 * What a sweep of the Table and TreeTable demos measured, in 14px type:
 *
 * - A row with a button or a field in it was 68 or 69px tall beside rows of 50, a header with a filter
 *   button 61 beside 42, and every row of a TreeTable 57. A row of a TreeTable grew by 11px when one of
 *   its cells opened an editor.
 * - With that put right, two cases were left: the editor of a tree stood beside the toggler of the row, and
 *   still made it 13px taller, and a row with a control in every cell was 43px tall beside rows of 50.
 * - The height that put the second right reached the rows of a small tree, and of a small table inside
 *   another: 50px where the button and the padding make 46.
 * - In Lux Compact a row with a field was 44px tall and one with a round button 49, beside rows of 42.
 * - The icon of a sortable header stood 4px from its word and above the middle of it.
 * - The words of the first column of a TreeTable stood 2px above the words of the others, and 4px from
 *   the checkbox before them.
 * - The paginator of a table had round corners under the square ones of the table: a notch at each end of
 *   the line between them, on a dark page.
 * - The paginator had no line between it and what comes after it, and the summary of a Table stood on the
 *   page itself, with no padding: neither had the class that its rules are written for.
 *
 * Rows are compared with the rows of a table of words on the same page, never stated. The page is
 * apps/verify/src/lux-table.ts. It sets text of 14px on lines of 1.5, as an application that uses Lux
 * does: with the line of the font alone, a row of words can be shorter than a button.
 */

const height = (el: Locator): Promise<number> => el.evaluate((e) => e.getBoundingClientRect().height);
const heights = (rows: Locator): Promise<number[]> => rows.evaluateAll((all) => all.map((e) => e.getBoundingClientRect().height));

/** The box of the first words of a cell: `left`, `right` and the `middle` of its height. */
const words = (cell: Locator): Promise<{ left: number; right: number; middle: number }> =>
    cell.evaluate((el) => {
        const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (text.nextNode()) {
            const node = text.currentNode as Text;
            if (!node.data.trim()) continue;
            const range = document.createRange();
            range.setStart(node, node.data.search(/\S/));
            range.setEnd(node, node.data.trimEnd().length);
            const { left, right, top, bottom } = range.getBoundingClientRect();
            return { left, right, middle: (top + bottom) / 2 };
        }
        throw new Error('no words in the cell');
    });

const box = (el: Locator): Promise<{ left: number; right: number; middle: number }> =>
    el.evaluate((e) => {
        const { left, right, top, bottom } = e.getBoundingClientRect();
        return { left, right, middle: (top + bottom) / 2 };
    });

async function open(page: Page, preset = 'lux'): Promise<void> {
    await page.goto(`/lux-table?preset=${preset}`);
    await expect(page.locator('#empty')).toBeVisible();
}

for (const preset of ['lux', 'compact']) {
    for (const id of ['buttons', 'fields', 'controls', 'tree']) {
        test(`the rows of a table with ${id === 'tree' ? 'a tree' : id === 'controls' ? 'nothing but controls' : id} are as tall as rows of words, in ${preset}`, async ({ page }) => {
            await open(page, preset);
            const row = await height(page.locator('#words tbody tr').first());
            const rows = await heights(page.locator(`#${id} tbody > tr`));

            expect(rows).toHaveLength(3);
            for (const tall of rows) expect(Math.abs(tall - row)).toBeLessThanOrEqual(1);
        });
    }
}

test('a header with a filter button is as tall as a header of words, whether the application wraps it or not', async ({ page }) => {
    await open(page);

    expect(Math.abs((await height(page.locator('#filter thead tr'))) - (await height(page.locator('#words thead tr'))))).toBeLessThanOrEqual(1);
    for (const cell of [1, 2]) {
        const header = page.locator('#filter thead th').nth(cell);
        expect(Math.abs((await box(header.locator('button svg'))).middle - (await words(header)).middle)).toBeLessThanOrEqual(0.75);
    }
    // A target a pointer can hit (WCAG 2.5.8 asks for 24px).
    expect(await height(page.locator('#filter thead button').first())).toBeGreaterThanOrEqual(24);
});

test('a row keeps its height when a cell of it opens its editor', async ({ page }) => {
    await open(page);

    for (const id of ['edit', 'tree', 'tree-edit']) {
        const row = page.locator(`#${id} tbody > tr`).first();
        const before = await height(row);
        await row.locator('.p-editable-column').click();
        await expect(row.locator('input:not([type="checkbox"])')).toBeFocused();
        expect(Math.abs((await height(row)) - before), id).toBeLessThanOrEqual(1);
        await page.keyboard.press('Escape');
    }
});

test('the icon of a sortable header is a step away from its words and level with them', async ({ page }) => {
    await open(page);

    for (const header of await page.locator('#sort thead th, #tree thead th:last-child').all()) {
        const icon = await box(header.locator('svg'));
        const label = await words(header);
        expect(icon.left - label.right).toBeGreaterThanOrEqual(6);
        expect(Math.abs(icon.middle - label.middle)).toBeLessThanOrEqual(1);
    }
});

test('the first column of a tree is level with the others, and its checkbox a step away from the words', async ({ page }) => {
    await open(page);
    const cells = page.locator('#tree tbody > tr').first().locator('td');
    const name = await words(cells.first());

    expect(Math.abs(name.middle - (await words(cells.last())).middle)).toBeLessThanOrEqual(0.5);
    expect(name.left - (await box(cells.first().locator('.p-checkbox'))).right).toBeGreaterThanOrEqual(6);
});

test('a cell that stacks content, or spans the columns, keeps the padding of a cell', async ({ page }) => {
    await open(page);
    const padding = (cell: Locator) => cell.evaluate((el) => getComputedStyle(el).paddingTop);
    const plain = await padding(page.locator('#words tbody td').first());

    expect(await padding(page.locator('#stacked td').first())).toBe(plain);
    expect(await padding(page.locator('#stacked td').nth(1))).toBe(plain);
    expect(await padding(page.locator('#stacked td').last())).not.toBe(plain);
    await page.locator('#buttons tbody button').first().click();
    expect(await padding(page.locator('#buttons .details'))).toBe(plain);
});

for (const [name, rows] of [
    ['a small table', '#small tbody > tr'],
    ['a small tree', '#tree-small tbody > tr'],
    ['a small table inside another', '#nested .p-datatable-sm tbody > tr']
]) {
    test(`a row of ${name} is as tall as its button makes it, not as a row of the default size`, async ({ page }) => {
        await open(page);
        const all = page.locator(rows);
        await expect(all.first()).toBeVisible();
        const tall = await heights(all);
        const free = await all.evaluateAll((list) => list.map((row) => ((row as HTMLElement).style.height = 'auto') && row.getBoundingClientRect().height));

        expect(tall).toEqual(free);
        expect(Math.max(...tall)).toBeLessThan(await height(page.locator('#words tbody tr').first()));
    });
}

test('a small table keeps the padding of a small table', async ({ page }) => {
    await open(page);
    const [words, button] = await page.locator('#small tbody td').evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).paddingTop));

    expect(button).toBe(words);
});

test('the paginator of a table has the square corners of the table', async ({ page }) => {
    await open(page);
    const corners = await page.locator('#paged .p-paginator').evaluateAll((all) => all.map((el) => getComputedStyle(el).borderRadius));

    expect(corners).toEqual(['0px', '0px']);
});

/** The width of the four borders of an element, as CSS writes them, and their colour below. */
const line = (el: Locator): Promise<{ width: string; colour: string }> =>
    el.evaluate((e) => {
        const { borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth, borderBottomColor } = getComputedStyle(e);
        return { width: [borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth].join(' '), colour: borderBottomColor };
    });

for (const id of ['paged', 'tree-paged']) {
    test(`a line closes each paginator of a ${id === 'paged' ? 'table' : 'tree table'}, as it closes a row`, async ({ page }) => {
        await open(page);
        const row = await line(page.locator(`#${id} tbody td`).first());
        const paginators = page.locator(`#${id} .p-paginator`);

        await expect(paginators).toHaveCount(2);
        expect(await line(paginators.first())).toEqual({ width: '0px 0px 1px 0px', colour: row.colour });
        expect(await line(paginators.last())).toEqual({ width: '0px 0px 1px 0px', colour: row.colour });
    });

    test(`the summary of a ${id === 'paged' ? 'table' : 'tree table'} looks like its caption`, async ({ page }) => {
        await open(page);
        const look = (text: string) =>
            page
                .locator(`#${id}`)
                .getByText(text, { exact: true })
                .evaluate((el) => {
                    const { padding, backgroundColor, borderBottom } = getComputedStyle(el);
                    return { padding, backgroundColor, borderBottom };
                });

        expect(await look(id === 'paged' ? '3 orders' : '2 folders')).toEqual(await look(id === 'paged' ? 'Orders of this week' : 'Folders'));
    });
}

test('a table with grid lines is closed on every side, down to its summary', async ({ page }) => {
    await open(page);

    expect((await line(page.locator('#grid tbody > tr').last().locator('td').first())).width).toBe('0px 0px 1px 1px');
    expect((await line(page.locator('#grid .p-paginator'))).width).toBe('0px 1px 1px 1px');
    expect((await line(page.locator('#grid').getByText('Total: 250', { exact: true }))).width).toBe('0px 1px 1px 1px');
});
