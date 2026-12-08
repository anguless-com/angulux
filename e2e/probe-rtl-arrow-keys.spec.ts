import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The arrow keys in a right-to-left page. A browser probe of a consumer app with `dir="rtl"` found
 * that the arrow keys went by their names alone, against what the page shows: ArrowRight went to
 * the tab on the left, opened a submenu that opens on the left, opened a tree row whose toggler
 * points left, and moved to the day, month or year on the left (inherited from upstream). The
 * same probe found three arrows and a handle that ignored the direction: a submenu's arrow and a
 * closed tree row's toggler pointed right, and the colour area's handle never moved.
 * Right to left, each key now moves the way it points, and the arrows point where things open.
 * The page is apps/verify/src/probes.ts, case `rtl-arrows`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=rtl-arrows');
    await expect(page.locator('#sec-rtl-arrows')).toBeVisible();
    return errors;
}

const left = async (locator: Locator) => (await locator.boundingBox())!.x;
const section = (page: Page) => page.locator('#sec-rtl-arrows');

test('tabs: ArrowLeft moves to the tab on the left, the next one, and ArrowRight back', async ({ page }) => {
    const errors = await open(page);
    const first = page.getByRole('tab', { name: 'First' });
    const second = page.getByRole('tab', { name: 'Second' });
    expect(await left(second)).toBeLessThan(await left(first));

    await first.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(second).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(first).toBeFocused();
    expect(errors).toEqual([]);
});

test('tiered menu: ArrowLeft opens a submenu, which opens on the left, and ArrowRight goes back', async ({ page }) => {
    const errors = await open(page);
    const menu = page.getByRole('menu', { name: 'Main' });
    const item = (name: string) => section(page).getByRole('menuitem', { name, exact: true });
    const active = () => menu.getAttribute('aria-activedescendant');

    await menu.focus();
    await expect.poll(active).toBe(await item('File').getAttribute('id'));
    await page.keyboard.press('ArrowLeft');
    await expect(item('File')).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(active).toBe(await item('New').getAttribute('id'));
    expect(await left(item('New'))).toBeLessThan(await left(item('File')));

    await page.keyboard.press('ArrowRight');
    await expect(item('File')).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(active).toBe(await item('File').getAttribute('id'));
    expect(await item('File').locator('svg[data-p-icon="angle-right"]').evaluate((svg) => getComputedStyle(svg).transform)).toMatch(/^matrix\(-1/);
    expect(errors).toEqual([]);
});

test('tree table: ArrowLeft opens a closed row, the way its toggler points, and ArrowRight goes back to it and closes it', async ({ page }) => {
    const errors = await open(page);
    const row = (name: string) => section(page).locator('tbody tr').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
    const west = row('West');

    expect(await west.locator('svg[data-p-icon="chevron-right"]').evaluate((svg) => getComputedStyle(svg).transform)).toMatch(/^matrix\(-1/);
    await west.focus();
    await expect(west).toHaveAttribute('aria-expanded', 'false');
    // Opening a row moves focus to its first child, as left to right.
    await page.keyboard.press('ArrowLeft');
    await expect(west).toHaveAttribute('aria-expanded', 'true');
    await expect(row('West 1')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(west).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(west).toHaveAttribute('aria-expanded', 'false');
    await expect(west).toBeFocused();
    expect(errors).toEqual([]);
});

test('date picker: ArrowLeft moves to the day, month or year on the left, the next one, and ArrowRight back', async ({ page }) => {
    const errors = await open(page);
    const day = (key: string) => page.locator(`.rtl-day span[data-date="${key}"]`);
    const cell = (picker: string, name: string) => page.locator(picker).getByRole('gridcell', { name, exact: true });

    expect(await left(day('2026-2-21'))).toBeLessThan(await left(day('2026-2-20')));
    await day('2026-2-20').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(day('2026-2-21')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(day('2026-2-20')).toBeFocused();

    expect(await left(cell('.rtl-month', 'Feb'))).toBeGreaterThan(await left(cell('.rtl-month', 'Mar')));
    await cell('.rtl-month', 'Mar').focus();
    await page.keyboard.press('ArrowRight');
    await expect(cell('.rtl-month', 'Feb')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(cell('.rtl-month', 'Mar')).toBeFocused();

    expect(await left(cell('.rtl-year', '2027'))).toBeLessThan(await left(cell('.rtl-year', '2026')));
    await cell('.rtl-year', '2026').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(cell('.rtl-year', '2027')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(cell('.rtl-year', '2026')).toBeFocused();
    expect(errors).toEqual([]);
});

test('color picker: ArrowRight moves the handle of the colour area to the right, and ArrowLeft back', async ({ page }) => {
    const errors = await open(page);
    const handle = page.locator('#rtl-colour').getByRole('slider').first();

    await handle.focus();
    const start = await left(handle);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect.poll(() => left(handle)).toBeGreaterThan(start + 5);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
    await expect.poll(() => left(handle)).toBeLessThan(start + 2);
    expect(errors).toEqual([]);
});
