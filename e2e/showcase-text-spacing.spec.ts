import { expect, test } from '@playwright/test';
import { hydrated } from './hydrated';

/**
 * Text spacing (WCAG 1.4.12) on the site's "On this page" list (apps/showcase/src/components/toc.ts).
 *
 * The criterion's test sets line height to 1.5, letter spacing to 0.12em and word spacing to 0.16em on
 * everything, and 2em after each paragraph. Nothing may be lost. The list used to cut every entry to one
 * line with an ellipsis. On the 54 pages, none of its 372 entries was cut at the spacing the site ships,
 * but at the test's spacing 8 were, two of them single names with no space to wrap at
 * (ColumnFilterFormElement, TTSelectableRowDblClick). These are the pages that hold those 8.
 */

const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

const PAGES = ['/', '/theming', '/icons', '/table', '/treetable'];

for (const path of PAGES) {
    test(`every "On this page" entry is whole at the WCAG text spacing: ${path}`, async ({ page }) => {
        await page.goto(path);
        await hydrated(page);

        const links = page.locator('agl-toc nav a');

        await expect(links.first()).toBeVisible();

        const cut = () => links.evaluateAll((all) => all.filter((a) => a.scrollWidth > a.clientWidth + 1).map((a) => a.textContent?.trim()));

        expect(await cut(), 'cut short at the spacing the site ships').toEqual([]);

        await page.addStyleTag({ content: SPACING });
        // The spacing has to reach the list, or the check below passes for nothing.
        await expect(links.first()).toHaveCSS('letter-spacing', /px/);

        await expect.poll(cut, { message: 'cut short at the WCAG 1.4.12 spacing' }).toEqual([]);
    });
}

/**
 * The same spacing on a 320px wide screen (the WCAG 1.4.10 reflow width). Round 31 measured every page there, in
 * Chromium and WebKit: two things on the module pages lost text. The headers of the output and slot tables, which have
 * no phone min-width, kept to one line: "Template slot" ran into "Description", and "Output" came out of its column.
 * The "Copy as Markdown" button, 28px high whatever its label needed, let its two-line label out of its border.
 */
test.describe('at 320px wide', () => {
    test.use({ viewport: { width: 320, height: 568 } });

    test('the output and slot table headers and the Copy as Markdown button keep their text at the WCAG text spacing', async ({ page }) => {
        // Checkbox has all three, and a module name long enough to put the button's label on two lines (on /button it
        // stays on one).
        await page.goto('/checkbox');
        await hydrated(page);

        const header = page.locator('th', { hasText: 'Template slot' });
        const output = page.locator('th', { hasText: /^Output$/ });
        const copy = page.getByRole('button', { name: 'Copy as Markdown' });

        await expect(header).toBeAttached();
        await expect(copy).toBeVisible();

        // How far the element's text reaches past the element's own box, in whole pixels, on any side.
        const spill = (el: typeof header) =>
            el.evaluate((e) => {
                const range = document.createRange();
                range.selectNodeContents(e);
                const t = range.getBoundingClientRect();
                const b = e.getBoundingClientRect();
                return Math.max(0, Math.round(t.right - b.right), Math.round(b.left - t.left), Math.round(t.bottom - b.bottom), Math.round(b.top - t.top));
            });

        await expect(output).toBeAttached();
        // Lines of text in a header: "Output" is one word, and wrapping it would break it inside the word.
        const lines = (el: typeof header) =>
            el.evaluate((e) => {
                const range = document.createRange();
                range.selectNodeContents(e);
                return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
            });

        expect(await spill(header), 'the slot header as the site ships').toBe(0);
        expect(await spill(output), 'the output header as the site ships').toBe(0);
        expect(await spill(copy), 'the button as the site ships').toBe(0);

        await page.addStyleTag({ content: SPACING });
        await expect(header).toHaveCSS('letter-spacing', /px/);

        await expect.poll(() => spill(header), { message: 'the slot header at the WCAG 1.4.12 spacing' }).toBe(0);
        await expect.poll(() => spill(output), { message: 'the output header at the WCAG 1.4.12 spacing' }).toBe(0);
        expect(await lines(output), '"Output" kept whole at the WCAG 1.4.12 spacing').toBe(1);
        await expect.poll(() => spill(copy), { message: 'the button at the WCAG 1.4.12 spacing' }).toBe(0);
    });
});
