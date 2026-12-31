import { expect, test, type Page } from '@playwright/test';
import { hydrated } from './hydrated';
import { showcaseModules } from './showcase-pages';

/**
 * An application rendered on the server hydrates the angulux components in it: Angular keeps the
 * server's DOM and attaches to it instead of building it again. A component that finishes its DOM
 * in a lifecycle hook can come out of that different from the DOM it builds in a browser alone,
 * and nothing reports it. `agl-motion` did: it wrote its hide into the server HTML, read that back
 * as the element's own display once hydrated, and restored it on every enter, so an inline
 * DatePicker stayed hidden and a popup one never opened.
 *
 * So every demo is rendered twice: by the server and then hydrated, and by the client alone after
 * the router has navigated to its page from another one. Both must give the same DOM: tag,
 * classes, role, and whether each element is displayed. Text is left out on purpose (a demo may
 * print the time).
 *
 * Proven to fail: on the library before the `agl-motion` fix, /datepicker is red here (the inline
 * calendar is displayed when the client renders it and not when it is hydrated).
 */

const PAGE_READY_MS = 30_000;

test.describe.configure({ timeout: 3 * PAGE_READY_MS });

/** Tag, classes, role and display of every element in every demo, in document order. */
const demoShapes = (page: Page) =>
    page.locator('agl-demo-host').evaluateAll((hosts) =>
        hosts.map((host) =>
            [...host.querySelectorAll('*')].map((element) => {
                const classes = [...element.classList].filter((name) => !name.startsWith('ng-')).sort().join('.');
                const role = element.getAttribute('role');
                const hidden = (element as HTMLElement).hidden || getComputedStyle(element).display === 'none';
                return `${element.tagName.toLowerCase()}.${classes}${role ? `[${role}]` : ''}${hidden ? ' (hidden)' : ''}`;
            })
        )
    );

/**
 * Waits for the sections, then for the demos to stand still: no finite animation (an enter, a fade)
 * running, and the same DOM in two readings half a second apart. No running animation alone was
 * not enough for a demo that changes on a timer: Table's lazy demo loads its rows 300 ms after it
 * starts and then fades its loading mask out, and a reading taken as the fade began kept the mask.
 */
async function settled(page: Page, sectionIds: string[]): Promise<void> {
    for (const id of sectionIds) {
        await expect(page.locator(`#${id}`)).toBeVisible({ timeout: PAGE_READY_MS });
    }
    let previous = '';
    await expect
        .poll(
            async () => {
                const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length);
                const shapes = JSON.stringify(await demoShapes(page));
                const still = running === 0 && shapes === previous;
                previous = shapes;
                return still;
            },
            { message: 'the demos never stood still', intervals: [500], timeout: PAGE_READY_MS }
        )
        .toBe(true);
}

for (const { module, sectionIds } of showcaseModules()) {
    test(`/${module}: every demo, hydrated, is the DOM the client renders on its own`, async ({ page }) => {
        await page.goto(`/${module}`);
        await hydrated(page, PAGE_READY_MS);
        await settled(page, sectionIds);
        const fromServer = await demoShapes(page);

        await page.goto('/getting-started');
        await hydrated(page, PAGE_READY_MS);
        await page.locator(`a[href="/${module}"]`).first().click();
        await expect(page).toHaveURL(new RegExp(`/${module}$`));
        await settled(page, sectionIds);
        const fromClient = await demoShapes(page);

        expect(fromServer.length, 'the page has no demo').toBeGreaterThan(0);
        expect(fromServer).toEqual(fromClient);
    });
}

/**
 * The first shape alone was not enough: a panel of an accordion that the server rendered closed is closed
 * in both. `agl-motion` had kept the server's hide as the element's own style and put it back on every
 * enter, so the header said "expanded" and nothing was shown.
 */
test('/accordion: a panel that the server rendered closed opens', async ({ page }) => {
    await page.goto('/accordion');
    await hydrated(page, PAGE_READY_MS);
    const demo = page.locator('agl-accordion-basic-doc');
    const words = demo.getByText('Within 30 days, in its own box.');
    await expect(words).toBeHidden();

    await demo.getByRole('button', { name: 'How do I send something back?' }).click();
    await expect(words).toBeVisible();
    await demo.getByRole('button', { name: 'How do I send something back?' }).click();
    await expect(words).toBeHidden();
});

/** The other way in, `[aglMotion]`, did not hide on the server: a closed panel was drawn open until the page was hydrated. */
test('/panel: a panel that begins closed is closed in the HTML, and opens', async ({ page, request }) => {
    const html = await (await request.get('/panel')).text();
    expect(html).toMatch(/<div[^>]*data-p-ssr-hidden[^>]*style="[^"]*display: ?none/);

    await page.goto('/panel');
    await hydrated(page, PAGE_READY_MS);
    const demo = page.locator('agl-panel-toggleable-doc');
    const words = demo.locator('agl-panel').getByText('The same as the shipping address.');
    await expect(words).toBeHidden();

    await demo.getByRole('button', { name: 'Billing address' }).click();
    await expect(words).toBeVisible();
    await demo.getByRole('button', { name: 'Billing address' }).click();
    await expect(words).toBeHidden();
});
