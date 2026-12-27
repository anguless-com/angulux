import { expect, test, type Page } from '@playwright/test';

/**
 * On a phone the buttons of a paginator stand on one line. They were three: the page links could not be
 * parted, so what did not fit beside them went to a line above and a line below. On a wider screen every
 * button keeps the size its preset gives it.
 * The page is apps/verify/src/lux-paginator.ts.
 */

const PRESETS = ['aura', 'lux', 'compact'];

interface Box {
    left: number;
    right: number;
    middle: number;
    width: number;
    height: number;
    cut: boolean;
}

async function open(page: Page, preset: string, width: number): Promise<void> {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/lux-paginator?preset=${preset}`);
    await expect(page.locator('#table tbody tr')).toHaveCount(2);
}

/** The boxes of what `selector` finds in a paginator, from the left. */
const boxes = (page: Page, id: string, selector = 'button[class*="p-paginator-"]'): Promise<Box[]> =>
    page.locator(`#${id} ${selector}`).evaluateAll((els) =>
        els.map((e) => {
            const q = e.getBoundingClientRect();
            return { left: q.left, right: q.right, middle: q.top + q.height / 2, width: q.width, height: q.height, cut: e.scrollWidth > e.clientWidth };
        })
    );

/** How many lines the boxes stand on. */
const lines = (found: Box[]): number => found.reduce<number[]>((seen, b) => (seen.some((m) => Math.abs(m - b.middle) < 4) ? seen : [...seen, b.middle]), []).length;

for (const preset of PRESETS) {
    for (const width of [320, 360, 390, 430]) {
        test(`the buttons of a paginator stand on one line on a screen of ${width}px, in ${preset}`, async ({ page }) => {
            await open(page, preset, width);
            for (const id of ['pages', 'rows', 'report', 'few', 'words', 'table']) {
                const found = await boxes(page, id);
                expect(found.length, id).toBeGreaterThanOrEqual(4);
                expect(lines(found), id).toBe(1);
                expect(Math.min(...found.map((b) => b.left)), id).toBeGreaterThanOrEqual(16);
                expect(Math.max(...found.map((b) => b.right)), id).toBeLessThanOrEqual(width - 16);
                // WCAG 2.5.8: the middles of two targets are 24px apart or more.
                for (let i = 1; i < found.length; i++) expect((found[i].left + found[i].right - found[i - 1].left - found[i - 1].right) / 2, id).toBeGreaterThanOrEqual(24);
            }
        });
    }

    test(`a narrower button of a paginator is a circle where the preset draws one, and as tall as ever in Lux, in ${preset}`, async ({ page }) => {
        await open(page, preset, 390);
        const found = await boxes(page, 'pages');
        for (const b of found) {
            expect(b.width).toBeLessThan(36);
            if (preset === 'aura') expect(b.height).toBeCloseTo(b.width, 1);
            else expect(b.height).toBe(36);
        }
    });

    test(`page numbers of four digits are whole and inside a paginator on a phone, in ${preset}`, async ({ page }) => {
        await open(page, preset, 320);
        const found = await boxes(page, 'numbers');
        expect(found.filter((b) => b.cut)).toEqual([]);
        expect(Math.max(...found.map((b) => b.right))).toBeLessThanOrEqual(304);
    });

    test(`the report of a paginator stands over its page links on a phone, in the middle, in ${preset}`, async ({ page }) => {
        await open(page, preset, 390);
        const [report] = await boxes(page, 'report', '.p-paginator-current');
        const buttons = await boxes(page, 'report');
        expect(report.middle).toBeLessThan(buttons[0].middle - 10);
        expect((report.left + report.right) / 2).toBeCloseTo(195, 0);
        // Without page links there is room for both on a line.
        const [words] = await boxes(page, 'words', '.p-paginator-current');
        expect(words.middle).toBeCloseTo((await boxes(page, 'words'))[0].middle, 0);
    });

    test(`the buttons of a paginator keep their size on a wider screen, in ${preset}`, async ({ page }) => {
        await open(page, preset, 800);
        const token = await page.evaluate(() => {
            const probe = document.querySelector('main')!.appendChild(document.createElement('div'));
            probe.style.cssText = 'width: var(--p-paginator-nav-button-width); height: var(--p-paginator-nav-button-height)';
            const { width, height } = probe.getBoundingClientRect();
            probe.remove();
            return { width, height };
        });
        for (const id of ['pages', 'rows', 'report', 'few', 'words', 'table'])
            for (const b of await boxes(page, id)) expect({ width: b.width, height: b.height }, id).toEqual(token);
    });
}
