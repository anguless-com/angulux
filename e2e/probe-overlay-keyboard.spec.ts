import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The arrow keys move through the options of a Select or a MultiSelect and the panel stays open,
 * also low in a dialog or in a box that scrolls. Found by a browser probe of a consumer app on
 * 22.6.35: once the next option was below the edge of the box, the browser scrolled the box to
 * show it and the panel closed, so the next key opened it again at the first option.
 * The page is apps/verify/src/probes.ts, case `overlay-keyboard`.
 */

const FRUITS = ['Apple', 'Apricot', 'Avocado', 'Banana', 'Blackberry', 'Blueberry', 'Cherry', 'Coconut', 'Cranberry', 'Date', 'Fig', 'Grape', 'Guava', 'Kiwi', 'Lemon', 'Lime', 'Mango', 'Melon'];

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function openDialog(page: Page): Promise<Locator> {
    await page.goto('/probes?case=overlay-keyboard');
    await page.locator('#ok-open').click();
    const dialog = page.getByRole('dialog', { name: 'Pick fruit' });
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    return dialog;
}

/** Opens the panel from the field, then walks six options down one key at a time. */
async function walk(page: Page, field: string, panel: Locator, option: string): Promise<string> {
    await page.locator(field).focus();
    await page.keyboard.press('ArrowDown');
    await expect(panel).toBeVisible();
    await page.waitForTimeout(300);
    const focused = async (after: string) => {
        // The scroll a key causes is delivered a frame later; give it time to close the panel.
        await page.waitForTimeout(150);
        const option_ = panel.locator(`${option}.p-focus`);
        await expect(option_, `a focused option in an open panel after ${after}`).toHaveCount(1, { timeout: 2000 });
        return ((await option_.textContent()) ?? '').trim();
    };
    await page.keyboard.press('ArrowDown');
    const first = await focused('the first move');
    const seen = [first];
    for (let i = 0; i < 6; i++) {
        await page.keyboard.press('ArrowDown');
        seen.push(await focused(seen.join(' → ')));
    }
    expect(seen.map((name) => FRUITS.indexOf(name))).toEqual(seen.map((_, i) => FRUITS.indexOf(first) + i));
    return seen.at(-1)!;
}

test('overlay keyboard — a MultiSelect low in a dialog keeps its panel open while the arrow keys move down, and Enter toggles', async ({ page }) => {
    const errors = watchErrors(page);
    const dialog = await openDialog(page);
    const panel = page.locator('.p-multiselect-overlay');

    const focused = await walk(page, '#ok-multi', panel, '.p-multiselect-option');
    await page.keyboard.press('Enter');

    await expect(page.locator('#ok-multi-value')).toHaveText(focused);
    await expect(panel).toBeVisible();
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
});

test('overlay keyboard — a Select low in a dialog keeps its panel open while the arrow keys move down, and Enter picks', async ({ page }) => {
    const errors = watchErrors(page);
    const dialog = await openDialog(page);
    const panel = page.locator('.p-select-overlay');

    const focused = await walk(page, '#ok-select', panel, '.p-select-option');
    await page.keyboard.press('Enter');

    await expect(page.locator('#ok-select-value')).toHaveText(focused);
    await expect(panel).toBeHidden();
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
});

test('overlay keyboard — a Select low in a scrolling box keeps its panel open while the arrow keys move down, and Enter picks', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/probes?case=overlay-keyboard');
    const panel = page.locator('.p-select-overlay');

    const focused = await walk(page, '#ok-boxed', panel, '.p-select-option');
    await page.keyboard.press('Enter');

    await expect(page.locator('#ok-boxed-value')).toHaveText(focused);
    await expect(panel).toBeHidden();
    expect(errors).toEqual([]);
});

test('overlay keyboard — a wheel scroll of the box still closes the panel', async ({ page }) => {
    await page.goto('/probes?case=overlay-keyboard');
    await page.locator('#ok-boxed').click();
    const panel = page.locator('.p-select-overlay');
    await expect(panel).toBeVisible();
    await page.waitForTimeout(300);

    await page.locator('#ok-box').hover({ position: { x: 20, y: 20 } });
    await page.mouse.wheel(0, 60);

    await expect(panel).toBeHidden();
});
