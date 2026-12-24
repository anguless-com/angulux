import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A control marked invalid stays marked while the pointer is over it.
 *
 * The colour of the border is the only mark of an invalid text field, select, checkbox, radio button
 * or switch. The style sheet of each named the hover colour in a rule that outweighed the invalid one,
 * so the mark went the moment a person moved the pointer to the field to correct it. It applies to
 * every preset, as the rules are in the base styles.
 *
 * The page is apps/verify/src/lux-shape.ts, whose last row binds one of each to `[invalid]`.
 */

/** The element that carries the border, for each control of the row. */
const MARKED: Record<string, string> = {
    'text field': '#inv-text',
    'text area': '#inv-area',
    select: '#inv-select',
    'multi select': '#inv-multi',
    checkbox: '#inv-check .p-checkbox-box',
    'radio button': '#inv-radio .p-radiobutton-box',
    switch: '#inv-switch .p-toggleswitch-slider'
};

const border = (box: Locator): Promise<string> => box.evaluate((el) => getComputedStyle(el).borderTopColor);

/** The colours of a border change over a transition: wait for every one on the element to end. */
const settled = (box: Locator): Promise<void> => box.evaluate(async (el) => void (await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => undefined)))));

async function open(page: Page, preset: string): Promise<void> {
    await page.goto(`/lux-shape?preset=${preset}`);
    await expect(page.locator('.p-datatable tbody tr')).toHaveCount(5);
    await page.locator('#invalid-marks').scrollIntoViewIfNeeded();
}

for (const preset of ['aura', 'lux']) {
    test(`invalid mark (${preset}) — the border of an invalid control keeps its colour under the pointer`, async ({ page }) => {
        await open(page, preset);
        // What an ordinary field of this preset shows under the pointer, to tell the two apart.
        const plain = page.locator('#name');
        await plain.hover();
        await settled(plain);
        const hovered = await border(plain);

        for (const [name, selector] of Object.entries(MARKED)) {
            const box = page.locator(selector);
            await page.mouse.move(0, 0);
            await settled(box);
            const marked = await border(box);
            expect(marked, `${name}: the invalid colour is not the hover colour of a field`).not.toBe(hovered);

            await page.locator(selector.split(' ')[0]).hover();
            // Long enough for a transition to have started, had the colour changed.
            await page.waitForTimeout(100);
            await settled(box);
            expect(await border(box), `${name} under the pointer`).toBe(marked);
        }
    });

    test(`invalid mark (${preset}) — a focused invalid field shows the focus colour, as before`, async ({ page }) => {
        await open(page, preset);
        for (const selector of ['#inv-text', '#inv-area']) {
            const box = page.locator(selector);
            await settled(box);
            const marked = await border(box);
            await box.focus();
            await page.waitForTimeout(100);
            await settled(box);
            expect(await border(box), `${selector} with focus`).not.toBe(marked);
        }
    });
}
