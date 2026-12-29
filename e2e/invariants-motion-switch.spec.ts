import { expect, test, type Page } from '@playwright/test';

/**
 * `provideAngulux({ motion: false })` stops the motion of every component, for every reader. The pages take the switch
 * from `?motion=off` (apps/verify/src/main.ts).
 *
 * The page records each animation and transition that starts and still lasts some time. A duration of 0s is how the switch
 * works: the animation starts and ends at once, so the mask of a drawer, removed on its animationend, does not stay over
 * the page. Every test runs with the switch on and off, so a recorder that cannot see motion fails.
 */

type Moved = { name: string; cls: string };

const SWITCH = [
    { motion: 'on', moves: true },
    { motion: 'off', moves: false }
] as const;

async function open(page: Page, url: string): Promise<void> {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
        const moved: Moved[] = [];
        (window as unknown as { moved: Moved[] }).moved = moved;
        const record = (kind: 'animation' | 'transition', name: string, pseudo: string, target: Element) => {
            const lasts = getComputedStyle(target, pseudo || null)[`${kind}Duration`].split(', ').some((d) => parseFloat(d) > 0);

            if (lasts) moved.push({ name, cls: String(target.getAttribute('class') ?? '') });
        };
        document.addEventListener('animationstart', (e) => record('animation', e.animationName, e.pseudoElement, e.target as Element), true);
        document.addEventListener('transitionrun', (e) => record('transition', e.propertyName, e.pseudoElement, e.target as Element), true);
    });
    await page.goto(url);
}

const movedNames = (page: Page) => page.evaluate(() => (window as unknown as { moved: Moved[] }).moved.map((m) => m.name));

// Two frames: an animation or transition that a change starts has been created by then.
const frames = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

for (const { motion, moves } of SWITCH) {
    test.describe(`motion ${motion}`, () => {
        test(`the components of a page ${moves ? 'move' : 'are still, and the spinner turns'}`, async ({ page }) => {
            await open(page, `/reduced-motion?motion=${motion}`);
            await expect(page.locator('#advance')).toBeVisible();
            await expect(page.locator('#ripple [data-p-ink]')).toHaveCount(1);

            await page.getByRole('tab', { name: 'The second tab' }).click();
            await page.locator('#advance').click();
            await page.locator('#ripple').click();
            await page.locator('#notify').click();
            await expect(page.locator('agl-message')).toBeVisible();
            await frames(page);

            // The spinner says that work is going on, so the switch leaves it alone.
            await expect.poll(() => movedNames(page)).toContain('p-progressspinner-rotate');

            const parts = ['p-skeleton-animation', 'left', 'width', 'ripple', 'p-animate-message-enter'];

            if (moves) await expect.poll(() => movedNames(page)).toEqual(expect.arrayContaining(parts));
            else expect((await movedNames(page)).filter((n) => !n.startsWith('p-progressspinner'))).toEqual([]);
        });

        test(`a drawer ${moves ? 'moves' : 'is still'}, and closing it clears the page`, async ({ page, browserName }) => {
            test.skip(moves && browserName === 'webkit', 'Without a GPU the first frame of a leave can come after the leave is over, and a motion that was never drawn is not recorded.');
            await open(page, `/reduced-motion?motion=${motion}`);
            await page.locator('#filters').click();
            await expect(page.locator('.p-drawer')).toBeVisible();
            await expect(page.locator('.p-overlay-mask')).toHaveCount(1);
            await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.p-drawer'))).toBe(true);
            await page.keyboard.press('Escape');
            await expect(page.locator('.p-drawer')).toHaveCount(0);
            await expect(page.locator('.p-overlay-mask')).toHaveCount(0);

            const layer = (await movedNames(page)).filter((n) => /drawer|mask/.test(n));

            if (moves) expect(layer).toEqual(expect.arrayContaining(['p-animate-drawer-enter-left', 'p-animate-overlay-mask-enter', 'p-animate-overlay-mask-leave']));
            else expect(layer).toEqual([]);
        });

        test(`a tab list ${moves ? 'scrolls smoothly' : 'jumps'} to its next tabs`, async ({ page }) => {
            await open(page, `/reduced-motion?motion=${motion}`);

            await expect(page.locator('#many .p-tablist-viewport')).toHaveCSS('scroll-behavior', moves ? 'smooth' : 'auto');
        });

        test(`a chart ${moves ? 'keeps its own animation' : 'is told not to animate'}`, async ({ page }) => {
            await open(page, `/reduced-motion?motion=${motion}`);
            await expect(page.locator('agl-chart canvas')).toBeVisible();
            const animation = () => page.evaluate(() => (window as unknown as { chartOptions: { animation?: boolean } }).chartOptions.animation);

            await expect.poll(animation).toBe(moves ? undefined : false);
        });

        // Under Lux, whose own stylesheet times the layers too.
        test(`a dialog and the list of a select ${moves ? 'move' : 'are still'} under Lux`, async ({ page, browserName }) => {
            test.skip(moves && browserName === 'webkit', 'Without a GPU the first frame of a leave can come after the leave is over, and a motion that was never drawn is not recorded.');
            await open(page, `/lux-layers?preset=lux&view=dialog&motion=${motion}`);
            await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.p-dialog'))).toBe(true);
            await page.keyboard.press('Escape');
            await expect(page.locator('.p-dialog')).toHaveCount(0);
            await expect(page.locator('.p-overlay-mask')).toHaveCount(0);
            const dialog = (await movedNames(page)).filter((n) => /dialog|mask/.test(n));

            if (moves) expect(dialog).toEqual(expect.arrayContaining(['p-animate-dialog-enter', 'p-animate-dialog-leave']));
            else expect(dialog).toEqual([]);

            await page.goto(`/lux-layers?preset=lux&view=select&motion=${motion}`);
            await page.getByRole('combobox').click();
            await expect(page.getByRole('option', { name: 'Hanoi' })).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(page.getByRole('option', { name: 'Hanoi' })).toHaveCount(0);
            const list = (await movedNames(page)).filter((n) => /anchored/.test(n));

            if (moves) expect(list.length).toBeGreaterThan(0);
            else expect(list).toEqual([]);
        });

        test(`a tooltip ${moves ? 'fades in' : 'is there at once'}`, async ({ page }) => {
            await open(page, `/lux-layers?preset=lux&view=tooltip&motion=${motion}`);
            // The opacity a tooltip is given as it is added: the fade starts from 0.
            await page.evaluate(() => {
                new MutationObserver((records) => {
                    for (const r of records) {
                        const el = r.target as HTMLElement;

                        if (el.classList.contains('p-tooltip') && el.style.opacity !== '' && Number(el.style.opacity) < 1) document.body.dataset['faded'] = 'yes';
                    }
                }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
            });
            await page.locator('#open').hover();
            await expect(page.locator('.p-tooltip')).toBeVisible();

            if (moves) await expect(page.locator('body')).toHaveAttribute('data-faded', 'yes');
            else {
                await frames(page);
                await expect(page.locator('body')).not.toHaveAttribute('data-faded', 'yes');
            }
        });
    });
}

test('an application that leaves motion on gets no style element for it', async ({ page }) => {
    await open(page, '/reduced-motion');
    await expect(page.locator('#advance')).toBeVisible();
    await expect(page.locator('style[data-angulux-style-id="motion"]')).toHaveCount(0);

    await page.goto('/reduced-motion?motion=off');
    await expect(page.locator('style[data-angulux-style-id="motion"]')).toHaveCount(1);
});
