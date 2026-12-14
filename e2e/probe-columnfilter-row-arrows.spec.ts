import { expect, test, type Page } from '@playwright/test';

/**
 * In the menu of a row filter, the arrow keys move between the match modes, the one tab stop of
 * the list. Down always came back to the first match mode and Up went to No Filter, upstream
 * included: the step past the separator looked for it inside the next item with find(), whose
 * empty list is never falsy, so every step ran on to the end of the list. Only Starts with and
 * No Filter could be reached from the keyboard.
 *
 * Enter on an item chose it and the menu opened again at once: closing put focus back on the
 * filter button while the key was down, and the key pressed the button too.
 *
 * The page is apps/verify/src/probes.ts, case `names-tab-icons`: a row filter on City.
 */

const focused = (page: Page) => page.evaluate(() => (document.activeElement?.closest('[role="dialog"]') ? document.activeElement.textContent?.trim() : 'outside the menu'));

async function openMenu(page: Page) {
    await page.goto('/probes?case=names-tab-icons');
    const button = page.locator('#nt-row-filter').getByRole('button', { name: /Filter Menu$/ });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Filter by city' })).toBeVisible();
    await expect.poll(() => focused(page)).toBe('Starts with');

    return button;
}

async function press(page: Page, key: string, times: number) {
    const path: (string | undefined)[] = [];

    for (let i = 0; i < times; i++) {
        await page.keyboard.press(key);
        path.push(await focused(page));
    }

    return path;
}

test('ArrowDown goes through every match mode, past the separator, and round to the first', async ({ page }) => {
    await openMenu(page);

    expect(await press(page, 'ArrowDown', 7)).toEqual(['Contains', 'Not contains', 'Ends with', 'Equals', 'Not equals', 'No Filter', 'Starts with']);
});

test('ArrowUp goes round to No Filter and on past the separator', async ({ page }) => {
    await openMenu(page);

    expect(await press(page, 'ArrowUp', 3)).toEqual(['No Filter', 'Not equals', 'Equals']);
});

test('Enter on a match mode reached with the arrows chooses it, and the filter uses it', async ({ page }) => {
    const button = await openMenu(page);
    expect(await press(page, 'ArrowDown', 1)).toEqual(['Contains']);

    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();

    // "om" is inside Rome but starts neither city, so only Contains keeps a row.
    const table = page.locator('#sec-names-tab-icons table').filter({ has: page.locator('#nt-row-filter') });
    await table.getByRole('textbox', { name: 'Filter by city' }).fill('om');
    await page.keyboard.press('Enter');
    await expect(table.locator('tbody tr')).toHaveText([/Ben\s*Rome/]);
});

test('Enter on the first match mode closes the menu, with focus on the filter button', async ({ page }) => {
    const button = await openMenu(page);

    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('Enter on No Filter, reached with ArrowUp, clears the filter and closes the menu', async ({ page }) => {
    await page.goto('/probes?case=names-tab-icons');
    const table = page.locator('#sec-names-tab-icons table').filter({ has: page.locator('#nt-row-filter') });
    const field = table.getByRole('textbox', { name: 'Filter by city' });
    await field.fill('Os');
    await field.press('Enter');
    await expect(table.locator('tbody tr')).toHaveText([/Ana\s*Oslo/]);

    const button = page.locator('#nt-row-filter').getByRole('button', { name: /Filter Menu$/ });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => focused(page)).toBe('Starts with');
    expect(await press(page, 'ArrowUp', 1)).toEqual(['No Filter']);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();
    await expect(table.locator('tbody tr')).toHaveCount(2);
});
