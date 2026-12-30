import { expect, test, type Page } from '@playwright/test';

/**
 * What a component writes in a native button or field is in the font of the page.
 *
 * A browser sets a native button and a native field in a font of its own (Arial in Chromium, 13.33px), and an
 * application that has a reset never sees it. In one that has none, the page numbers of a paginator, the month
 * and the year over a calendar, and what is typed in an editable select stood in that font, in every preset,
 * beside a button and a field that did take the one of the page.
 *
 * The page is apps/verify/src/lux-font.ts: Georgia in 17px, and no reset.
 */

async function open(page: Page, preset: string): Promise<void> {
    await page.goto(`/lux-font?preset=${preset}`);
    await expect(page.locator('#calendar .p-datepicker-select-month')).toBeVisible();
}

for (const preset of ['aura', 'lux', 'compact']) {
    test(`what a component writes in a native button or field is in the font of the page, in ${preset}`, async ({ page }) => {
        await open(page, preset);
        // The premise: each part is a native button or field with words in it, so an empty list cannot pass.
        for (const part of ['button.p-paginator-page', 'input.p-select-label', 'input.p-inputtext', 'textarea.p-textarea', 'button.p-button', 'button.p-datepicker-select-month', 'button.p-datepicker-select-year']) await expect(page.locator(part).first(), part).toBeVisible();
        const found = await page.locator('main :is(button, input, textarea)').evaluateAll((all) => all.filter((el) => el.getClientRects().length > 0).map((el) => ({ name: el.className, font: getComputedStyle(el).fontFamily })));

        expect(found.length).toBeGreaterThanOrEqual(20);
        expect(found.filter((f) => f.font !== 'Georgia, serif')).toEqual([]);
    });

    test(`page numbers and the title of a calendar are as large as the words around them, in ${preset}`, async ({ page }) => {
        await open(page, preset);
        for (const part of ['.p-paginator-current', '.p-paginator-page', '.p-datepicker-select-month', '.p-datepicker-select-year']) await expect(page.locator(part).first()).toHaveCSS('font-size', '17px');
        // What is typed in a select is as large as what is chosen in one.
        const chosen = await page.locator('#chosen .p-select-label').evaluate((el) => getComputedStyle(el).fontSize);
        await expect(page.locator('#typed input')).toHaveCSS('font-size', chosen);
        // And its line is as high: the field of the browser has a line of its own, and the select was 5px shorter.
        const [typed, picked] = await Promise.all(['#typed', '#chosen'].map((select) => page.locator(select).evaluate((el) => el.getBoundingClientRect().height)));
        expect(Math.abs(typed - picked)).toBeLessThanOrEqual(0.5);
    });
}
