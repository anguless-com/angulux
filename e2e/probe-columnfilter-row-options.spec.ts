import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The menu of a row filter is a listbox, and the match mode in force is its selected option. Its
 * items had no role and the chosen one was marked by colour alone (upstream), so a screen reader
 * heard a list of words and could not tell which mode applied.
 *
 * The page is apps/verify/src/probes.ts, case `names-tab-icons`: a row filter on City.
 */

async function openMenu(page: Page) {
    const button = page.locator('#nt-row-filter').getByRole('button', { name: /Filter Menu$/ });
    await button.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Filter by city' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('option', { name: 'Starts with' })).toBeFocused();
    await settled(dialog);

    return dialog;
}

/** The menu fades in: axe run during the fade reads its colours half blended into the page. */
async function settled(dialog: Locator) {
    await expect.poll(() => dialog.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
}

async function axeViolations(page: Page) {
    const result = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();

    return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test('the menu is a named listbox of the match modes, with the mode in force selected', async ({ page }) => {
    await page.goto('/probes?case=names-tab-icons');
    const dialog = await openMenu(page);

    const list = dialog.getByRole('listbox', { name: 'Filter Constraint' });
    await expect(list.getByRole('option')).toHaveText(['Starts with', 'Contains', 'Not contains', 'Ends with', 'Equals', 'Not equals', 'No Filter']);
    await expect(list.getByRole('option', { selected: true })).toHaveText(['Starts with']);
    expect(await axeViolations(page)).toEqual([]);
});

test('a mode chosen with the keys is the selected option when the menu opens again', async ({ page }) => {
    await page.goto('/probes?case=names-tab-icons');
    let dialog = await openMenu(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(dialog.getByRole('option', { name: 'Not contains' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('Enter');
    dialog = page.getByRole('dialog', { name: 'Filter by city' });
    await expect(dialog).toBeVisible();
    await settled(dialog);
    await expect(dialog.getByRole('option', { selected: true })).toHaveText(['Not contains']);
    expect(await axeViolations(page)).toEqual([]);
});
