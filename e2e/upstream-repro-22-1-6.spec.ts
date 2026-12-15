import { expect, test, type Page } from '@playwright/test';

/**
 * Upstream reproduction probes, fifth batch: the PrimeNG 22.1.6 changelog entries (2026-11-27)
 * that name a module angulux ships, and the 22.1.5 Scroller entry as upstream reworded it.
 *
 * Same contract as upstream-repro-22-1-5.spec.ts: only the published SENTENCE is taken from
 * upstream, every scene is written from OUR source and measured in Chrome (Constitution P1).
 * Each test asserts the behaviour that is right, so a defect that reproduces turns it red.
 *
 * The probe pages are apps/verify/src/upstream-22-1-6.ts (one scene per `?case=`) and
 * apps/verify/src/upstream-zone.ts, the one zone-based page.
 *
 * MEASURED 2026-12-15 on main (01b757f): 13 of these tests were red, all Tooltip (Escape waiting
 * for hideDelay, tooltipOptions closing an open tooltip, a view left behind per show, clicks in
 * template content in a zone app, hover after a resize, a hide timer at creation, unstyled and
 * pass-through that could not be switched off, an unstyled persistent tooltip closing, appendTo
 * self, target, a selector and an element). All were FIXED the same day under Constitution P3.c.
 * The other twelve were green from the start and stay as guards: the id option, the creation cost,
 * the arrow, fitContent (its docblock was wrong, not the code), hover after a scroll, ProgressBar,
 * Table and Scroller. The numbers are in tools/upstream/seen.json.
 */

/** A silent runtime error is still a failure — same rule as the mandatory gate. */
function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page, kase: string, variant = ''): Promise<void> {
    await page.goto(`/upstream-22-1-6?case=${kase}${variant ? `&v=${variant}` : ''}`);
    await expect(page.locator(`#sec-${kase}`)).toBeVisible();
}

/** Record a number in the report, so a measurement is readable from the run without a debugger. */
function note(type: string, description: string): void {
    test.info().annotations.push({ type, description });
    console.log(`[${test.info().title.slice(0, 60)}] ${type}: ${description}`);
}

/** Every tooltip, styled or not: an unstyled one has no `p-tooltip` class, but always its role. */
const tooltip = (page: Page) => page.locator('[role="tooltip"]');

/** Set a signal of the probe page. */
async function set(page: Page, name: string, value: unknown): Promise<void> {
    await page.evaluate(([n, v]) => (window as unknown as { __agl2216: { set: Record<string, (x: unknown) => void> } }).__agl2216.set[n as string](v), [name, value] as const);
}

/** Move the pointer in small steps, so it crosses whatever lies between, as a hand would. */
async function glide(page: Page, x: number, y: number): Promise<void> {
    await page.mouse.move(x, y, { steps: 15 });
}

async function centre(page: Page, selector: string): Promise<{ x: number; y: number }> {
    const box = (await page.locator(selector).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Hover a target, then move onto its tooltip, which a persistent tooltip (the default) allows. */
async function hoverOntoTooltip(page: Page, target: string): Promise<void> {
    await page.hover(target);
    await expect(tooltip(page)).toBeVisible();
    const tip = (await tooltip(page).boundingBox())!;
    await glide(page, tip.x + tip.width / 2, tip.y + tip.height / 2);
}

// ─── Tooltip ────────────────────────────────────────────────────────────────────────────────

test.describe('Tooltip (22.1.6)', () => {
    test('22.1.6 · tooltip · Escape and hideDelay — Escape closes the tooltip at once', async ({ page }) => {
        await open(page, 'tt-escape');
        await page.hover('#esc-delay');
        await expect(tooltip(page)).toBeVisible();
        const start = Date.now();
        await page.keyboard.press('Escape');
        await expect(tooltip(page)).toHaveCount(0, { timeout: 3000 });
        const elapsed = Date.now() - start;
        note('Escape to closed, with hideDelay 1500', `${elapsed} ms`);
        expect(elapsed, 'Escape does not wait for hideDelay (WCAG 1.4.13, dismissible)').toBeLessThan(500);
    });

    test('22.1.6 · tooltip · tooltipOptions change — an open tooltip stays open and takes the new options', async ({ page }) => {
        const errors = watchErrors(page);
        await open(page, 'tt-options');
        await page.hover('#opt-open');
        await expect(tooltip(page)).toHaveClass(/opt-a/);
        await set(page, 'opts', { tooltipStyleClass: 'opt-b' });
        await page.waitForTimeout(300);
        note('tooltips after the change', String(await tooltip(page).count()));
        await expect(tooltip(page)).toBeVisible();
        await expect(tooltip(page)).toHaveClass(/opt-b/);
        await expect(tooltip(page)).toHaveText('Options tip');
        expect(errors).toEqual([]);
    });

    test('22.1.6 · tooltip · template view — each hide destroys the view its template content created', async ({ page }) => {
        await open(page, 'tt-template');
        for (let i = 0; i < 5; i++) {
            await page.hover('#tpl-target');
            await expect(page.locator('.tpl-tip')).toBeVisible();
            await page.mouse.move(5, 5);
            await expect(tooltip(page)).toHaveCount(0);
        }
        const life = await page.evaluate(() => (window as unknown as { __agl2216: { life: { created: number; destroyed: number } } }).__agl2216.life);
        note('content created / destroyed after five shows', `${life.created} / ${life.destroyed}`);
        expect(life.created).toBe(5);
        expect(life.destroyed, 'no view is left behind').toBe(5);
    });

    test('22.1.6 · tooltip · zone.js template click — a click in template content updates a zone app', async ({ page }) => {
        await page.goto('/upstream-zone');
        await expect(page.locator('#sec-zone')).toBeVisible();
        expect(await page.evaluate(() => (window as unknown as { __aglZone: boolean }).__aglZone), 'the page runs on zone.js').toBe(true);
        await page.hover('#zone-tpl');
        await expect(page.locator('#zone-tpl-btn')).toBeVisible();
        const button = await centre(page, '#zone-tpl-btn');
        await glide(page, button.x, button.y);
        await expect(page.locator('#zone-tpl-btn'), 'the tooltip is still open under the pointer').toBeVisible();
        await page.mouse.down();
        await page.mouse.up();
        await page.waitForTimeout(300);
        const shown = await page.locator('#zone-tpl-clicks').textContent();
        note('click count shown after one click', String(shown));
        expect(shown?.trim()).toBe('1');
    });

    for (const how of ['scroll', 'resize'] as const) {
        test(`22.1.6 · tooltip · hover after a ${how} hide — the tooltip shows again on the next hover`, async ({ page }) => {
            await open(page, 'tt-scroll');
            await hoverOntoTooltip(page, '#scroll-target');
            await expect(tooltip(page), 'the pointer is on the tooltip, which stays').toBeVisible();
            if (how === 'scroll') await page.evaluate(() => window.scrollBy(0, 40));
            else await page.setViewportSize({ width: 1180, height: 700 });
            await expect(tooltip(page), `a ${how} hides it`).toHaveCount(0);
            const target = await centre(page, '#scroll-target');
            await glide(page, target.x, target.y);
            await page.waitForTimeout(300);
            note('tooltips after hovering the target again', String(await tooltip(page).count()));
            await expect(tooltip(page)).toBeVisible();
        });
    }

    test('22.1.6 · tooltip · hide timer at creation — creating a tooltip starts no hide timer', async ({ page }) => {
        await page.addInitScript(() => {
            const w = window as unknown as { __timers: number };
            w.__timers = 0;
            const original = window.setTimeout;
            window.setTimeout = ((handler: TimerHandler, timeout?: number, ...rest: unknown[]) => {
                if (timeout === 4321) w.__timers++;
                return original(handler, timeout, ...rest);
            }) as typeof window.setTimeout;
        });
        await open(page, 'tt-init-timer');
        await page.waitForTimeout(300);
        const timers = await page.evaluate(() => (window as unknown as { __timers: number }).__timers);
        note('timers of 4321 ms started while three tooltips were created', String(timers));
        expect(timers).toBe(0);
    });

    test('22.1.6 · tooltip · id option — tooltipOptions.id is the id of the tooltip', async ({ page }) => {
        await open(page, 'tt-id');
        await page.hover('#id-target');
        await expect(tooltip(page)).toBeVisible();
        note('tooltip id', String(await tooltip(page).getAttribute('id')));
        await expect(tooltip(page)).toHaveAttribute('id', 'custom-tip-id');
        await expect(page.locator('#id-target')).toHaveAttribute('aria-describedby', 'custom-tip-id');
    });

    test('22.1.6 · tooltip · pTooltipUnstyled switched off — the next tooltip is styled again', async ({ page }) => {
        await open(page, 'tt-unstyled');
        await page.hover('#uns-toggle');
        await expect(tooltip(page)).toBeVisible();
        const before = await tooltip(page).getAttribute('class');
        await page.mouse.move(5, 5);
        await expect(tooltip(page)).toHaveCount(0);
        await set(page, 'uns', false);
        await page.waitForTimeout(100);
        await page.hover('#uns-toggle');
        await expect(tooltip(page)).toBeVisible();
        const after = await tooltip(page).getAttribute('class');
        note('class while unstyled / after switching it off', `${before} / ${after}`);
        expect(before ?? '', 'premise: unstyled drops the theme class').not.toMatch(/(^|\s)p-tooltip(\s|$)/);
        expect(after ?? '').toMatch(/(^|\s)p-tooltip(\s|$)/);
    });

    test('22.1.6 · tooltip · pTooltipPT switched off — the next tooltip drops the pass-through class', async ({ page }) => {
        await open(page, 'tt-unstyled');
        await page.hover('#pt-toggle');
        await expect(tooltip(page), 'premise: the pass-through class is applied').toHaveClass(/pt-mark/);
        await page.mouse.move(5, 5);
        await expect(tooltip(page)).toHaveCount(0);
        await set(page, 'pt', undefined);
        await page.waitForTimeout(100);
        await page.hover('#pt-toggle');
        await expect(tooltip(page)).toBeVisible();
        note('class after switching pTooltipPT off', String(await tooltip(page).getAttribute('class')));
        await expect(tooltip(page)).not.toHaveClass(/pt-mark/);
    });

    test('22.1.6 · tooltip · unstyled persistent — moving onto an unstyled persistent tooltip keeps it open', async ({ page }) => {
        await open(page, 'tt-unstyled');
        await hoverOntoTooltip(page, '#uns-persist');
        await page.waitForTimeout(300);
        note('tooltips with the pointer on it', String(await tooltip(page).count()));
        await expect(tooltip(page)).toBeVisible();
    });

    test('22.1.6 · tooltip · creation cost — a thousand tooltips, beside a thousand aglButton and plain elements', async ({ page }) => {
        const times: Record<string, number[]> = { plain: [], button: [], tooltip: [] };
        for (let round = 0; round < 5; round++) {
            for (const v of Object.keys(times)) {
                await open(page, 'tt-perf', v);
                await page.click('#perf-mount');
                await expect(page.locator('#perf-result')).not.toHaveText('');
                times[v].push(Number(await page.locator('#perf-result').textContent()));
            }
        }
        const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[2];
        note('ms to create 1000 (median of 5): plain / aglButton / aglTooltip', `${median(times.plain)} / ${median(times.button)} / ${median(times.tooltip)}`);
        note('all rounds', JSON.stringify(times));
        // Measured against the aglButton directive, created in the same page on the same machine, not
        // against a number of milliseconds: an absolute bound failed the release gate on a loaded CI
        // runner (103.8 ms over plain against a bound of 100) while the tooltip stayed the cheaper of
        // the two. Medians, plain / aglButton / aglTooltip: 16.9 / 46.9 / 34.5 ms here, 18.8 / 125.6 /
        // 74.4 and 21.9 / 137.3 / 125.7 ms on CI.
        expect(median(times.tooltip)).toBeLessThan(median(times.button) * 1.5);
    });

    test('22.1.6 · tooltip · fitContent — true sizes the tooltip to its content and keeps that size once placed', async ({ page }) => {
        await open(page, 'tt-fit');
        const placed: Record<string, { side: string; width: string }> = {};
        for (const id of ['fit-false', 'fit-true']) {
            await page.hover(`#${id}`);
            await expect(tooltip(page)).toBeVisible();
            const box = (await tooltip(page).boundingBox())!;
            const cls = (await tooltip(page).getAttribute('class')) ?? '';
            const width = await tooltip(page).evaluate((el) => (el as HTMLElement).style.width);
            placed[id] = { side: cls.match(/p-tooltip-(top|bottom|left|right)/)?.[1] ?? '', width };
            note(id, `${cls} · width ${box.width.toFixed(1)} · style width ${width}`);
            await page.mouse.move(5, 5);
            await expect(tooltip(page)).toHaveCount(0);
        }
        // What the code has always done, and what its docblock now says: fitContent is the size.
        // Its docblock described position adjustment, which happens whatever its value.
        expect(placed['fit-true']).toEqual({ side: 'left', width: 'fit-content' });
        expect(placed['fit-false'], 'false leaves the width to a style class').toEqual({ side: 'left', width: '' });
    });

    for (const id of ['app-self', 'app-target']) {
        test(`22.1.6 · tooltip · appendTo ${id.slice(4)} — the tooltip shows below its target`, async ({ page }) => {
            const errors = watchErrors(page);
            await open(page, 'tt-append');
            await page.hover(`#${id}`);
            await page.waitForTimeout(300);
            note('errors', JSON.stringify(errors));
            await expect(tooltip(page)).toBeVisible();
            const target = (await page.locator(`#${id}`).boundingBox())!;
            const tip = (await tooltip(page).boundingBox())!;
            note('target / tooltip', `${JSON.stringify(target)} / ${JSON.stringify(tip)}`);
            expect(tip.y, 'below the target').toBeGreaterThanOrEqual(target.y + target.height - 1);
            expect(Math.abs(tip.x + tip.width / 2 - (target.x + target.width / 2)), 'centred on it').toBeLessThan(2);
            await page.mouse.move(5, 5);
            await expect(tooltip(page)).toHaveCount(0);
            expect(errors).toEqual([]);
        });
    }

    test('22.1.6 · tooltip · appendTo a selector — the tooltip shows in that element and goes away', async ({ page }) => {
        const errors = watchErrors(page);
        await open(page, 'tt-append');
        await page.hover('#app-selector');
        await expect(page.locator('#append-box [role="tooltip"]')).toBeVisible();
        await page.mouse.move(5, 5);
        await page.waitForTimeout(300);
        note('tooltips left after the pointer went away', String(await tooltip(page).count()));
        note('errors', JSON.stringify(errors));
        await expect(tooltip(page)).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('22.1.6 · tooltip · appendTo an element — the tooltip is placed beside its target, as when appended to the body', async ({ page }) => {
        await open(page, 'tt-append');
        const offsets: Record<string, { dx: number; dy: number }> = {};
        for (const id of ['app-ref', 'app-custom']) {
            await page.hover(`#${id}`);
            await expect(tooltip(page)).toBeVisible();
            const target = (await page.locator(`#${id}`).boundingBox())!;
            const tip = (await tooltip(page).boundingBox())!;
            offsets[id] = { dx: tip.x - (target.x + target.width), dy: tip.y + tip.height / 2 - (target.y + target.height / 2) };
            await page.mouse.move(5, 5);
            await expect(tooltip(page)).toHaveCount(0);
        }
        note('offset from the target, body / element', JSON.stringify(offsets));
        expect(Math.abs(offsets['app-custom'].dx - offsets['app-ref'].dx)).toBeLessThan(1);
        expect(Math.abs(offsets['app-custom'].dy - offsets['app-ref'].dy)).toBeLessThan(1);
    });

    for (const id of ['arrow-top', 'arrow-wide', 'arrow-edge']) {
        test(`22.1.6 · tooltip · arrow — ${id}: the arrow points at the centre of its target`, async ({ page }) => {
            await open(page, 'tt-arrow');
            await page.hover(`#${id}`);
            await expect(tooltip(page)).toBeVisible();
            await page.waitForTimeout(300);
            const cls = (await tooltip(page).getAttribute('class')) ?? '';
            const target = await centre(page, `#${id}`);
            const arrow = await centre(page, '[role="tooltip"] [data-pc-section="arrow"]');
            const vertical = /p-tooltip-(top|bottom)/.test(cls);
            const miss = vertical ? arrow.x - target.x : arrow.y - target.y;
            note('placement · arrow off the target centre', `${cls.match(/p-tooltip-(top|bottom|left|right)/)?.[1]} · ${miss.toFixed(2)} px`);
            expect(Math.abs(miss)).toBeLessThan(1.5);
        });
    }
});

// ─── ProgressBar, Table, Scroller ───────────────────────────────────────────────────────────

test.describe('ProgressBar, Table, Scroller (22.1.5, 22.1.6)', () => {
    test('22.1.6 · progressbar · aria-level — the progressbar role carries no aria-level', async ({ page }) => {
        await open(page, 'pb-aria');
        const bar = page.locator('#pb [role="progressbar"], #pb[role="progressbar"]').first();
        await expect(bar).toHaveAttribute('aria-valuenow', '40');
        note('aria-level', String(await bar.getAttribute('aria-level')));
        expect(await bar.getAttribute('aria-level')).toBeNull();
    });

    for (const v of ['', 'undef', 'filter']) {
        test(`22.1.6 · table · lazy restored state${v ? ` (${v})` : ''} — one onLazyLoad at start, carrying the restored page and sort`, async ({ page }) => {
            const errors = watchErrors(page);
            await open(page, 'table-lazy-state', v);
            await page.waitForTimeout(800);
            const loads = await page.evaluate(() => (window as unknown as { __agl2216: { lazyLoads: unknown[] } }).__agl2216.lazyLoads);
            note('onLazyLoad events at start', JSON.stringify(loads));
            const selected = await page.locator('.p-paginator-page-selected').textContent();
            note('paginator page shown', String(selected));
            expect(loads).toHaveLength(1);
            expect(loads[0]).toMatchObject({ first: 20, sortField: 'name', sortOrder: -1 });
            if (v === 'filter') expect((loads[0] as { filters: string }).filters).toContain('C2');
            expect(selected?.trim()).toBe('3');
            expect(errors).toEqual([]);
        });
    }

    test('22.1.5 · scroller · lazy items count — a lazy Scroller loads again when the number of items changes', async ({ page }) => {
        await open(page, 'scroller-lazy');
        await page.waitForTimeout(300);
        const loads = () => page.evaluate(() => (window as unknown as { __agl2216: { scrollerLoads: { first: number; last: number }[] } }).__agl2216.scrollerLoads);
        const atStart = await loads();
        await set(page, 'scItems', 20);
        await page.waitForTimeout(300);
        const after = await loads();
        note('onLazyLoad at start / after 100 → 20 items', `${JSON.stringify(atStart)} / ${JSON.stringify(after.slice(atStart.length))}`);
        expect(after.length).toBeGreaterThan(atStart.length);
        expect(after.at(-1)!.last).toBeLessThanOrEqual(20);
    });
});
