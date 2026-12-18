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

/** Waits for the sections, then for every finite animation (an enter, a fade) to have ended. */
async function settled(page: Page, sectionIds: string[]): Promise<void> {
    for (const id of sectionIds) {
        await expect(page.locator(`#${id}`)).toBeVisible({ timeout: PAGE_READY_MS });
    }
    await expect
        .poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length), {
            message: 'an animation never ended'
        })
        .toBe(0);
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
