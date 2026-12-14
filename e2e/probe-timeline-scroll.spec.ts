import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A horizontal timeline cannot be narrower than its events' longest words, and its last event does not shrink at all.
 * On a window 320 px wide the four events of a delivery timeline ran past their card, and with the WCAG 1.4.12 text
 * spacing the whole page scrolled sideways (upstream). A sweep of every showcase page at 320 px found it. The timeline
 * scrolls in its own box now, and while it does that box is a tab stop: Chrome makes a box that scrolls a stop by
 * itself only when nothing inside can take focus, and Safari never does. The page is apps/verify/src/probes.ts, case
 * `timeline-scroll`.
 */

test.use({ viewport: { width: 320, height: 568 } });

const BOX = '#tl-deliveries';
const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=timeline-scroll');
    await expect(page.locator(BOX).getByText('Delivered')).toBeAttached();
    return errors;
}

const pageWidth = (page: Page) => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);

/** How far the box scrolls, and how far it has. */
const scroll = (box: Locator) => box.evaluate((el) => ({ end: el.scrollWidth - el.clientWidth, left: Math.round(el.scrollLeft) }));

test('at 320 px the page does not scroll sideways, as built and with the WCAG text spacing; the timeline scrolls in its box', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(BOX);

    let [content, window] = await pageWidth(page);
    expect(content, 'the page is no wider than the window').toBeLessThanOrEqual(window);

    await page.addStyleTag({ content: SPACING });
    await expect(page.locator('#tl-before')).toHaveCSS('letter-spacing', /px/);
    [content, window] = await pageWidth(page);
    expect(content, 'with the WCAG 1.4.12 spacing too').toBeLessThanOrEqual(window);

    expect((await scroll(box)).end, 'the events are wider than the box, which scrolls').toBeGreaterThan(20);
    expect(await box.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
    expect(errors).toEqual([]);
});

test('Tab reaches the box, which shows focus, and ArrowRight there brings the last event into view', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(BOX);
    await expect(box).toHaveAttribute('tabindex', '0');
    await expect(box, 'no name to give a region').not.toHaveAttribute('role');

    await page.locator('#tl-before').focus();
    await page.keyboard.press('Tab');
    await expect(box).toBeFocused();
    expect(await box.evaluate((el) => getComputedStyle(el).outlineStyle), 'the box shows focus').not.toBe('none');

    const { end } = await scroll(box);
    for (let i = 0; i < 30 && (await scroll(box)).left < end - 1; i++) await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await scroll(box)).left, { message: 'the right edge is in view' }).toBeGreaterThanOrEqual(end - 1);
    const last = (await box.getByText('Delivered').boundingBox())!;
    const edge = (await box.boundingBox())!;
    // Within the pixel the scroll is allowed to stop short of the end, as above.
    expect(Math.round(last.x + last.width), 'the last event is inside the box').toBeLessThanOrEqual(Math.round(edge.x + edge.width) + 1);

    await page.keyboard.press('Tab');
    await expect(page.locator('#tl-after'), 'a timeline that fits, and a vertical one, add no stop').toBeFocused();
    expect(errors).toEqual([]);
});

test('a horizontal timeline that fits, and a vertical one, are no tab stop (control)', async ({ page }) => {
    const errors = await open(page);
    for (const id of ['#tl-short', '#tl-vertical']) {
        await expect(page.locator(id)).toBeVisible();
        await expect(page.locator(id), id).not.toHaveAttribute('tabindex');
    }
    expect(errors).toEqual([]);
});

test('the stop goes when the window is wide enough for the events, and comes back when it narrows', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator(BOX);
    await expect(box).toHaveAttribute('tabindex', '0');
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(box).not.toHaveAttribute('tabindex');
    expect((await scroll(box)).end).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(box).toHaveAttribute('tabindex', '0');
    expect(errors).toEqual([]);
});
