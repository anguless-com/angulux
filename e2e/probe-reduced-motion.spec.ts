import { expect, test, type Page } from '@playwright/test';

/**
 * Decorative motion stops when the user asks for reduced motion (prefers-reduced-motion, WCAG 2.3.3). Overlays already
 * did: the motion package skips their enter and leave animations then. A browser probe of every route of a consumer app,
 * with each control clicked, found four things that still moved, all of them plain CSS: the skeleton shimmer, the tab
 * list's active bar sliding to the picked tab, the progress bar growing to a new value, and the click ripple. The scene
 * is apps/verify/src/reduced-motion.ts.
 *
 * Every test runs with both preferences, so a check that cannot see the motion fails with no-preference instead of
 * passing for nothing under reduce.
 */

type Started = { kind: string; name: string; cls: string };

const MODES = [
    { mode: 'no-preference', moves: true },
    { mode: 'reduce', moves: false }
] as const;

async function open(page: Page, mode: 'reduce' | 'no-preference'): Promise<void> {
    await page.emulateMedia({ reducedMotion: mode });
    // Every animation and transition that starts, from the first frame.
    await page.addInitScript(() => {
        const started: Started[] = [];
        (window as unknown as { started: Started[] }).started = started;
        const cls = (e: Event) => String((e.target as Element).getAttribute('class') ?? '');
        document.addEventListener('animationstart', (e) => started.push({ kind: 'animation', name: e.animationName, cls: cls(e) }), true);
        document.addEventListener('transitionrun', (e) => started.push({ kind: 'transition', name: e.propertyName, cls: cls(e) }), true);
    });
    await page.goto('/reduced-motion');
    await expect(page.locator('#advance')).toBeVisible();
}

const started = (page: Page, cls: string) => page.evaluate((c) => (window as unknown as { started: Started[] }).started.filter((s) => s.cls.split(' ').includes(c)), cls);

// Two frames: a transition or animation that a change starts has been created by then.
const frames = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

for (const { mode, moves } of MODES) {
    test.describe(`prefers-reduced-motion: ${mode}`, () => {
        test(`the skeleton shimmer ${moves ? 'runs' : 'is still'}`, async ({ page }) => {
            await open(page, mode);
            const name = () => page.locator('#skeleton').evaluate((el) => getComputedStyle(el, '::after').animationName);

            expect(await name()).toBe(moves ? 'p-skeleton-animation' : 'none');
        });

        test(`the tab list's active bar ${moves ? 'slides' : 'jumps'} to the picked tab`, async ({ page }) => {
            await open(page, mode);
            const tab = page.getByRole('tab', { name: 'The second tab' });
            const bar = page.locator('agl-tablist [data-pc-section="activebar"]');

            await tab.click();
            await expect(tab).toHaveAttribute('aria-selected', 'true');
            // The bar ends under the picked tab either way.
            await expect.poll(async () => Math.round((await bar.boundingBox())!.x - (await tab.boundingBox())!.x)).toBe(0);
            await frames(page);

            const moved = await started(page, 'p-tablist-active-bar');

            if (moves) expect(moved.map((s) => s.name)).toContain('left');
            else expect(moved).toEqual([]);
        });

        test(`the progress bar ${moves ? 'grows' : 'jumps'} to a new value`, async ({ page }) => {
            await open(page, mode);
            const fill = page.locator('#progress [data-pc-section="value"]');
            const track = page.locator('#progress');

            await page.locator('#advance').click();
            await expect(track).toHaveAttribute('aria-valuenow', '80');
            await expect.poll(async () => Math.round(((await fill.boundingBox())!.width / (await track.boundingBox())!.width) * 100)).toBe(80);
            await frames(page);

            const moved = await started(page, 'p-progressbar-value');

            if (moves) expect(moved.map((s) => s.name)).toContain('width');
            else expect(moved).toEqual([]);
        });

        test(`a click ${moves ? 'ripples' : 'does not ripple'}`, async ({ page }) => {
            await open(page, mode);
            const area = page.locator('#ripple');

            // The directive adds its ink element whichever the preference.
            await expect(area.locator('[data-p-ink]')).toHaveCount(1);
            await area.click();
            await frames(page);

            if (moves) await expect.poll(async () => (await started(page, 'p-ink')).map((s) => s.name)).toContain('ripple');
            else expect(await started(page, 'p-ink')).toEqual([]);
        });
    });
}
