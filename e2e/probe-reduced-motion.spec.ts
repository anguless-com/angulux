import { expect, test, type Page } from '@playwright/test';

/**
 * Decorative motion stops when the user asks for reduced motion (prefers-reduced-motion, WCAG 2.3.3). Overlays already
 * did: the motion package skips their enter and leave animations then. A browser probe of every route of a consumer app,
 * with each control clicked, found four things that still moved, all of them plain CSS: the skeleton shimmer, the tab
 * list's active bar sliding to the picked tab, the progress bar growing to a new value, and the click ripple. #534 brought
 * more: the meter of a password, the handle of a switch, the dot of a radio button, the icon of a submenu on a phone, a
 * message that unfolds, a tab list that scrolls to its next tabs, and a chart. Colours go on fading. The scene is
 * apps/verify/src/reduced-motion.ts, and tools/test/reduced-motion.test.mjs reads every stylesheet for a rule that has no
 * answer.
 *
 * Every test runs with both preferences, so a check that cannot see the motion fails with no-preference instead of
 * passing for nothing under reduce.
 */

type Started = { kind: string; name: string; cls: string; lasts: boolean };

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
        // An animation of 0s starts too, and ends in the same moment.
        const lasts = (e: AnimationEvent | TransitionEvent, kind: 'animation' | 'transition') => getComputedStyle(e.target as Element, e.pseudoElement || null)[`${kind}Duration`].split(', ').some((d) => parseFloat(d) > 0);
        document.addEventListener('animationstart', (e) => started.push({ kind: 'animation', name: e.animationName, cls: cls(e), lasts: lasts(e, 'animation') }), true);
        document.addEventListener('transitionrun', (e) => started.push({ kind: 'transition', name: e.propertyName, cls: cls(e), lasts: lasts(e, 'transition') }), true);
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
            const bar = page.locator('agl-tablist [data-pc-section="activebar"]').first();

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

        test(`the handle of a switch ${moves ? 'slides' : 'jumps'}, and its colour fades`, async ({ page }) => {
            await open(page, mode);
            const control = page.locator('#switch');
            const handle = control.locator('.p-toggleswitch-handle');
            const off = (await handle.boundingBox())!.x;

            await control.getByRole('switch').click();
            await expect(control.getByRole('switch')).toBeChecked();
            await expect.poll(async () => (await handle.boundingBox())!.x - off).toBeGreaterThan(10);
            await frames(page);

            const moved = (await started(page, 'p-toggleswitch-handle')).map((s) => s.name).filter((name) => /left|inset/.test(name));

            expect(moved.length > 0).toBe(moves);
            expect((await started(page, 'p-toggleswitch-slider')).map((s) => s.name)).toContain('background-color');
        });

        test(`the dot of a radio button ${moves ? 'grows' : 'is whole at once'}`, async ({ page }) => {
            await open(page, mode);
            const dot = page.locator('#radio .p-radiobutton-icon');

            await page.locator('#radio').getByRole('radio').click();
            await expect.poll(() => dot.evaluate((e) => e.getBoundingClientRect().width / (e as HTMLElement).offsetWidth)).toBe(1);
            await frames(page);

            const moved = (await started(page, 'p-radiobutton-icon')).map((s) => s.name);

            if (moves) expect(moved).toContain('transform');
            else expect(moved).not.toContain('transform');
        });

        test(`the meter of a password ${moves ? 'grows' : 'is as long as it should be at once'}`, async ({ page }) => {
            await open(page, mode);
            const meter = page.locator('.p-password-meter-label');
            const filled = () => meter.evaluate((e) => Math.round((e.getBoundingClientRect().width / e.parentElement!.getBoundingClientRect().width) * 100));

            // A weak password first: typed in one go, the panel can be drawn with the meter already full.
            await page.locator('#password input').pressSequentially('a');
            await expect(meter).toBeVisible();
            await expect.poll(filled).toBe(33);
            await frames(page);
            await page.locator('#password input').pressSequentially('A1!aaaaaaaa');
            await expect.poll(filled).toBe(100);
            await frames(page);

            const moved = (await started(page, 'p-password-meter-label')).map((s) => s.name);

            if (moves) expect(moved).toContain('width');
            else expect(moved).toEqual([]);
        });

        test(`the icon of a submenu ${moves ? 'turns' : 'is turned at once'} on a phone`, async ({ page }) => {
            await page.setViewportSize({ width: 390, height: 800 });
            await open(page, mode);
            const icon = page.locator('#menu .p-tieredmenu-submenu-icon').first();
            const turned = () => icon.evaluate((e) => getComputedStyle(e).transform);
            const closed = await turned();

            await page.locator('#menu').getByText('Export').click();
            await expect(page.locator('#menu').getByText('As a PDF')).toBeVisible();
            await expect.poll(turned).not.toBe(closed);
            await frames(page);

            const moved = (await started(page, 'p-tieredmenu-submenu-icon')).map((s) => s.name);

            if (moves) expect(moved).toContain('transform');
            else expect(moved).toEqual([]);
        });

        test(`a message ${moves ? 'unfolds and folds' : 'appears and goes in place'}`, async ({ page }) => {
            await open(page, mode);
            const message = page.locator('agl-message');

            await page.locator('#notify').click();
            await expect(message).toBeVisible();
            await expect.poll(async () => (await message.boundingBox())!.height).toBeGreaterThan(30);
            await message.getByRole('button').click();
            // Folded away by the last frame of its leave, which has to come under either preference.
            await expect.poll(async () => (await message.boundingBox())?.height ?? 0).toBeLessThan(1);

            const moved = (await started(page, 'p-message')).filter((s) => s.lasts).map((s) => s.name);

            if (moves) expect(moved).toEqual(expect.arrayContaining(['p-animate-message-enter', 'p-animate-message-leave']));
            else expect(moved).toEqual([]);
        });

        test(`a tab list ${moves ? 'scrolls' : 'jumps'} to its next tabs`, async ({ page }) => {
            await open(page, mode);
            const box = page.locator('#many .p-tablist-viewport');

            await box.evaluate((e) => {
                const at: number[] = [];
                (window as unknown as { at: number[] }).at = at;
                e.addEventListener('scroll', () => at.push(Math.round(e.scrollLeft)));
            });
            await page.locator('#many').getByRole('button').last().click();
            const seen = () => page.evaluate(() => new Set((window as unknown as { at: number[] }).at).size);

            if (moves) await expect.poll(seen).toBeGreaterThan(2);
            else {
                await expect.poll(seen).toBe(1);
                await page.waitForTimeout(300);
                expect(await seen()).toBe(1);
            }
        });

        test(`a chart ${moves ? 'keeps its own animation' : 'is told not to animate'}`, async ({ page }) => {
            await open(page, mode);
            await expect(page.locator('agl-chart canvas')).toBeVisible();

            await expect.poll(() => page.evaluate(() => (window as unknown as { chartOptions: { animation?: boolean } }).chartOptions.animation)).toBe(moves ? undefined : false);
        });
    });
}
