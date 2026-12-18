import { expect, test } from '@playwright/test';
import { hydrated } from './hydrated';

/**
 * The case that kept the showcase's demos out of hydration until the library was fixed: hydrated,
 * the inline DatePicker kept its prerendered calendar in the DOM and left it hidden, because
 * `agl-motion` wrote its hide into the server HTML and restored it as the element's own display.
 * The demos are hydrated now (`apps/showcase/src/components/demo-host.ts`), and
 * `e2e/showcase-hydration.spec.ts` compares every demo with its client-only render.
 *
 * Proven to fail: on the library before that fix, the calendar is not visible and this test is red.
 *
 * What hydration was turned on FOR — no layout jump, no second render — is not asserted here.
 * It was tried, and on the development server this gate runs against, the old two-pass render
 * finishes inside one frame and records no shift at all: the assertion passed on the unfixed
 * code. That check lives where it has teeth, against the production build under throttling:
 * `node tools/measure-load.mjs --check`.
 */
test('/datepicker — the inline calendar is on screen after the page has hydrated', async ({ page }) => {
    await page.goto('/datepicker');
    await page.waitForLoadState('networkidle');
    await hydrated(page);
    await expect(page.locator('.p-datepicker-select-month:visible').first()).toBeVisible();
});

/**
 * The page as the server sends it, before any script runs, already names SplitButton's buttons.
 * The main one is an `aglButton`, and the directive made its icon and label in the browser only:
 * the server sent it empty, with no accessible name, 67 x 34 px, and it grew to 103 x 44 px as the
 * page hydrated (`/splitbutton` CLS 0.044 on the production build, slow 4G and 4x CPU).
 *
 * Proven to fail: on the library before the fix, the first button is empty and has no name.
 */
test('/splitbutton — the server render already carries the label of each main button', async ({ page }) => {
    await page.route(/\.js(\?.*)?$/, (route) => route.abort());
    await page.goto('/splitbutton');

    const buttons = page.locator('.p-splitbutton-button');

    await expect(buttons.first()).toHaveText('Save');
    await expect(buttons.first()).toHaveAccessibleName('Save');
    expect(await buttons.count()).toBeGreaterThan(1);
    for (const button of await buttons.all()) await expect(button).toHaveAccessibleName(/\S/);
});

/**
 * The wait every showcase spec leans on must be able to fail. With the application's scripts
 * kept from loading, the page is the server's render and nothing more: it looks complete, and
 * the markers Angular removes as it takes each view over are all still there.
 */
test('the hydration wait can fail: a page whose scripts never load is not taken over', async ({ page }) => {
    await page.route(/\.js(\?.*)?$/, (route) => route.abort());
    await page.goto('/datepicker');

    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.locator('[ngh]').count()).toBeGreaterThan(0);
    await expect(hydrated(page, 3_000)).rejects.toThrow(/never took the server-rendered page over/);
});

/**
 * A server renders requests at the same time, each into a document of its own. Which stylesheets
 * a document already has was kept in module-level registries shared by all of them, so one render
 * cleared the marks, or set them, while another was writing, and that page went out with only the
 * theme's global stylesheet. Measured on the development server: six requests for "/" one at a
 * time carried 35 stylesheets each; six at once carried 35, 1, 1, 1, 1 and 34. The preview on "/"
 * hydrates only on hover, so its buttons stayed unstyled, 18px tall, and axe's target-size rule
 * failed on them whenever the sweep ran beside another worker.
 */
test('server renders made at the same time each carry the stylesheets of the components they render', async ({ request }) => {
    const stylesheets = async () => ((await (await request.get('/')).text()).match(/data-angulux-style-id="[^"]*"/g) ?? []).length;

    const alone = await stylesheets();
    expect(alone, 'a render on its own carries the component stylesheets').toBeGreaterThan(20);

    const together = await Promise.all(Array.from({ length: 6 }, stylesheets));
    expect(together).toEqual(Array.from({ length: 6 }, () => alone));
});
