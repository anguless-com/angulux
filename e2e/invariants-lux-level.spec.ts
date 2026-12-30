import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * What stands beside a line of words is level with it in Lux.
 *
 * What a sweep of the showcase measured, in 14px type on lines of 21px:
 *
 * - A message with a close button was 44px tall beside messages of 37: the button, 28px, was taller than the
 *   line and added to it. A simple one, which has no padding, was 28px beside 21.
 * - The marker of a timeline stood 1.5px above the middle of the words. In a horizontal one it was 16.7px
 *   wide and 18px tall: it gave way to the line beside it.
 * - The icon of a toast stood 1.5px above the middle of its first line.
 * - The checkbox and the radio button of a table stood 1.5px under the middle of the words of the row.
 * - The toggler and the checkbox of a row of a tree stood 1.8px under the middle of the words, and the filter
 *   button of a header 1.7px.
 * - The caption and the summary of a table in Lux Compact started 4px after the words of the first column.
 *
 * Nothing is compared with a number of pixels but the tolerance. The page is apps/verify/src/lux-level.ts.
 */

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

const box = (el: Locator): Promise<Box> =>
    el.evaluate((e) => {
        const { left, right, top, bottom } = e.getBoundingClientRect();
        return { left, right, top, bottom };
    });

/** The box of the first line of words in an element. */
const words = (el: Locator): Promise<Box> =>
    el.evaluate((e) => {
        const text = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while (text.nextNode()) {
            const node = text.currentNode as Text;
            if (!node.data.trim()) continue;
            const range = document.createRange();
            range.setStart(node, node.data.search(/\S/));
            range.setEnd(node, node.data.trimEnd().length);
            const { left, right, top, bottom } = range.getClientRects()[0];
            return { left, right, top, bottom };
        }
        throw new Error('no words in the element');
    });

const middle = ({ top, bottom }: Box): number => (top + bottom) / 2;
const height = ({ top, bottom }: Box): number => bottom - top;

async function open(page: Page, preset = 'lux'): Promise<void> {
    await page.goto(`/lux-level?preset=${preset}`);
    await expect(page.locator('#tree tbody td')).toBeVisible();
    // A message opens to its height.
    await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
}

test('a message with a close button is as tall as one without, in every size', async ({ page }) => {
    await open(page);

    for (const size of ['default', 'small', 'large']) {
        const closable = page.locator(`.closable.${size}`);
        const message = await box(closable);
        const button = await box(closable.getByRole('button'));

        expect(Math.abs(height(message) - height(await box(page.locator(`.plain.${size}`)))), size).toBeLessThanOrEqual(0.5);
        // The button stays inside the message, and stays a target a pointer can hit (WCAG 2.5.8 asks for 24px).
        expect(button.top, size).toBeGreaterThanOrEqual(message.top);
        expect(button.bottom, size).toBeLessThanOrEqual(message.bottom);
        expect(button.right, size).toBeLessThanOrEqual(message.right);
        expect(height(button), size).toBeGreaterThanOrEqual(24);
    }
});

test('the cross of a message ends as far from the edge as its words start', async ({ page }) => {
    await open(page);
    const closable = page.locator('.closable.default');
    const message = await box(closable);

    expect(Math.abs(message.right - (await box(closable.locator('button svg'))).right - ((await words(closable)).left - message.left))).toBeLessThanOrEqual(1);
});

test('a simple message with a close button is as tall as one without, in every size', async ({ page }) => {
    await open(page);

    for (const size of ['default', 'small', 'large']) {
        const message = await box(page.locator(`.simple-closable.${size}`));
        const button = await box(page.locator(`.simple-closable.${size}`).getByRole('button'));

        expect(Math.abs(height(message) - height(await box(page.locator(`.words-only.${size}`)))), size).toBeLessThanOrEqual(0.5);
        // It has no padding for the button to stand in: a target of 24px reaches over and under it alike, by less than the space between two fields.
        expect(height(button), size).toBeGreaterThanOrEqual(24);
        expect(Math.abs(middle(button) - middle(message)), size).toBeLessThanOrEqual(0.5);
        expect(message.top - button.top, size).toBeLessThanOrEqual(3);
        expect(button.right, size).toBeLessThanOrEqual(message.right);
    }
});

test('the marker of a timeline is level with the words of its event, and the line reaches the next marker', async ({ page }) => {
    await open(page);
    const events = page.locator('#vertical .p-timeline-event');
    await expect(events).toHaveCount(4);

    for (let i = 0; i < 4; i++) {
        const marker = await box(events.nth(i).locator('.p-timeline-event-marker'));
        expect(Math.abs(middle(marker) - middle(await words(events.nth(i).locator('.p-timeline-event-content')))), `event ${i}`).toBeLessThanOrEqual(0.75);
        if (i === 0) continue;
        const line = await box(events.nth(i - 1).locator('.p-timeline-event-connector'));
        expect(Math.abs(marker.top - line.bottom), `the line before event ${i}`).toBeLessThanOrEqual(0.5);
    }
});

test('the markers of a horizontal timeline are round', async ({ page }) => {
    await open(page);

    for (const marker of await page.locator('#horizontal .p-timeline-event-marker').all()) {
        const { left, right, top, bottom } = await box(marker);
        expect(Math.abs(right - left - (bottom - top))).toBeLessThanOrEqual(0.1);
    }
});

for (const type of ['14px', '16px']) {
    test(`the first line of a toast is level with its icon, on a page of ${type}`, async ({ page }) => {
        await open(page);
        await page.locator('main').evaluate((main, size) => (main.style.fontSize = size), type);
        await page.locator('#notify button').click();
        const toast = page.locator('.p-toast-message');
        await expect(toast).toBeVisible();
        expect(await toast.evaluate((el) => getComputedStyle(el).fontSize)).toBe(type);
        // It slides in. The two are read together, once it has stopped.
        await expect.poll(() => toast.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);

        expect(Math.abs(middle(await box(toast.locator('.p-toast-message-icon'))) - middle(await words(toast.locator('.p-toast-summary'))))).toBeLessThanOrEqual(0.75);
    });
}

test('the checkbox and the radio button of a table are level with the words of the row', async ({ page }) => {
    await open(page);
    const rows = [...(await page.locator('#checkboxes tr').all()), ...(await page.locator('#radios tbody tr').all())];
    expect(rows).toHaveLength(5);

    for (const row of rows) {
        const mark = await box(row.locator('.p-checkbox, .p-radiobutton').first());
        expect(Math.abs(middle(mark) - middle(await words(row)))).toBeLessThanOrEqual(0.75);
    }
});

for (const type of ['14px', '16px']) {
    test(`the toggler and the checkbox of a tree are level with the words of the row, on a page of ${type}`, async ({ page }) => {
        await open(page);
        await page.locator('main').evaluate((main, size) => (main.style.fontSize = size), type);
        const rows = await page.locator('#marks tbody > tr').all();
        expect(rows).toHaveLength(3);

        for (const row of rows) {
            const [name, size] = await row.locator('td').all();
            // Words in a span, as the first column has them, stand on the same line as the others.
            const line = middle(await words(size));
            expect(Math.abs(middle(await words(name)) - line)).toBeLessThanOrEqual(0.5);
            for (const mark of await row.locator('.p-treetable-toggler, .p-checkbox').all()) {
                expect(Math.abs(middle(await box(mark)) - line)).toBeLessThanOrEqual(0.75);
            }
        }
        expect(Math.abs(middle(await box(page.locator('#marks thead .p-checkbox'))) - middle(await words(page.locator('#marks thead th').last())))).toBeLessThanOrEqual(0.75);
    });
}

test('a checkbox the application lays out in a cell stays where the application puts it', async ({ page }) => {
    await open(page);

    for (const own of await page.locator('#radios .own').all()) {
        expect(Math.abs(middle(await box(own.locator('.p-checkbox'))) - middle(await words(own)))).toBeLessThanOrEqual(0.5);
    }
});

for (const preset of ['lux', 'compact']) {
    test(`the caption and the summary of a table start where the words of its columns do, in ${preset}`, async ({ page }) => {
        await open(page, preset);

        for (const [id, part] of [
            ['radios', 'datatable'],
            ['tree', 'treetable']
        ]) {
            const column = (await words(page.locator(`#${id} thead th`).first())).left;
            for (const edge of ['header', 'footer']) {
                expect(Math.abs((await words(page.locator(`#${id} .p-${part}-${edge}`))).left - column), `${id} ${edge}`).toBeLessThanOrEqual(0.5);
            }
        }
    });
}
