import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A table wider than its box scrolls inside it, but the keyboard could not bring the columns past the edge into view.
 * The box took no focus: Chrome makes a box that scrolls a tab stop by itself only when nothing inside it can take
 * focus, and a table often has something that can. ArrowRight on those stops did not scroll the box: a tree row keeps
 * the key to open and close, and on a column resizer or a field the box did not move either. A sweep of every showcase
 * page at 320 px found four TreeTable demos and the resizable Table short of their last column, three at the first.
 * While a box scrolls it is a tab stop now, a region named by the table's caption when there is one.
 * The page is apps/verify/src/probes.ts, case `keyboard-scroll`.
 */

const TREE_BOX = '#ks-tree [data-pc-section="wrapper"]';
const TABLE_BOX = '#ks-table [data-pc-section="tablecontainer"]';
const FITS_BOX = '#ks-fits [data-pc-section="tablecontainer"]';

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=keyboard-scroll');
    await expect(page.locator('#ks-tree tbody tr').first()).toBeVisible();
    await expect(page.locator('#ks-table tbody tr').first()).toBeVisible();
    return errors;
}

/** Presses ArrowRight until the box shows its right edge, or 60 times. */
async function arrowToTheEnd(page: Page, box: Locator) {
    const end = await box.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(end, 'the box is narrower than the table').toBeGreaterThan(50);
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('ArrowRight');
        if ((await box.evaluate((el) => el.scrollLeft)) >= end - 1) break;
    }
    await expect.poll(() => box.evaluate((el) => Math.round(el.scrollLeft)), { message: 'the right edge is in view' }).toBeGreaterThanOrEqual(end - 1);
}

test('Tab reaches the tree table box before its rows, and ArrowRight there brings the last column into view', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(TREE_BOX);
    await expect(box).toHaveAttribute('tabindex', '0');
    await page.locator('#ks-before').focus();
    await page.keyboard.press('Tab');
    await expect(box).toBeFocused();
    expect(await box.evaluate((el) => getComputedStyle(el).outlineStyle), 'the box shows focus').not.toBe('none');
    await expect(box, 'no caption, so no region to name').not.toHaveAttribute('role');
    await arrowToTheEnd(page, box);
    await page.keyboard.press('Tab');
    await expect(page.locator('#ks-tree tbody tr').first(), 'the rows come next').toBeFocused();
    expect(errors).toEqual([]);
});

test('the box of a table with a caption is a region named by it, reached before the column resizers', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(TABLE_BOX);
    await expect(box).toHaveAttribute('tabindex', '0');
    await expect(box).toHaveAttribute('role', 'region');
    await expect(box).toHaveAccessibleName('Orders');
    await page.locator('#ks-table [role="separator"]').first().focus();
    await page.keyboard.press('Shift+Tab');
    await expect(box).toBeFocused();
    await arrowToTheEnd(page, box);
    expect(errors).toEqual([]);
});

test('a table that fits its box adds no tab stop (control)', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(FITS_BOX);
    await expect(box).not.toHaveAttribute('tabindex');
    await expect(box).not.toHaveAttribute('role');
    expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth + 1)).toBe(false);
    expect(errors).toEqual([]);
});

test('the stop goes when the box grows wide enough for the table, and comes back when it narrows', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(TREE_BOX);
    await expect(box).toHaveAttribute('tabindex', '0');
    await page.locator('#ks-narrow').evaluate((el) => (el.style.width = '1200px'));
    await expect(box).not.toHaveAttribute('tabindex');
    await expect(page.locator(TABLE_BOX)).not.toHaveAttribute('role');
    await page.locator('#ks-narrow').evaluate((el) => (el.style.width = '240px'));
    await expect(box).toHaveAttribute('tabindex', '0');
    await expect(page.locator(TABLE_BOX)).toHaveAttribute('role', 'region');
    expect(errors).toEqual([]);
});
