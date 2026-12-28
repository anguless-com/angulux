import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * A paginator of Lux is one height, whatever stands in it.
 *
 * Its buttons are 36px, and the select of rows per page was as tall as a field of a form: 39px, and 42 under a
 * finger. A table with that select ended in a paginator 3px taller than the one beside it, 6 on a phone, and
 * the select reached over the buttons of its own line.
 *
 * The page is apps/verify/src/lux-paginator.ts, whose fields and buttons take the line height of the page.
 */

const PRESETS = ['lux', 'compact', 'lux-large'];

async function open(browser: Browser, baseURL: string | undefined, preset: string, touch: boolean): Promise<Page> {
    const context = await browser.newContext({ baseURL, viewport: { width: 820, height: 1180 }, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
    const page = await context.newPage();
    await page.goto(`/lux-paginator?preset=${preset}`);
    await expect(page.locator('#table tbody tr')).toHaveCount(2);
    // The premise. Without it every reading below would be of a mouse.
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(touch);
    return page;
}

/** What is in a paginator: its height, and the height and the middle of each of its controls and of their words. */
const read = (page: Page, id: string) =>
    page.locator(`#${id}`).evaluate((el) => {
        const box = (e: Element | Range) => {
            const { top, height } = e.getBoundingClientRect();
            return { height, middle: top + height / 2 };
        };
        const words = (label: Element) => {
            const range = document.createRange();
            range.selectNodeContents(label);
            return box(range).middle;
        };
        return {
            height: el.getBoundingClientRect().height,
            buttons: [...el.querySelectorAll('button')].map(box),
            fields: [...el.querySelectorAll('.p-select, .p-inputnumber')].map(box),
            words: [...el.querySelectorAll('.p-select-label')].map(words)
        };
    });

for (const preset of PRESETS) {
    for (const touch of [false, true]) {
        test(`a paginator with a select or a field in it is as tall as one without, in ${preset}, under ${touch ? 'a finger' : 'a mouse'}`, async ({ browser, baseURL }) => {
            const page = await open(browser, baseURL, preset, touch);
            const plain = await read(page, 'pages');

            for (const [id, fields] of [['rows', 1], ['jump', 3]] as const) {
                const found = await read(page, id);
                const middle = found.buttons[0].middle;
                expect(found.fields, id).toHaveLength(fields);
                expect(Math.abs(found.height - plain.height), id).toBeLessThanOrEqual(0.5);
                for (const field of found.fields) {
                    expect(Math.abs(field.height - found.buttons[0].height), id).toBeLessThanOrEqual(0.5);
                    expect(Math.abs(field.middle - middle), id).toBeLessThanOrEqual(0.5);
                }
                for (const words of found.words) expect(Math.abs(words - middle), id).toBeLessThanOrEqual(1);
            }
            await page.context().close();
        });
    }
}
