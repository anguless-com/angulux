import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { ROOT } from '../rename-23/map.mjs';

// The ng update migration of angulux 23 (plan T2.9, spec AC-10), run the way `ng update` runs it: the
// devkit's test runner loads the collection, then runs the migration on a tree of the fixture app.
const require = createRequire(import.meta.url);
const { HostTree } = require('@angular-devkit/schematics');
const { SchematicTestRunner, UnitTestTree } = require('@angular-devkit/schematics/testing');

const COLLECTION = join(ROOT, 'tools/rename-23/ng-update/migration-collection.json');
const FIXTURE = join(ROOT, 'tools/rename-23/fixtures/consumer-22');
const MIGRATION = 'rename-dom-names-23';

/** The files under a fixture directory, as tree paths without the leading slash, with their text. */
const fixtureFiles = (dir) =>
    new Map(
        readdirSync(dir, { recursive: true })
            .filter((name) => statSync(join(dir, name)).isFile())
            .map((name) => name.split(sep).join('/'))
            .sort()
            .map((name) => [name, readFileSync(join(dir, name), 'utf8')])
    );
const INPUT = fixtureFiles(join(FIXTURE, 'input'));
const EXPECTED = fixtureFiles(join(FIXTURE, 'expected'));

const treeOf = (files) => {
    const tree = new UnitTestTree(new HostTree());
    for (const [name, text] of files) tree.create(`/${name}`, text);
    return tree;
};
const contentsOf = (tree) => new Map([...tree.files].sort().map((path) => [path.slice(1), tree.readContent(path)]));

async function migrate(files) {
    const runner = new SchematicTestRunner('angulux', COLLECTION);
    const logs = [];
    runner.logger.subscribe((entry) => logs.push(entry));
    const tree = await runner.runSchematic(MIGRATION, {}, treeOf(files));
    return { tree, files: contentsOf(tree), logs, warnings: logs.filter((entry) => entry.level === 'warn').map((entry) => entry.message) };
}

test('the collection registers one migration, for 23.0.0, that ng update runs from any 22.x', () => {
    const collection = JSON.parse(readFileSync(COLLECTION, 'utf8'));
    assert.deepEqual(Object.keys(collection.schematics), [MIGRATION]);
    assert.equal(collection.schematics[MIGRATION].version, '23.0.0');
    assert.match(collection.schematics[MIGRATION].description, /agl-/);
});

test('the fixture app seeds every surface of AC-10, and the names AC-10 says must stay', () => {
    const all = [...INPUT.values()].join('\n');
    const seeds = [
        '.p-button',
        '.p-datatable-thead',
        '--p-primary-color',
        '[data-pc-section="root"]',
        '[data-p-disabled]',
        'styles: [`',
        'css: ({ dt }) =>',
        "By.css('.p-select')",
        `querySelector('[data-pc-name="button"]')`,
        `By.css('[data-pc-name="pcfilter"]')`,
        '[pButtonPT]',
        'pTooltipUnstyled',
        "[pt]=\"{ pcOverlay: { root: { class: 'p-select-overlay p-mine' } }, pcFilter:",
        'selectPt: SelectPassThrough = {\n    pcOverlay:',
        "\n    pcFilter: { root: 'p-4' }"
    ];
    for (const seed of seeds) assert.ok(all.includes(seed), `the fixture seeds ${seed}`);
    const kept = [/\bp-4\b/, /\bp-2\b/, /\.p-mine\b/];
    for (const name of kept) assert.match(all, name);
    assert.deepEqual([...EXPECTED.keys()], [...INPUT.keys()], 'the expected tree has the same files');
});

test('ng update turns the 22 app into the expected tree: 100% of the seeded names, and p-4, p-2 and .p-mine untouched', async () => {
    const { files } = await migrate(INPUT);
    assert.deepEqual([...files.keys()], [...EXPECTED.keys()], 'no file added or removed');
    for (const [name, want] of EXPECTED) assert.equal(files.get(name), want, name);
    const all = [...files.values()].join('\n');
    for (const name of [/\bp-4\b/, /\bp-2\b/, /\.p-mine\b/]) assert.match(all, name);
});

test('the report prints, with file:line, every place it cannot rewrite, and a summary of what it did', async () => {
    const { warnings, logs } = await migrate(INPUT);
    const places = warnings.filter((message) => /^src\//.test(message)).map((message) => message.split(' ')[0]);
    assert.deepEqual(places, ['src/app/kind-badge.ts:3', 'src/app/kind-badge.ts:5', 'src/app/kind-badge.ts:6', 'src/app/kind-badge.ts:7']);
    for (const message of warnings.filter((m) => /^src\//.test(m))) assert.match(message, /agl-/, 'each report says what to write');
    const info = logs.filter((entry) => entry.level === 'info').map((entry) => entry.message).join('\n');
    assert.match(info, /renamed .* in 9 of 9 file/, "kind-badge.ts too: its `p-tag-${kind}` becomes agl-tag-");
    assert.ok(warnings.some((message) => /4 place\(s\)/.test(message)), 'the count of places to check comes before them');
});

test('a second run changes nothing', async () => {
    const first = await migrate(INPUT);
    const second = await migrate(first.files);
    assert.deepEqual(second.files, first.files);
    assert.match(second.logs.map((entry) => entry.message).join('\n'), /renamed .* in 0 of 9 file/);
});

test('it reads only the sources of the app: node_modules, build output and caches stay, and so does every other kind of file', async () => {
    const untouched = new Map([
        ['node_modules/@anguless/angulux/fesm2022/button.mjs', "const c = 'p-button';"],
        ['node_modules/some-lib/styles.css', '.p-button { color: red; }'],
        ['dist/app/browser/styles.css', '.p-button{color:red}'],
        ['.angular/cache/x.css', '.p-button {}'],
        ['src/notes.md', 'Style `.p-button` with `--p-primary-color`.']
    ]);
    const { files } = await migrate(new Map([...INPUT, ...untouched]));
    for (const [name, text] of untouched) assert.equal(files.get(name), text, name);
    assert.equal(files.get('src/styles.scss'), EXPECTED.get('src/styles.scss'), 'the sources are still migrated');
});

test('an app that sets the theme prefix to p keeps the --p- variables, and the migration says so (AC-9)', async () => {
    const config = "provideAngulux({ theme: { preset: AppPreset, options: { prefix: 'p', darkModeSelector: '.dark' } } })";
    const { files, logs } = await migrate(new Map([...INPUT, ['src/app/app.config.ts', `export const providers = [${config}];\n`]]));
    assert.match(files.get('src/styles.scss'), /var\(--p-primary-color\)/);
    assert.match(files.get('src/styles.scss'), /\.agl-datatable-thead/, 'classes are still renamed');
    assert.match(logs.map((entry) => entry.message).join('\n'), /prefix.*'p'.*--p-/s);
    const elsewhere = new Map([
        ...INPUT,
        ['src/app/icons.ts', "export const icons = { check: { prefix: 'p', name: 'check' } };\n"],
        ['src/app/other.config.ts', "export const other = { theme: { options: { prefix: 'app' } } };\n"]
    ]);
    const { files: renamed } = await migrate(elsewhere);
    assert.match(renamed.get('src/styles.scss'), /var\(--agl-primary-color\)/, "without the theme option (prefix: 'p' outside options, or options with another prefix, is not it), the variables move to --agl-");
});

test('a file the rename refuses is reported with its name and left as it was; the others are still migrated', async () => {
    // rewriteTs holds each value of a template literal stylesheet with a marker 0_N_0; a stylesheet
    // that already holds one cannot be read back, and the core refuses it rather than guess.
    const refused = 'export const s = { styles: `.p-button-0_1_0 ${x} .p-select {}` };\n';
    const { files, warnings } = await migrate(new Map([...INPUT, ['src/app/odd.ts', refused]]));
    assert.equal(files.get('src/app/odd.ts'), refused);
    assert.ok(warnings.some((message) => message.startsWith('src/app/odd.ts: not migrated')), warnings.join('\n'));
    assert.equal(files.get('src/app/app.ts'), EXPECTED.get('src/app/app.ts'));
});
