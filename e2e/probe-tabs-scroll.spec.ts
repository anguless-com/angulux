import { expect, test, type Page } from '@playwright/test';

/**
 * Scrollable tabs draw their navigator buttons over the edges of the scrolling list. A browser
 * probe of a consumer app on 22.7.1 found that a tab reached with the arrow keys was scrolled only
 * as far as the edge, so it stayed half under the next or the previous button while it had focus.
 * The page is apps/verify/src/probes.ts, case `tabs-scroll`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    await page.goto('/probes?case=tabs-scroll');
    await expect(page.locator('#sec-tabs-scroll')).toBeVisible();
}

function tab(page: Page, n: number) {
    return page.locator('#sec-tabs-scroll').getByRole('tab', { name: `Tab number ${n}`, exact: true });
}

/** What hides part of the focused tab, or '' when all of it shows. */
function covered(page: Page): Promise<string> {
    return page.evaluate(() => {
        const active = document.activeElement as HTMLElement;
        const box = active.getBoundingClientRect();
        const view = active.closest('[role=tablist]')!.parentElement!.getBoundingClientRect();
        const where = (r: DOMRect) => `${Math.round(r.left)}..${Math.round(r.right)}`;
        if (box.left < view.left - 1 || box.right > view.right + 1) return `"${active.textContent?.trim()}" ${where(box)} outside the list ${where(view)}`;
        for (const nav of document.querySelectorAll<HTMLElement>('#sec-tabs-scroll [data-pc-group-section=navigator]')) {
            const r = nav.getBoundingClientRect();
            if (box.right > r.left + 1 && box.left < r.right - 1) return `"${active.textContent?.trim()}" ${where(box)} under the ${nav.getAttribute('aria-label')} button ${where(r)}`;
        }
        return '';
    });
}

test('tabs scroll — every tab the right arrow reaches shows whole, beside the next button', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await expect(page.locator('#sec-tabs-scroll [data-pc-group-section=navigator]')).toHaveCount(1);

    await tab(page, 1).focus();
    for (let n = 2; n <= 10; n++) {
        await page.keyboard.press('ArrowRight');
        await expect(tab(page, n)).toBeFocused();
        await expect.poll(() => covered(page), { message: `after ArrowRight to tab ${n}` }).toBe('');
    }
    expect(errors).toEqual([]);
});

test('tabs scroll — every tab the left arrow reaches from the end shows whole, beside the previous button', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);

    await tab(page, 1).focus();
    await page.keyboard.press('End');
    await expect(tab(page, 10)).toBeFocused();
    await expect.poll(() => covered(page), { message: 'after End' }).toBe('');
    for (let n = 9; n >= 1; n--) {
        await page.keyboard.press('ArrowLeft');
        await expect(tab(page, n)).toBeFocused();
        await expect.poll(() => covered(page), { message: `after ArrowLeft to tab ${n}` }).toBe('');
    }
    expect(errors).toEqual([]);
});
