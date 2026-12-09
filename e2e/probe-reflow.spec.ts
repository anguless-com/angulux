import { expect, test, type Page } from '@playwright/test';

/**
 * On a window 320 px wide (1280 px at 400 % zoom) two components made the whole page scroll sideways. The inline
 * DatePicker panel has overflow-x: auto so that a month wider than its box scrolls inside it, but the panel and the
 * motion box around it, a flex item of the root, grew to the month's width, so the panel never scrolled. TreeTable's
 * wrapper scrolled only with autoLayout or resizableColumns, so a wide table stuck out of its box (upstream, both).
 * A sweep of every showcase page at 320 px found both. The page is apps/verify/src/probes.ts, case `reflow`.
 */

test.use({ viewport: { width: 320, height: 568 } });

const PANEL = '#rf-box agl-datepicker [data-pc-section="panel"]';
const WRAPPER = '#rf-box agl-treetable [data-pc-section="wrapper"]';

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=reflow');
    await expect(page.locator('#rf-box agl-treetable tbody tr').first()).toBeVisible();
    await expect(page.locator(PANEL)).toBeVisible();
    return errors;
}

test('at 320 px the page does not scroll sideways', async ({ page }) => {
    const errors = await open(page);
    const [content, window] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(content, 'the page is no wider than the window').toBeLessThanOrEqual(window);
    expect(errors).toEqual([]);
});

test('the inline date picker stays in its box and scrolls there; ArrowRight from a Friday brings the Saturday into view', async ({ page }) => {
    const errors = await open(page);
    const box = (await page.locator('#rf-box').boundingBox())!;
    const panel = page.locator(PANEL);
    const p = (await panel.boundingBox())!;
    expect(p.x + p.width, 'the panel stays in the box').toBeLessThanOrEqual(box.x + box.width + 1);
    expect(await panel.evaluate((el) => el.scrollWidth > el.clientWidth), 'the month is wider than the panel, which scrolls').toBe(true);

    await page.locator('#rf-box agl-datepicker [data-date="2026-2-20"]').focus();
    await page.keyboard.press('ArrowRight');
    const saturday = page.locator('#rf-box agl-datepicker [data-date="2026-2-21"]');
    await expect(saturday).toBeFocused();
    await expect
        .poll(async () => {
            const d = (await saturday.boundingBox())!;
            const q = (await panel.boundingBox())!;
            return d.x >= q.x - 1 && d.x + d.width <= q.x + q.width + 1;
        }, { message: 'the Saturday is in view inside the panel' })
        .toBe(true);
    expect(errors).toEqual([]);
});

test('the tree table stays in its box and scrolls there to its last column', async ({ page }) => {
    const errors = await open(page);
    const box = (await page.locator('#rf-box').boundingBox())!;
    const wrapper = page.locator(WRAPPER);
    const w = (await wrapper.boundingBox())!;
    expect(w.x + w.width, 'the wrapper stays in the box').toBeLessThanOrEqual(box.x + box.width + 1);
    expect(await wrapper.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
    await wrapper.evaluate((el) => (el.scrollLeft = 10000));
    expect(await wrapper.evaluate((el) => el.scrollLeft), 'the wrapper scrolls').toBeGreaterThan(0);
    const last = (await page.locator(`${WRAPPER} thead th`).last().boundingBox())!;
    expect(last.x + last.width, 'the last column, scrolled to, is in the window').toBeLessThanOrEqual(320 + 1);
    expect(errors).toEqual([]);
});

test('on a desktop window both show whole, with nothing to scroll (control)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const errors = await open(page);
    const scrolls = (sel: string) => page.locator(sel).evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    expect(await scrolls(PANEL), 'the panel scrolls').toBe(false);
    expect(await scrolls(WRAPPER), 'the wrapper scrolls').toBe(false);
    expect(errors).toEqual([]);
});
