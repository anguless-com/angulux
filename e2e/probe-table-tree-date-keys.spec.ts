import { expect, test, type Page } from '@playwright/test';

/**
 * A Table, a TreeTable and an inline DatePicker, used from the keyboard. A browser probe of a
 * consumer app on 22.7.5 found that:
 * - Tab passed over every row of a table with selection once a row was selected and the table was
 *   sorted or paged, and when the selection started empty or was set by the app;
 * - Space on a column filter button in a sortable header sorted the column and did not open the
 *   menu; the button did not say it opens a dialog, the dialog had no name, and Escape, Apply and
 *   Clear left focus on the page body;
 * - Enter on Next, at the last page, left focus on the page body;
 * - a closed tree table row with children had no aria-expanded, and ArrowLeft on a child moved
 *   focus to the last open row of the table rather than to its parent;
 * - no day of an inline DatePicker could be reached with Tab, and its ariaLabel named nothing.
 * The page is apps/verify/src/probes.ts, case `table-tree-date-keys`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=table-tree-date-keys');
    const section = page.locator('#sec-table-tree-date-keys');
    await expect(section).toBeVisible();
    return { errors, section };
}

/** Presses Tab until `reached` holds for the focused element, at most `max` times; returns what was focused. */
async function tabUntil(page: Page, reached: string, max = 10): Promise<string> {
    let last = '';
    for (let i = 0; i < max; i++) {
        await page.keyboard.press('Tab');
        last = await page.evaluate((selector) => {
            const el = document.activeElement as HTMLElement;
            return el.matches(selector) ? `HIT ${el.textContent?.trim()}` : `${el.tagName} ${el.getAttribute('aria-label') ?? el.textContent?.trim()}`;
        }, reached);
        if (last.startsWith('HIT')) return last.slice(4);
    }
    return `not reached, last: ${last}`;
}

const cropNames = (page: Page) => page.locator('#sec-table-tree-date-keys agl-table tbody tr td').allTextContents();

test('table — Tab reaches a row after a row is selected and the table is sorted, and after a page change', async ({ page }) => {
    const { errors, section } = await open(page);
    const table = section.locator('agl-table');

    await table.locator('tbody tr').first().click();
    await expect(table.locator('tbody tr').first()).toHaveAttribute('aria-selected', 'true');
    await table.locator('th').click();
    await expect.poll(() => cropNames(page)).toEqual(['Barley', 'Maize']);
    await section.locator('#ttd-before').focus();
    expect(await tabUntil(page, 'agl-table tbody tr')).toBe('Barley');

    await table.locator('tbody tr').first().click();
    await table.getByRole('button', { name: 'Next Page' }).click();
    await expect.poll(() => cropNames(page)).toEqual(['Oats', 'Rye']);
    await section.locator('#ttd-before').focus();
    expect(await tabUntil(page, 'agl-table tbody tr')).toBe('Oats');
    expect(errors).toEqual([]);
});

test('column filter — Space opens the named dialog without sorting; Escape and Apply give focus back to the button', async ({ page }) => {
    const { errors, section } = await open(page);
    const header = section.locator('agl-table th');
    const button = section.getByRole('button', { name: 'Show Filter Menu' });

    await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.focus();
    await page.keyboard.press('Space');
    const dialog = page.getByRole('dialog', { name: 'Crop' });
    await expect(dialog).toBeVisible();
    await expect(header).toHaveAttribute('aria-sort', 'none');
    await expect(section.getByRole('button', { name: 'Hide Filter Menu' })).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Apply' }).focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
    expect(errors).toEqual([]);
});

test('paginator — Enter on Next at the last page leaves focus on the link of that page', async ({ page }) => {
    const { errors, section } = await open(page);
    const next = section.getByRole('button', { name: 'Next Page' });

    await next.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(next).toBeDisabled();
    await expect(section.locator('agl-paginator [aria-current="page"]')).toBeFocused();
    await expect(section.locator('agl-paginator [aria-current="page"]')).toHaveText('3');
    await page.keyboard.press('Shift+Tab');
    await expect(section.getByRole('button', { name: '2', exact: true })).toBeFocused();
    expect(errors).toEqual([]);
});

test('treetable — a closed parent says so; ArrowLeft goes from a child to its parent, then closes it', async ({ page }) => {
    const { errors, section } = await open(page);
    const row = (name: string) => section.locator('agl-treetable tbody tr').filter({ has: page.locator('td', { hasText: new RegExp(`^${name}$`) }) });

    await expect(row('West')).toHaveAttribute('aria-expanded', 'false');
    await expect(row('North')).toHaveAttribute('aria-expanded', 'true');
    expect(await row('North 1').getAttribute('aria-expanded')).toBeNull();

    await row('North 2').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(row('North')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(row('North')).toHaveAttribute('aria-expanded', 'false');
    await expect(row('North')).toBeFocused();
    expect(errors).toEqual([]);
});

test('inline datepicker — named by ariaLabel; Tab reaches the chosen day, and the arrows and Enter pick another', async ({ page }) => {
    const { errors, section } = await open(page);
    const calendar = section.getByRole('group', { name: 'Harvest day' });

    await expect(calendar).toBeVisible();
    await expect(calendar.getByRole('grid', { name: 'March 2026' })).toBeVisible();
    await section.locator('#ttd-before-date').focus();
    expect(await tabUntil(page, '[data-date]', 6)).toBe('20');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(calendar.locator('td[aria-selected="true"] [data-date]')).toHaveAttribute('data-date', '2026-2-21');
    expect(errors).toEqual([]);
});
