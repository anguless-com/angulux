import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { MAP_FILE, NOT_CLASSES, ROOT, codeClassNames, collect, cssClassNames, serializeMap } from '../rename-23/map.mjs';

const { map, css } = collect();
const classes = Object.entries(map.classes);
const prefixes = Object.entries(map.classPrefixes);

test('the committed map is what the sources generate, byte for byte, and a second run gives the same bytes', () => {
    const committed = readFileSync(join(ROOT, MAP_FILE), 'utf8');
    assert.equal(committed, serializeMap(map), `${MAP_FILE} is stale: run node tools/rename-23/map.mjs`);
    assert.equal(serializeMap(collect().map), committed);
});

test('the map holds every class of the stylesheets: at least the 952 selectors of angulux-styles', () => {
    assert.ok(css.size >= 952, `only ${css.size} class names in the selectors`);
    const missing = [...css].filter((name) => !Object.hasOwn(map.classes, name));
    assert.deepEqual(missing, []);
});

test('every class and every prefix maps to one name, the same with agl- for p-, and no two share a target', () => {
    for (const [from, to] of [...classes, ...prefixes]) assert.equal(to, `agl-${from.slice(2)}`, from);
    assert.equal(new Set(classes.map(([, to]) => to)).size, classes.length);
    assert.equal(new Set(prefixes.map(([, to]) => to)).size, prefixes.length);
    for (const [from] of prefixes) assert.ok(from.endsWith('-'), from);
});

test('the names are spelled as the DOM has them: lowercase, and a spelling outside that stops the generator', () => {
    for (const [from] of classes) assert.match(from, /^p-[a-z][a-z0-9_-]*$/);
    assert.throws(() => cssClassNames('const style = `.p-Button { color: red }`;'), /p-Button/);
    assert.throws(() => codeClassNames("const c = 'p-inputNumber';"), /p-inputNumber/);
});

test('no target is a class the repository already uses', () => {
    const files = execFileSync('git', ['ls-files', '-z', '--', 'packages/*/src/*.ts', 'packages/*/src/*.html', 'apps/*/src/*.ts', 'apps/*/src/*.html', 'apps/*/src/*.css'], { cwd: ROOT, encoding: 'utf8' })
        .split('\0')
        .filter(Boolean);
    const used = new Set();
    for (const file of files) {
        const text = readFileSync(join(ROOT, file), 'utf8');
        for (const [, name] of text.matchAll(/\.(agl-[a-z][\w-]*)/g)) used.add(name);
        for (const [, value] of text.matchAll(/[cC]lass="([^"]*)"/g)) for (const name of value.split(/\s+/)) if (name.startsWith('agl-')) used.add(name);
        for (const [, name] of text.matchAll(/\[class\.(agl-[\w-]+)\]/g)) used.add(name);
    }
    assert.ok(used.has('agl-content'), 'the scan of existing agl- classes found nothing: it is not reading the files');
    const targets = new Set(classes.map(([, to]) => to));
    assert.deepEqual([...used].filter((name) => targets.has(name)).sort(), []);
});

test('script reading: a class string, a selector string, a prefix before ${…}, before " + x" and before a placeholder', () => {
    const found = codeClassNames(`
        const a = { root: 'p-button p-component', icon: [\`p-button-icon-\${pos}\`] };
        el.closest('.p-dialog, x.p-drawer');
        const b = 'p-timeline-' + align;
        enum E { pcPaginator = 'p-datatable-paginator-[position]' }
    `);
    assert.deepEqual([...found.classes].sort(), ['p-button', 'p-component', 'p-dialog', 'p-drawer']);
    assert.deepEqual([...found.prefixes].sort(), ['p-button-icon-', 'p-datatable-paginator-', 'p-timeline-']);
});

test('script reading leaves out comments, CSS variables, data attributes, utility classes and the pass-through key', () => {
    const found = codeClassNames(`
        // the p-commented class
        /** p-documented */
        const s = 'var(--p-primary-color) data-p-disabled p-4 p-2';
        setAttributes(el, { 'p-bind': this.ptm('root') });
    `);
    assert.deepEqual([...found.classes], []);
    assert.deepEqual([...found.prefixes], []);
});

test('a word left out as "not a class" is not a selector anywhere, and is not in the map', () => {
    for (const name of Object.keys(NOT_CLASSES)) {
        assert.ok(!css.has(name), `${name} is a selector in the stylesheets, so it is a class`);
        assert.ok(!Object.hasOwn(map.classes, name), name);
    }
});

test('stylesheet reading: selectors only, compound ones included', () => {
    const names = cssClassNames('export const style = `button.p-button:not(.p-disabled) > .p-button-label { padding: dt("button.padding.x") }`;');
    assert.deepEqual([...names].sort(), ['p-button', 'p-button-label', 'p-disabled']);
});
