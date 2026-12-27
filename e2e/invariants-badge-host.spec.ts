import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A badge pinned to something with aglBadge is the same badge whatever it is pinned to, in every preset.
 *
 * What was measured before:
 *
 * - On an icon it inherited the icon font, which has no digits: the browser drew the number in Times.
 * - On a button it was 16px, the size of the badge a button has inside its label, where it is 24px on
 *   anything else. A dot was 16px too, and `badgeSize` changed the type but not the badge.
 * - `badgeSize` was read once: a new value changed nothing.
 * - Where a line runs from right to left it stood inside its host, a whole half of its width from the corner.
 *
 * Nothing is compared with a number of pixels but the tolerance. The page is apps/verify/src/lux-badge.ts.
 */

const PRESETS = ['lux', 'aura'] as const;

const size = (el: Locator): Promise<{ width: number; height: number; type: string }> =>
    el.evaluate((e) => {
        const { width, height } = e.getBoundingClientRect();
        return { width, height, type: getComputedStyle(e).fontSize };
    });

/** How far the centre of the badge is from the corner of its host at the end of the line, in pixels. */
const fromCorner = (badge: Locator): Promise<{ x: number; y: number }> =>
    badge.evaluate((e) => {
        const own = e.getBoundingClientRect();
        const host = e.parentElement!.getBoundingClientRect();
        const end = getComputedStyle(e).direction === 'rtl' ? host.left : host.right;
        return { x: Math.abs((own.left + own.right) / 2 - end), y: Math.abs((own.top + own.bottom) / 2 - host.top) };
    });

const font = (el: Locator): Promise<string> => el.evaluate((e) => getComputedStyle(e).fontFamily);

async function open(page: Page, preset: string): Promise<void> {
    await page.goto(`/lux-badge?preset=${preset}`);
    await expect(page.locator('#rtl-icon .p-badge')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
}

for (const preset of PRESETS) {
    test.describe(preset, () => {
        test('the number of a badge on an icon is set in the font of the page, and the icon keeps its own', async ({ page }) => {
            await open(page, preset);

            const text = await font(page.locator('main'));
            for (const icon of ['#icon', '#icon-fixed', '#rtl-icon']) {
                expect(await font(page.locator(`${icon} .p-badge`)), icon).toBe(text);
                expect(await font(page.locator(icon)), icon).toBe('glyphs');
            }
            // What the application says of the badge itself stands, and so does the font of a host that is no icon.
            expect(await font(page.locator('#icon-own .p-badge'))).toBe('monospace');
            expect(await font(page.locator('#words-own .p-badge'))).toBe('monospace');
        });

        test('an icon with a badge is where the same icon is without one', async ({ page }) => {
            await open(page, preset);

            for (const [badged, bare] of [
                ['#icon', '#icon-plain'],
                ['#icon-dot', '#icon-plain'],
                ['#icon-fixed', '#icon-fixed-plain']
            ]) {
                const [a, b] = await Promise.all([page.locator(badged).boundingBox(), page.locator(bare).boundingBox()]);
                expect({ y: a!.y, width: a!.width, height: a!.height }, badged).toEqual({ y: b!.y, width: b!.width, height: b!.height });
            }
        });

        test('a badge on a button is as large as on anything else, in every size', async ({ page }) => {
            await open(page, preset);

            for (const kind of ['default', 'small', 'large', 'xlarge', 'dot', 'long']) {
                const onPlain = await size(page.locator(`#sizes-plain .${kind} .p-badge`));
                const onButton = await size(page.locator(`#sizes-button .${kind} .p-badge`));
                expect(onButton.type, kind).toBe(onPlain.type);
                expect(onButton.height, kind).toBeCloseTo(onPlain.height, 1);
                expect(onButton.width, kind).toBeCloseTo(onPlain.width, 1);
            }
            const plain = await size(page.locator('#plain .p-badge'));
            for (const host of ['#button', '#directive', '#button-icon', '#toggle', '#avatar']) {
                expect(await size(page.locator(`${host} .p-badge`)), host).toEqual(plain);
            }
        });

        test('the badge a button has inside its label keeps the size of the button', async ({ page }) => {
            await open(page, preset);

            const own = page.locator('#own .p-badge');
            const token = await own.evaluate((e) => {
                const probe = e.parentElement!.appendChild(document.createElement('span'));
                probe.style.cssText = 'position: absolute; height: var(--p-button-badge-size)';
                const { height } = probe.getBoundingClientRect();
                probe.remove();
                return height;
            });
            expect(token).toBeGreaterThan(0);
            expect((await size(own)).height).toBeCloseTo(token, 1);
        });

        test('a badge takes a new size when it is given one', async ({ page }) => {
            await open(page, preset);

            const badge = page.locator('#changing-host .p-badge');
            for (const kind of ['small', 'large', 'xlarge', 'default']) {
                await page.getByRole('button', { name: kind, exact: true }).click();
                const wanted = await size(page.locator(`#sizes-plain .${kind} .p-badge`));
                await expect.poll(() => size(badge), kind).toEqual(wanted);
            }
        });

        test('a badge is on the corner at the end of the line, in both directions', async ({ page }) => {
            await open(page, preset);

            for (const host of ['#icon', '#button', '#toggle', '#avatar', '#plain', '#rtl-icon', '#rtl-button']) {
                const { x, y } = await fromCorner(page.locator(`${host} .p-badge`));
                // The border of a button or a toggle button: the badge is on the corner inside it.
                expect(x, host).toBeLessThanOrEqual(1.1);
                expect(y, host).toBeLessThanOrEqual(1.1);
            }
        });

        test('the next button does not cover the badge of a button', async ({ page }) => {
            await open(page, preset);

            await page.locator('#near').scrollIntoViewIfNeeded();
            const covered = await page.locator('#near .p-badge').evaluate((e) => {
                const { x, y, width, height } = e.getBoundingClientRect();
                return [0.25, 0.5, 0.75].flatMap((down) => [0.1, 0.5, 0.9].map((over) => [over, down] as const)).filter(([over, down]) => {
                    const inside = Math.hypot((over - 0.5) * width, (down - 0.5) * height) < width / 2 - 1;
                    return inside && document.elementFromPoint(x + over * width, y + down * height) !== e;
                });
            });
            expect(covered).toEqual([]);
        });

        test('the badge of a button in a row goes under the header of the table that scrolls over it', async ({ page }) => {
            await open(page, preset);

            await page.locator('#rows').scrollIntoViewIfNeeded();
            const over = await page.locator('#rows').evaluate(async (table) => {
                const badge = table.querySelector('.p-badge')!;
                const head = table.querySelector('thead')!;
                const scroller = table.querySelector('.p-datatable-table-container')!;
                const middle = (el: Element) => {
                    const { x, y, width, height } = el.getBoundingClientRect();
                    return { x: x + width / 2, y: y + height / 2 };
                };
                scroller.scrollTop += middle(badge).y - middle(head).y;
                await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
                const { x, y } = middle(badge);
                return { apart: Math.abs(y - middle(head).y), inHead: head.contains(document.elementFromPoint(x, y)) };
            });
            expect(over.apart).toBeLessThanOrEqual(1);
            expect(over.inHead).toBe(true);
        });
    });
}
