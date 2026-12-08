import { expect, test, type Page } from '@playwright/test';

/**
 * Eight defects a sweep of Chrome's accessibility tree over a consumer app found on 22.7.12, all
 * inherited from upstream. The menu a SplitButton opens, where focus goes, had no name. TreeTable's
 * header checkbox had no name. A menu filter dropped the ariaLabel a row filter passes to its box,
 * and the menu of a row filter had no name. The filter box of a Select or MultiSelect named only by
 * a label had no name.
 * In a Select with virtual scrolling, Tab with the panel open moved focus onto the scroller, a box
 * with no role or name, and left the panel open. Every icon was an image with no name.
 * The page is apps/verify/src/probes.ts, case `names-tab-icons`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=names-tab-icons');
    await expect(page.locator('#sec-names-tab-icons')).toBeVisible();
    return errors;
}

test('the menu a SplitButton opens is named like its dropdown button and has focus', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nt-split').getByRole('button', { name: 'More options' }).click();

    await expect(page.getByRole('menu', { name: 'More options' })).toBeFocused();
    expect(errors).toEqual([]);
});

test('the header checkbox of a TreeTable is named for the state of the tree', async ({ page }) => {
    const errors = await open(page);
    const head = page.locator('#sec-names-tab-icons thead');
    await head.getByRole('checkbox', { name: 'All items unselected' }).click();

    await expect(head.getByRole('checkbox', { name: 'All items selected' })).toBeChecked();
    expect(errors).toEqual([]);
});

test('the box in a menu filter is named by the ariaLabel of the filter', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nt-menu-filter').getByRole('button').click();

    await expect(page.getByRole('textbox', { name: 'Filter by name' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('the menu of a row filter is named by the ariaLabel of the filter', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nt-row-filter').getByRole('button').click();

    await expect(page.getByRole('dialog', { name: 'Filter by city' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('the filter box of a Select or a MultiSelect named only by a label is named by it', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nt-fruit').click();
    await expect(page.getByRole('searchbox', { name: 'Fruit' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);

    await page.locator('#nt-cities-host').click();
    await expect(page.getByRole('searchbox', { name: 'Cities' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('Tab with the panel of a virtual Select open goes to the next button and closes the panel', async ({ page }) => {
    const errors = await open(page);
    await page.locator('#nt-number').click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Tab');

    await expect(page.locator('#nt-after')).toBeFocused();
    await expect(page.getByRole('listbox')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('icons are hidden from assistive technology, and an icon that is a control is not', async ({ page }) => {
    const errors = await open(page);
    const exposed = await page.locator('#sec-names-tab-icons svg[data-p-icon]:not([role]):not([aria-hidden="true"])').count();

    expect(exposed).toBe(0);
    await expect(page.locator('#sec-names-tab-icons agl-checkbox svg[data-p-icon]')).toHaveAttribute('aria-hidden', 'true');
    expect(errors).toEqual([]);
});
