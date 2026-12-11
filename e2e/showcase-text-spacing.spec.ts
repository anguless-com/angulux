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
