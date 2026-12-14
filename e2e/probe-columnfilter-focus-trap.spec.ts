import { expect, test, type Page } from '@playwright/test';

/**
 * The menu of a column filter is a dialog with aria-modal="true", and nothing kept focus in it,
 * upstream included. Tab past its last control (Apply) left the page, and Shift+Tab before its
 * first control reached the page behind, while the menu stayed open and a screen reader had been
 * told the rest of the page was inert. The menu of a row filter, the same dialog, let Tab out the
 * same way. The page is apps/verify/src/probes.ts, case `names-tab-icons`: a menu filter on Name,
 * a row filter on City.
 */

/** Where focus is: "menu: <name>" inside the open menu, "edge" on an edge of a focus trap, else the page. */
async function where(page: Page): Promise<string> {
    return page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;

        if (!element || element === document.body) return 'body';
        if (element.hasAttribute('data-p-hidden-focusable')) return 'edge';
        const name = element.getAttribute('aria-label') ?? element.textContent?.trim() ?? '';
        if (element.closest('[role="dialog"]')) return `menu: ${name}`;

        return `page: ${element.closest('[id]')?.id ?? element.tagName}`;
    });
}

async function press(page: Page, key: string, times = 1): Promise<string[]> {
    const path: string[] = [];

    for (let i = 0; i < times; i++) {
        await page.keyboard.press(key);
        path.push(await where(page));
    }

    return path;
}

async function openMenu(page: Page, th: string) {
    await page.goto('/probes?case=names-tab-icons');
    const button = page.locator(th).getByRole('button');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    // Focus is in the menu once it has opened.
    await expect.poll(() => where(page)).toMatch(/^menu: /);

    return button;
}

test('Tab in the menu of a menu filter goes round its controls and back to the first, never out', async ({ page }) => {
    await openMenu(page, '#nt-menu-filter');
    const first = await where(page);

    // The operator, the match mode, the field, Add Rule, Clear and Apply: Tab from the first goes
    // round all six and comes back to it.
    const path = await press(page, 'Tab', 6);
    expect(path).toEqual([expect.stringMatching(/^menu: /), expect.stringMatching(/^menu: /), 'menu: Filter by name', 'menu: Add Rule', 'menu: Clear', 'menu: Apply']);
    expect(await press(page, 'Tab')).toEqual([first]);
    await expect(page.getByRole('dialog')).toBeVisible();
});

test('Shift+Tab on the first control of a menu filter goes to the last, never out', async ({ page }) => {
    await openMenu(page, '#nt-menu-filter');
    const first = await where(page);

    expect(await press(page, 'Shift+Tab')).toEqual(['menu: Apply']);
    expect(await press(page, 'Tab')).toEqual([first]);
    await expect(page.getByRole('dialog')).toBeVisible();
});

test('Escape still closes the menu and puts focus back on its button', async ({ page }) => {
    const button = await openMenu(page, '#nt-menu-filter');
    await press(page, 'Tab', 7);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();
});

test('Tab and Shift+Tab in the menu of a row filter stay in it', async ({ page }) => {
    const button = await openMenu(page, '#nt-row-filter');
    const first = await where(page);

    expect(await press(page, 'Tab')).toEqual([first]);
    expect(await press(page, 'Shift+Tab')).toEqual([first]);
    // The arrow keys still move between its match modes.
    const [next] = await press(page, 'ArrowDown');
    expect(next).toMatch(/^menu: /);
    expect(next).not.toBe(first);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();
});

test('control: with the menu closed, Tab from the filter button goes on through the page', async ({ page }) => {
    await page.goto('/probes?case=names-tab-icons');
    await page.locator('#nt-menu-filter').getByRole('button').focus();

    const [next] = await press(page, 'Tab');
    expect(next).toMatch(/^page: /);
    await expect(page.getByRole('dialog')).toHaveCount(0);
});
