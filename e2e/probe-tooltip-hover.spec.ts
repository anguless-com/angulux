import { expect, test, type Page } from '@playwright/test';

/**
 * A tooltip as it comes, under the pointer. A browser probe of a consumer app found that a tooltip
 * closed as the pointer moved from its target onto it, so its text could not be read at leisure
 * (WCAG 1.4.13 Content on Hover or Focus, inherited from upstream: autoHide was true by default).
 * Escape still closes it, and it closes when the pointer leaves it.
 * The page is apps/verify/src/probes.ts, case `tooltip-hover`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=tooltip-hover');
    await expect(page.locator('#sec-tooltip-hover')).toBeVisible();
    return errors;
}

const tip = (page: Page) => page.getByRole('tooltip').filter({ hasText: 'Save the draft' });

test('a tooltip stays open while the pointer moves onto it, and closes when the pointer leaves it', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#tph-save').hover();
    await expect(tip(page)).toBeVisible();
    const box = (await tip(page).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y, { steps: 8 });

    expect(await page.evaluate(([px, py]) => !!document.elementFromPoint(px, py)?.closest('[role="tooltip"]'), [x, y]), 'the tooltip takes the pointer').toBe(true);
    // Longer than the tooltip's fade, so a tooltip that had begun to close would be gone.
    await page.waitForTimeout(400);
    await expect(tip(page)).toBeVisible();

    await page.locator('#tph-away').hover();
    await expect(tip(page)).toBeHidden();
    expect(errors).toEqual([]);
});

test('Escape closes a tooltip while the pointer stays on it', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#tph-save').hover();
    await expect(tip(page)).toBeVisible();
    const box = (await tip(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
    await page.keyboard.press('Escape');

    await expect(tip(page)).toBeHidden();
    expect(errors).toEqual([]);
});
