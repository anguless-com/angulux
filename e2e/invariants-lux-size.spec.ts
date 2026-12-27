import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Controls of one size are one height in Lux, and what is in a layer keeps its place.
 *
 * What a sweep of the showcase measured, in 14px type on lines of 21px:
 *
 * - A small toggle button was 37.5px tall beside fields and buttons of 33.5, a large one 42 beside 46. In
 *   Lux Compact a toggle button and a select button of the default size were 39 beside 35: their padding was
 *   their own, and did not follow the one of a field.
 * - A button with an icon alone was 40px wide in every preset built on Lux, whatever its height. A round one
 *   is as tall as it is wide: 40px beside controls of 35 in Lux Compact.
 * - The box that chooses every option of a multi-select stood 4px before the column of the options' own.
 * - A dialog wider than a phone reached both edges of its screen.
 *
 * Heights are compared, never stated: the line of a control is the font's. The page is
 * apps/verify/src/lux-size.ts, whose fields and buttons take the line height of the page.
 */

const size = (el: Locator): Promise<{ width: number; height: number }> =>
    el.evaluate((e) => {
        const { width, height } = e.getBoundingClientRect();
        return { width, height };
    });

async function open(page: Page, preset = 'lux'): Promise<void> {
    await page.goto(`/lux-size?preset=${preset}`);
    await expect(page.locator('#large agl-selectButton')).toBeVisible();
}

/** The layer has stopped moving. */
const settled = (layer: Locator): Promise<void> => expect.poll(() => layer.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);

for (const preset of ['lux', 'compact', 'lux-large']) {
    for (const row of ['small', 'default', 'large']) {
        test(`every control of the ${row} size is as tall as a field, in ${preset}`, async ({ page }) => {
            await open(page, preset);
            const field = await size(page.locator(`#${row} > input.field`));
            const controls = page.locator(`#${row} :is(.p-select, .p-multiselect, .p-datepicker, .p-inputnumber, .p-password, .p-button, .p-splitbutton, .p-togglebutton, .p-selectbutton)`);
            const all = await controls.evaluateAll((list) => list.map((el) => ({ name: `${el.className} ${el.textContent!.trim()}`, height: el.getBoundingClientRect().height })));

            // Ten components (two of them buttons with an icon alone), and the buttons inside two of these.
            expect(all).toHaveLength(15);
            for (const { name, height } of all) expect(Math.abs(height - field.height), name).toBeLessThanOrEqual(0.5);
        });

        test(`a button with an icon alone is a square in the ${row} size, in ${preset}`, async ({ page }) => {
            await open(page, preset);
            const squares = await page.locator(`#${row} .square button`).all();

            expect(squares).toHaveLength(2);
            for (const button of squares) {
                const { width, height } = await size(button);
                expect(Math.abs(width - height)).toBeLessThanOrEqual(0.5);
            }
        });
    }
}

test('the box that chooses every option of a multi-select stands over the boxes of the options', async ({ page }) => {
    await open(page);
    await page.locator('#default .p-multiselect').click();
    const boxes = page.locator('.p-multiselect-overlay .p-checkbox');
    await expect(boxes).toHaveCount(4);
    await settled(page.locator('.p-multiselect-overlay'));
    const [all, ...options] = await boxes.evaluateAll((list) => list.map((el) => el.getBoundingClientRect().left));

    for (const option of options) expect(Math.abs(option - all)).toBeLessThanOrEqual(0.5);
});

test('a dialog wider than a phone stops 16px short of both edges of its screen, and a maximized one covers it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page);
    await page.locator('#open button').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await settled(dialog);
    const edges = () => dialog.evaluate((el) => [el.getBoundingClientRect().left, document.documentElement.clientWidth - el.getBoundingClientRect().right].map(Math.round));

    expect(await edges()).toEqual([16, 16]);
    // An application that wants the whole width says so in a rule of its own, however light.
    const rule = await page.addStyleTag({ content: 'div { max-width: none; }' });
    expect(await edges()).toEqual([0, 0]);
    await rule.evaluate((el) => (el as HTMLElement).remove());
    await dialog.getByRole('button', { name: 'Maximize' }).click();
    await expect.poll(edges).toEqual([0, 0]);
});
