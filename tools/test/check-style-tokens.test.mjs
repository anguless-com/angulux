import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EXCLUDED_KEYS, compare, findReads, presetVariables, prune, unsafeReads, variableName } from '../lib/style-tokens.mjs';
import { main, readStock } from '../check-style-tokens.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * The gate that keeps a style rule from reading a token only Lux defines (#479). What
 * matters is that a read is never skipped in silence, and that a name is built the way the
 * library builds it: get that wrong and every token looks missing, or none does.
 */

const sheet = (css) => 'export const style = /*css*/ `\n' + css + '\n`;\n';
const stock = readStock();
const unsafe = (css) => unsafeReads(findReads(sheet(css)), stock).map((r) => r.token);

test('the defect this exists for: the nine rules of #479 fail as they were, and pass as they are', () => {
    assert.deepEqual(unsafe("    font-size: dt('form.field.font.size');"), ['form.field.font.size']);
    assert.deepEqual(unsafe("    font-size: dt('form.field.font.size', '1rem');"), []);

    const input = readFileSync(join(root, 'packages/angulux-styles/src/inputtext/index.ts'), 'utf8');
    const broken = input.replace("dt('form.field.font.size', '1rem')", "dt('form.field.font.size')");
    assert.notEqual(broken, input, 'the rule this test breaks is still there');
    assert.deepEqual(unsafeReads(findReads(input), stock), []);
    assert.equal(unsafeReads(findReads(broken), stock).length, 1);
});

test('every way of writing a read is seen', () => {
    assert.equal(findReads(sheet("a { color: dt('x.y') dt('x.z'); }")).length, 2);
    assert.equal(findReads("const s = \"a { color: dt('x.y'); }\";").length, 1);
    assert.equal(findReads('const s = ({ dt }) => `a { color: ${dt("x.y")}; }`;').length, 1);
    assert.equal(findReads("const s = `a { color: ${dt('x.y', '1px')}; }`;")[0].fallback, true);
    assert.equal(findReads(sheet("a { width: ${w}; color: dt('x.y'); }")).length, 1, 'after a substitution');
});

test('a read whose token cannot be read is reported, not skipped', () => {
    assert.equal(unsafeReads(findReads('const s = `a { color: ${dt(name)}; }`;'), stock).length, 1);
    assert.equal(unsafeReads(findReads('const s = `a { color: ${dt(name, "red")}; }`;'), stock).length, 1);
    assert.equal(unsafeReads(findReads(sheet('a { color: dt(x.y); }')), stock).length, 1);
});

test('what only looks like a read is left out', () => {
    assert.equal(findReads("// dt('x.y')\n/** `dt('x.y')` */\nconst a = 1;").length, 0);
    assert.equal(findReads(sheet("/* dt('x.y') */ a { color: red; }")).length, 0);
    assert.equal(findReads("const name = $dt('popover.arrow.left').name;").length, 0, '$dt names a variable for code to set');
});

test('a finding names its line, after a comment too', () => {
    assert.equal(findReads(sheet("/* one\n two */\na { color: dt('x.y'); }"))[0].line, 4);
});

test('a name is built as the library builds it', () => {
    assert.equal(variableName('form.field.font.size'), 'form-field-font-size');
    assert.equal(variableName('progressspinner.colorOne'), 'progressspinner-color-one');
    assert.deepEqual(
        [...presetVariables({ semantic: { formField: { sm: { fontSize: '1rem' } }, colorScheme: { light: { content: { color: 'x' } } } }, components: { button: { root: { gap: '1px' } } }, css: 'a {}' })].sort(),
        ['button-gap', 'content-color', 'form-field-sm-font-size']
    );
    const config = readFileSync(join(root, 'packages/angulux-styled/src/config/index.ts'), 'utf8');
    const regex = config.match(/excludedKeyRegex: \/(.+)\/gi/)?.[1];
    assert.equal(EXCLUDED_KEYS.source, regex, 'the excluded keys follow the theme configuration');
});

test('the record holds stock tokens and not what Lux adds', () => {
    assert.ok(stock.size > 2000, `${stock.size} names`);
    for (const name of ['form-field-padding-x', 'button-primary-background', 'surface-0', 'focus-ring-width']) assert.ok(stock.has(name), name);
    assert.ok(!stock.has('form-field-font-size'));
});

test('a new read is added, a removed one is gone, and pruning cannot add', () => {
    const frozen = { 'a.ts': ['x', 'y'] };
    assert.deepEqual(compare(frozen, { 'a.ts': ['x', 'z'], 'b.ts': ['x'] }), {
        added: [
            { file: 'a.ts', token: 'z' },
            { file: 'b.ts', token: 'x' }
        ],
        gone: [{ file: 'a.ts', token: 'y' }]
    });
    assert.deepEqual(prune(frozen, { 'a.ts': ['x', 'z'], 'b.ts': ['x'] }), { 'a.ts': ['x'] });
    assert.deepEqual(prune(frozen, {}), {});
});

test('the tree passes', () => {
    assert.equal(main([]), 0);
});
