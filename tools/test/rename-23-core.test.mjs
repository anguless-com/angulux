import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, MAP_FILE } from '../rename-23/map.mjs';
import { renameClass, rewriteCss } from '../rename-23/rewrite-core.mjs';

const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));
const FIXTURES = join(ROOT, 'tools/rename-23/fixtures/css');
const pairs = readdirSync(FIXTURES)
    .filter((f) => f.includes('.input.'))
    .map((input) => [input, input.replace('.input.', '.expected.')]);

test('the CSS fixtures exist: global CSS, nested SCSS and a preset css block', () => {
    assert.deepEqual(pairs.map(([input]) => input).sort(), ['global.input.css', 'nested.input.scss', 'preset-block.input.css']);
});

for (const [input, expected] of pairs) {
    test(`rewriteCss: ${input} becomes ${expected}, and rewriting the result changes nothing`, () => {
        const source = readFileSync(join(FIXTURES, input), 'utf8');
        const want = readFileSync(join(FIXTURES, expected), 'utf8');
        assert.equal(rewriteCss(source, map).text, want);
        assert.equal(rewriteCss(want, map).text, want);
    });
}

test('renameClass: a class of the map, a name completed from a prefix, and names that are not angulux classes', () => {
    assert.equal(renameClass('p-button', map), 'agl-button');
    assert.equal(renameClass('p-toast-top-right', map), 'agl-toast-top-right');
    for (const name of ['p-4', 'p-2', 'p-mine', 'agl-button', 'button']) assert.equal(renameClass(name, map), null, name);
});

test('a class selector is renamed wherever the selector puts it: compound, inside :not(), after a combinator', () => {
    const cases = [
        ['.p-button{}', '.agl-button{}'],
        ['a.p-button.p-component{}', 'a.agl-button.agl-component{}'],
        [':is(.p-select,.p-mine)>.p-select-label{}', ':is(.agl-select,.p-mine)>.agl-select-label{}'],
        ['.p-button:hover::after{}', '.agl-button:hover::after{}']
    ];
    for (const [from, to] of cases) assert.equal(rewriteCss(from, map).text, to, from);
});

test('strings and url() keep their text: a file name or generated content is not a selector', () => {
    const css = `.x { content: ".p-button"; background: url(img/a.p-button.png); } @import "theme.p-button.css";`;
    assert.equal(rewriteCss(css, map).text, css);
});

test('CSS variables: declarations and var() references move to --agl-, other variables stay, and the prefix can be kept', () => {
    assert.equal(rewriteCss('a{--p-x:1;color:var(--p-primary-color,var(--app-p-y))}', map).text, 'a{--agl-x:1;color:var(--agl-primary-color,var(--app-p-y))}');
    // spec AC-9: an app that keeps `prefix: 'p'` keeps --p-*.
    assert.equal(rewriteCss('a{color:var(--p-primary-color)}', map, { cssVariables: false }).text, 'a{color:var(--p-primary-color)}');
});

test('attribute selectors: data attributes of the map and the style-tag attribute; an unknown data-p name stays', () => {
    assert.equal(rewriteCss('[data-pc-section = "root" i],[data-p-mine],style[data-primevue-style-id]{}', map).text, '[data-agl-section = "root" i],[data-p-mine],style[data-angulux-style-id]{}');
});

test('a class attribute selector is renamed when its value is a class or a prefix of the map, and reported when it is not', () => {
    const { text, unresolved } = rewriteCss('[class~="p-button"],[class^="p-button-"],[class*="p-"],[class*="p-mine"]{}', map);
    assert.equal(text, '[class~="agl-button"],[class^="agl-button-"],[class*="p-"],[class*="p-mine"]{}');
    assert.deepEqual(
        unresolved.map((u) => u.snippet),
        ['[class*="p-"]']
    );
    assert.match(unresolved[0].reason, /every angulux class/);
});

test('@layer: the primeui layer becomes angulux in a statement and in a block, and a layer of another name stays', () => {
    assert.equal(rewriteCss('@layer reset, primeui, app; @layer primeui { a{} } @layer primeuix {}', map).text, '@layer reset, angulux, app; @layer angulux { a{} } @layer primeuix {}');
});

test('the line of an unresolved occurrence is reported, for the migration to print file:line', () => {
    const { unresolved } = rewriteCss('a {}\n\n[class^="p-"] {}', map);
    assert.equal(unresolved[0].line, 3);
});

test('the names read from the map are matched as written, metacharacters and backslashes included', () => {
    const odd = { ...map, cssVarPrefix: { from: '--p\\.x-', to: '--agl-' }, layer: { from: 'prime.ui', to: 'angulux' } };
    assert.equal(rewriteCss('a{color:var(--p\\.x-c);color:var(--pAx-c)} @layer primeXui, prime.ui;', odd).text, 'a{color:var(--agl-c);color:var(--pAx-c)} @layer primeXui, angulux;');
});
