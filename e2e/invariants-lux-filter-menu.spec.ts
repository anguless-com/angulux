import { expect, test, type Page } from '@playwright/test';

/**
 * The button that adds a rule to the filter of a column is in the accent of Lux.
 *
 * The table gives it the severity `info`, which is blue in every preset: in the menu of a filter it stood
 * between a green field and two green buttons, and read as a note and not as a command. The button that takes
 * a rule away stays red. The page is apps/verify/src/lux-layers.ts, view `rules`.
 */

/** What a token paints, as the browser writes it. */
const paint = (page: Page, token: string): Promise<string> =>
    page.evaluate((name) => {
        const probe = document.body.appendChild(document.createElement('span'));
        probe.style.color = `var(${name})`;
        const { color } = getComputedStyle(probe);
        probe.remove();
        return color;
    }, token);

for (const preset of ['lux', 'compact']) {
    for (const scheme of ['light', 'dark'] as const) {
        test(`the button that adds a rule to a filter is in the accent, in ${preset}, ${scheme}`, async ({ page }) => {
            await page.emulateMedia({ colorScheme: scheme });
            await page.goto(`/lux-layers?view=rules&preset=${preset}`);
            // With the keys, so that the ring of what takes focus is drawn.
            await page.locator('.p-datatable-column-filter-button').focus();
            await page.keyboard.press('Enter');
            const add = page.getByRole('button', { name: 'Add Rule' });
            await expect(add).toBeVisible();

            // The premise: the table still asks for the blue one, and the two colours differ.
            await expect(add).toHaveClass(/p-button-info/);
            const [accent, blue] = [await paint(page, '--p-button-text-primary-color'), await paint(page, '--p-button-text-info-color')];
            expect(accent).not.toBe(blue);

            await expect(add).toHaveCSS('color', accent);
            await add.focus();
            await expect(add).toHaveCSS('outline-color', await paint(page, '--p-button-primary-focus-ring-color'));
            await add.hover();
            await expect(add).toHaveCSS('background-color', await paint(page, '--p-button-text-primary-hover-background'));
            await expect(add).toHaveCSS('color', accent);

            await add.click();
            const remove = page.getByRole('button', { name: 'Remove Rule' });
            await expect(remove).toHaveCount(2);
            await expect(remove.first()).toHaveCSS('color', await paint(page, '--p-button-text-danger-color'));
        });
    }
}
