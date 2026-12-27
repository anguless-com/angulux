import { expect, test } from '@playwright/test';

/**
 * A drawer has one line, on the side of the page.
 *
 * It had a band of 3px along each edge of the screen it lies against, in every preset: its rules set the
 * style of a border and the width of one side, 1px, and the width of the others was the browser's own. A
 * drawer over the whole screen was framed by it. An application whose reset takes every border away never
 * saw it, and this app has none.
 *
 * The page is apps/verify/src/lux-layers.ts.
 */
for (const preset of ['aura', 'lux']) {
    for (const [side, borders] of [
        ['left', '0px 1px 0px 0px'],
        ['right', '0px 0px 0px 1px'],
        ['top', '0px 0px 1px 0px'],
        ['bottom', '1px 0px 0px 0px'],
        ['full', '0px 0px 0px 0px']
    ]) {
        test(`a drawer ${side === 'full' ? 'over the whole screen has no line around it' : `on the ${side} has a line on the side of the page alone`}, in ${preset}`, async ({ page }) => {
            await page.goto(`/lux-layers?view=drawer&side=${side}&preset=${preset}`);
            const drawer = page.locator('.p-drawer');
            await expect(drawer).toBeVisible();

            expect(
                await drawer.evaluate((el) => {
                    const { borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth } = getComputedStyle(el);
                    return [borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth].join(' ');
                })
            ).toBe(borders);
        });
    }
}
