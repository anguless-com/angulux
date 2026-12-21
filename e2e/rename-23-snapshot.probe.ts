import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { hydrated } from './hydrated';
import { showcaseModules } from './showcase-pages';

/**
 * Snapshot of every showcase demo's DOM, for the PrimeNG trace removal (spec
 * `primeng-trace-removal`). Writes one JSON file per module page into SNAPSHOT_OUT: every element
 * of every demo as `[tag, classes, attributes]` (text is left out, a demo may print the time),
 * and the names the document carries outside the demos: style-tag attributes, CSS custom
 * properties declared in its stylesheets, CSS layer names.
 *
 * With SNAPSHOT_STYLES=1 it records the computed style as well (plan T2.13, spec AC-6): every
 * property of every demo element, of its ::before and ::after when they render, and the value of
 * every declared custom property on :root. A property an infinite animation drives (a spinner)
 * reads `(animated)`: its value depends on the moment it is read.
 *
 * Not part of either gate: it runs through its own config, against any served showcase.
 *
 *   SNAPSHOT_BASE_URL=https://angulux.anguless.com SNAPSHOT_OUT=<dir> [SNAPSHOT_STYLES=1] \
 *     npx playwright test -c e2e/rename-23.config.ts
 *
 * `node tools/rename-23/diff.mjs` then counts the PrimeNG DOM names of a snapshot and compares two.
 */

const PAGE_READY_MS = 30_000;
const out = resolve(process.env['SNAPSHOT_OUT'] ?? '');
const withStyles = process.env['SNAPSHOT_STYLES'] === '1';

test.describe.configure({ timeout: 3 * PAGE_READY_MS });

const readDemos = (page: Page) =>
    page.locator('agl-demo-host').evaluateAll((hosts) =>
        hosts.map((host) => [...host.querySelectorAll('*')].map((element) => [element.tagName.toLowerCase(), [...element.classList], element.getAttributeNames().map((name) => `${name}=${element.getAttribute(name)}`)]))
    );

const readDocument = (page: Page) =>
    page.evaluate(() => {
        const customProperties = new Set<string>();
        const layers = new Set<string>();
        const visit = (rules: CSSRuleList) => {
            for (const rule of rules) {
                if (rule instanceof CSSLayerBlockRule && rule.name) layers.add(rule.name);
                if (rule instanceof CSSLayerStatementRule) rule.nameList.forEach((name) => layers.add(name));
                if (rule instanceof CSSStyleRule) {
                    for (let i = 0; i < rule.style.length; i++) {
                        if (rule.style[i].startsWith('--')) customProperties.add(rule.style[i]);
                    }
                }
                if ('cssRules' in rule) visit((rule as CSSGroupingRule).cssRules);
            }
        };
        for (const sheet of document.styleSheets) {
            try {
                visit(sheet.cssRules);
            } catch {
                // A cross-origin sheet (a web font) has no rules to read.
            }
        }
        return {
            styleAttributes: [...document.querySelectorAll('style')].flatMap((style) => style.getAttributeNames()),
            customProperties: [...customProperties],
            layers: [...layers]
        };
    });

/** The computed style of every demo element, in the order `readDemos` lists them. Values are arrays in the order of `properties`. */
const readStyles = (page: Page, customProperties: string[]) =>
    page.evaluate((declared) => {
        const rootStyle = getComputedStyle(document.documentElement);
        const properties = [...rootStyle].filter((name) => !name.startsWith('--')).sort();

        const kebab = (name: string) => (name === 'cssFloat' ? 'float' : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
        const moving = new Map<Element, Map<string, Set<string>>>();
        for (const animation of document.getAnimations()) {
            const effect = animation.effect;
            if (!(effect instanceof KeyframeEffect) || !effect.target || effect.getTiming().iterations !== Infinity) continue;
            const byPseudo = moving.get(effect.target) ?? new Map<string, Set<string>>();
            const names = byPseudo.get(effect.pseudoElement ?? '') ?? new Set<string>();
            for (const frame of effect.getKeyframes()) {
                Object.keys(frame)
                    .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key))
                    .forEach((key) => names.add(kebab(key)));
            }
            byPseudo.set(effect.pseudoElement ?? '', names);
            moving.set(effect.target, byPseudo);
        }

        const read = (element: Element, pseudo: '' | '::before' | '::after') => {
            const style = getComputedStyle(element, pseudo || null);
            const content = style.getPropertyValue('content');
            if (pseudo && (content === 'none' || content === 'normal')) return undefined;
            const animated = moving.get(element)?.get(pseudo);
            return properties.map((name) => (animated?.has(name) ? '(animated)' : style.getPropertyValue(name)));
        };
        return {
            properties,
            root: Object.fromEntries([...declared].sort().map((name) => [name, rootStyle.getPropertyValue(name).trim()])),
            demos: [...document.querySelectorAll('agl-demo-host')].map((host) =>
                [...host.querySelectorAll('*')].map((element) => {
                    const before = read(element, '::before');
                    const after = read(element, '::after');
                    return { s: read(element, ''), ...(before && { before }), ...(after && { after }) };
                })
            )
        };
    }, customProperties);

/** The demos stand still: no finite animation running and the same DOM half a second apart (as in showcase-hydration.spec.ts). */
async function settled(page: Page, sectionIds: string[]): Promise<void> {
    for (const id of sectionIds) {
        await expect(page.locator(`#${id}`)).toBeVisible({ timeout: PAGE_READY_MS });
    }
    let previous = '';
    await expect
        .poll(
            async () => {
                const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length);
                const demos = JSON.stringify(await readDemos(page));
                const still = running === 0 && demos === previous;
                previous = demos;
                return still;
            },
            { message: 'the demos never stood still', intervals: [500], timeout: PAGE_READY_MS }
        )
        .toBe(true);
}

test.beforeAll(() => {
    expect(process.env['SNAPSHOT_OUT'], 'set SNAPSHOT_OUT to the directory the snapshot goes into').toBeTruthy();
    mkdirSync(out, { recursive: true });
});

for (const { module, sectionIds } of showcaseModules()) {
    test(`/${module}: snapshot`, async ({ page }) => {
        await page.goto(`/${module}`);
        await hydrated(page, PAGE_READY_MS);
        await settled(page, sectionIds);
        const demos = await readDemos(page);
        expect(demos.length, 'the page has no demo').toBeGreaterThan(0);
        const names = await readDocument(page);
        await page.evaluate(() => document.fonts.ready);
        const styles = withStyles ? await readStyles(page, names.customProperties) : undefined;
        if (styles) {
            expect(JSON.stringify(styles.demos.map((demo) => demo.length)), 'the demos changed while their styles were read').toBe(JSON.stringify(demos.map((demo) => demo.length)));
        }
        writeFileSync(join(out, `${module}.json`), JSON.stringify({ page: `/${module}`, demos, document: names, ...(styles && { styles }) }) + '\n');
    });
}
