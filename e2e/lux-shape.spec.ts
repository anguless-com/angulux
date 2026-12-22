import { expect, test, type Page } from '@playwright/test';

/**
 * The shape of Lux and of Lux Compact, measured: how tall a control is, how round its corners are,
 * how wide the focus ring is.
 *
 * WHY: Lux first differed from the preset it was derived from only in the colours that carry text
 * (e2e/contrast.spec.ts). It now has a shape of its own, and Lux Compact is that shape with less
 * padding. Both are described in numbers in the README of
 * packages/angulux-themes and on the Theming guide. This file is what those numbers are read from,
 * so a token changed without the prose changing turns the browser gate red.
 *
 * Up to angulux 22 the first test was a premise measured on the upstream preset, on the same page:
 * 6px fields and buttons, 4px checkboxes 20px square, a 1px focus ring, a card with two offset
 * shadows, 16px text in a control, 12px of padding above and below a table cell, a header cell in
 * the colour of the data at weight 600, 40px round page buttons and a 40px switch. angulux 23 no
 * longer installs that preset, so what Lux keeps from it, the padding of a field and a button, is
 * stated in pixels, and so is what Lux changes.
 *
 * HEIGHTS ARE COMPARED, NEVER STATED. The first version of this file required a field to be 36px
 * tall and passed on macOS. On the Linux runner the same field is 37px and a table row 49px
 * instead of 50px: a control's height is its padding plus one line of text, and the height of a
 * line is the font's, which is the platform's. What a preset decides is the padding, so padding is
 * stated in pixels and heights are compared between two presets on the same page in the same
 * browser. Radii and the focus ring are tokens with no font in them, and those are stated too.
 *
 * NOT COVERED HERE: anything that floats (a dialog, the list of a select, a menu, a tooltip) is not on this
 * page. e2e/lux-layers.spec.ts opens those one at a time. Nor is the dark scheme, whose shape tokens
 * are the same ones.
 *
 * The page is apps/verify/src/lux-shape.ts.
 */

interface Shape {
    button: number;
    input: number;
    select: number;
    row: number;
    fieldRadius: string;
    buttonRadius: string;
    cardRadius: string;
    cardShadow: string;
    messageRadius: string;
    checkboxRadius: string;
    fontSize: string;
    focusRing: string;
    /** Top, right, bottom and left. */
    fieldPadding: string;
    buttonPadding: string;
    cellPadding: string;
    /** The border of a field at rest, and the shadow of one that has the focus. */
    fieldBorder: string;
    fieldFocusShadow: string;
    /** A header cell of a table against a data cell. */
    thColor: string;
    thWeight: string;
    tdColor: string;
    tag: { height: number; radius: string; shadow: string };
    checkbox: number;
    pageButton: { width: number; height: number; radius: string };
    switchWidth: number;
    /** A tree table: the height of a row, the padding of a cell, and its header cell. */
    treeRow: number;
    treeCellPadding: string;
    treeThColor: string;
    treeThWeight: string;
}

async function measure(page: Page, preset: 'lux' | 'compact'): Promise<Shape> {
    await page.goto(`/lux-shape?preset=${preset}`);
    await expect(page.locator('.p-datatable tbody tr')).toHaveCount(5);

    // Reached with the keyboard, because a focus ring is drawn for :focus-visible only.
    await page.locator('#name').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#probe-button button')).toBeFocused();

    const shape = await page.evaluate((): Omit<Shape, 'fieldFocusShadow'> => {
        const el = (selector: string): Element => {
            const found = document.querySelector(selector);
            if (!found) throw new Error(`nothing matches ${selector}`);
            return found;
        };
        const height = (selector: string): number => Math.round(el(selector).getBoundingClientRect().height * 10) / 10;
        const style = (selector: string): CSSStyleDeclaration => getComputedStyle(el(selector));
        const padding = (selector: string): string => {
            const s = style(selector);
            return `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`;
        };

        return {
            button: height('#probe-button button'),
            input: height('#name'),
            select: height('.p-select'),
            row: height('.p-datatable tbody tr'),
            fieldRadius: style('#name').borderRadius,
            buttonRadius: style('#probe-button button').borderRadius,
            cardRadius: style('.p-card').borderRadius,
            cardShadow: style('.p-card').boxShadow,
            messageRadius: style('.p-message').borderRadius,
            checkboxRadius: style('.p-checkbox-box').borderRadius,
            fontSize: style('#name').fontSize,
            focusRing: style('#probe-button button').outlineWidth,
            fieldPadding: padding('#name'),
            buttonPadding: padding('#probe-button button'),
            cellPadding: padding('.p-datatable tbody td'),
            fieldBorder: style('#email').borderTopColor,
            thColor: style('.p-datatable thead th').color,
            thWeight: style('.p-datatable thead th').fontWeight,
            tdColor: style('.p-datatable tbody td').color,
            tag: { height: height('.p-tag'), radius: style('.p-tag').borderRadius, shadow: style('.p-tag').boxShadow },
            checkbox: height('.p-checkbox-box'),
            pageButton: { width: el('.p-paginator-page').getBoundingClientRect().width, height: height('.p-paginator-page'), radius: style('.p-paginator-page').borderRadius },
            switchWidth: el('.p-toggleswitch').getBoundingClientRect().width,
            treeRow: height('.p-treetable tbody tr'),
            treeCellPadding: padding('.p-treetable tbody td'),
            treeThColor: style('.p-treetable thead th').color,
            treeThWeight: style('.p-treetable thead th').fontWeight
        };
    });

    // The halo of a focused field is drawn by a transition: read it where it comes to rest.
    await page.locator('#email').focus();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
    const fieldFocusShadow = await page.locator('#email').evaluate((input) => getComputedStyle(input).boxShadow);

    return { ...shape, fieldFocusShadow };
}

test('Lux sets a control in 14px text with a 2px focus ring, pads it as the preset it came from did, and pads a table cell 2px more', async ({ page }) => {
    const lux = await measure(page, 'lux');

    expect(lux.fieldRadius).toBe('6px');
    expect(lux.buttonRadius).toBe('6px');
    expect(lux.messageRadius).toBe('8px');
    expect(lux.checkboxRadius).toBe('4px');
    expect(lux.cardRadius).toBe('8px');
    expect(lux.focusRing).toBe('2px');
    // A 1px line all round, drawn as a shadow: no offset, no blur, 1px of spread, in the darkest
    // surface at 9% (content.border.color, which every divider and layer border reads).
    expect(lux.cardShadow).toMatch(/\/ 0\.09\) 0px 0px 0px 1px$/);
    // form.field.font.size.
    expect(lux.fontSize).toBe('14px');
    // 8px above and below a field or a button, as upstream; 14px above and below a table cell, where upstream had 12px.
    expect([lux.fieldPadding, lux.buttonPadding, lux.cellPadding]).toEqual(['8px 12px 8px 12px', '8px 12px 8px 12px', '14px 16px 14px 16px']);
    // A control is one line of text and its padding: taller than the 14px line, well short of two.
    for (const height of [lux.button, lux.input, lux.select]) {
        expect(height).toBeGreaterThan(28);
        expect(height).toBeLessThan(44);
    }
});

test('Lux draws a field with a translucent border and a halo on focus, and sets a table header apart by colour', async ({ page }) => {
    const lux = await measure(page, 'lux');

    // form.field.border.color: the darkest surface at 14%, as Chrome reports a color-mix().
    expect(lux.fieldBorder).toMatch(/^color\(srgb [\d. ]+ \/ 0\.14\)$/);
    // form.field.focus.ring.shadow: 3px of the primary colour, at 20%.
    expect(lux.fieldFocusShadow).toMatch(/ 0px 0px 0px 3px$/);
    expect(lux.fieldFocusShadow).toMatch(/\/ 0\.2\)/);
    // A header cell is set apart by colour, at weight 500.
    expect(lux.thWeight).toBe('500');
    expect(lux.thColor).not.toBe(lux.tdColor);
    // A tree table takes the header and the cell padding of a table.
    expect([lux.treeThColor, lux.treeThWeight, lux.treeCellPadding]).toEqual([lux.thColor, lux.thWeight, lux.cellPadding]);
});

test('Lux makes a tag a pill with a hairline, a checkbox 18px, a page button a 36px square with 6px corners and a switch 44px wide', async ({ page }) => {
    const lux = await measure(page, 'lux');

    // Fully round: a radius of at least half the height.
    expect(parseFloat(lux.tag.radius)).toBeGreaterThanOrEqual(lux.tag.height / 2);
    // An inset ring of 1px, so the tag keeps its size.
    expect(lux.tag.shadow).toMatch(/ 0px 0px 0px 1px inset$/);
    expect(lux.checkbox).toBe(18);
    expect(lux.pageButton).toEqual({ width: 36, height: 36, radius: '6px' });
    expect(lux.switchWidth).toBe(44);
});

test('Lux Compact makes a control 4px shorter and a row of a table or a tree table 8px shorter than Lux, and nothing else differs', async ({ page }) => {
    const lux = await measure(page, 'lux');
    const compact = await measure(page, 'compact');

    // 2px less padding above and below a field, 4px less above and below a table cell.
    expect(lux.button - compact.button).toBeCloseTo(4, 1);
    expect(lux.input - compact.input).toBeCloseTo(4, 1);
    expect(lux.select - compact.select).toBeCloseTo(4, 1);
    expect(lux.row - compact.row).toBeCloseTo(8, 1);
    expect(lux.treeRow - compact.treeRow).toBeCloseTo(8, 1);
    expect([compact.cellPadding, compact.treeCellPadding]).toEqual(['10px 12px 10px 12px', '10px 12px 10px 12px']);

    // Everything that is not a height or a padding is Lux's, read off the same page: a tag, a
    // checkbox, a page button and a switch included.
    const withoutHeights = (shape: Shape): Shape => ({ ...shape, button: 0, input: 0, select: 0, row: 0, fieldPadding: '', buttonPadding: '', cellPadding: '', treeRow: 0, treeCellPadding: '' });
    expect(withoutHeights(compact)).toEqual(withoutHeights(lux));
});
