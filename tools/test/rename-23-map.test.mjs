import { test } from 'node:test';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { MAP_FILE, NOT_CLASSES, ONE_OFF, ROOT, checkCommittedMap, codeClassNames, collect, cssClassNames, dataAttributeNames, pInputNames, pcNames, serializeMap } from '../rename-23/map.mjs';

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

// ── the other names (T2.3) ──

test('data attributes: data-p, data-p-* and data-pc-* become data-agl…, and a name only in a comment stays out', () => {
    const attributes = Object.entries(map.attributes);
    assert.ok(attributes.length >= 23, `${attributes.length} data attributes`);
    for (const [from, to] of attributes) {
        assert.match(from, /^data-pc?(-[a-z][a-z0-9]*)*$/);
        assert.equal(to, from.replace(/^data-pc?/, 'data-agl'), from);
    }
    for (const name of ['data-p', 'data-p-disabled', 'data-p-icon', 'data-pc-name', 'data-pc-section', 'data-pc-extend', 'data-pc-group-section']) assert.ok(Object.hasOwn(map.attributes, name), name);
    assert.ok(!Object.hasOwn(map.attributes, 'data-pc-id'), 'data-pc-id appears only in a comment of basecomponent.ts');
    const found = dataAttributeNames("// data-pc-commented\nconst t = `<div [attr.data-p-highlight]=\"x\" data-primevue-style-id=\"y\">`; el.closest('[data-pc-section=\"root\"]');");
    assert.deepEqual([...found].sort(), ['data-p-highlight', 'data-pc-section']);
});

test('inputs: the 15 p… inputs of the published API become agl…, the same list the name exceptions hold', () => {
    const exceptions = JSON.parse(readFileSync(join(ROOT, 'tools/codemod/name-exceptions.json'), 'utf8')).publicApiNames;
    assert.deepEqual(Object.keys(map.inputs).sort(), [...exceptions].sort());
    for (const [from, to] of Object.entries(map.inputs)) assert.equal(to, `agl${from.slice(1)}`);
    const found = pInputNames(`class A {
        pButtonPT = input<any>();
        pTooltipUnstyled = input.required<boolean>();
        pOther = input('pNotAnAlias');
        label = input('', { alias: 'pAliased' });
        @Input('pDecorated') x: string;
        pPlain = signal(0);
    }`);
    assert.deepEqual([...found].sort(), ['pAliased', 'pButtonPT', 'pDecorated', 'pOther', 'pTooltipUnstyled']);
});

test('pc names: every pc… identifier, pass-through key or not, with its $ kept, and none read from a comment', () => {
    const keys = Object.entries(map.ptKeys);
    assert.ok(keys.length >= 124, `${keys.length} pc names`);
    for (const [from, to] of keys) {
        assert.match(from, /^\$?pc[A-Z]\w*$/);
        assert.equal(to, from.replace(/^(\$?)pc/, '$1agl'), from);
    }
    for (const name of ['pcOverlay', 'pcSortBadge', 'pcFluid', 'pcTabs', '$pcButton']) assert.ok(Object.hasOwn(map.ptKeys, name), name);
    assert.ok(!Object.hasOwn(map.ptKeys, 'pcChild'), 'pcChild appears only in a JSDoc of basecomponent.ts');
    const found = pcNames(`
        // pcCommented in a comment
        interface P { pcBadge?: object; 'pcQuoted'?: object }
        enum C { pcSortBadge = 'p-x' }
        class A { $pcButton = inject(X); pcFluid = null; t = \`<agl-badge [pt]="ptm('pcInTemplate')">\`; }
    `);
    assert.deepEqual([...found].sort(), ['$pcButton', 'pcBadge', 'pcFluid', 'pcInTemplate', 'pcQuoted', 'pcSortBadge']);
});

test('one-off names: the CSS variable prefix, the style-tag attribute, the layer and the generated prefixes', () => {
    assert.deepEqual(map.cssVarPrefix, { from: '--p-', to: '--agl-' });
    assert.deepEqual(map.styleIdAttribute, { from: 'data-primevue-style-id', to: 'data-angulux-style-id' });
    assert.deepEqual(map.layer, { from: 'primeui', to: 'angulux' });
    assert.deepEqual(map.generated, { attribute: { from: 'pc', to: 'agl' }, ids: { pn_id_: 'agl_id_', pui_id_: 'agl_id_' } });
});

test('no attribute target is written anywhere, and no input or pc-name target is an identifier already', () => {
    const files = execFileSync('git', ['ls-files', '-z', '--', 'packages/*/src/*.ts', 'apps/*/src/*.ts'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
    const identifiers = new Set();
    let text = '';
    for (const file of files) {
        const source = readFileSync(join(ROOT, file), 'utf8');
        text += source;
        const visit = (node) => {
            if (ts.isIdentifier(node)) identifiers.add(node.text);
            ts.forEachChild(node, visit);
        };
        visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false));
    }
    assert.ok(identifiers.has('pcFluid'), 'the identifier scan read nothing');
    for (const to of Object.values(map.attributes)) assert.ok(!text.includes(to), `${to} is already written somewhere`);
    // A pc-name target may share its spelling with a directive selector string ("[aglBadge]"):
    // one is a key, the other an attribute, and they never meet. Identifiers would clash.
    const clashes = [...Object.values(map.inputs), ...Object.values(map.ptKeys)].filter((to) => identifiers.has(to));
    assert.deepEqual(clashes, []);
});

/** A checkout with just the files the generator reads, committed so `git ls-files` sees them. */
function fixtureRepo(files) {
    const root = mkdtempSync(join(tmpdir(), 'rename-map-'));
    const all = { ...files };
    for (const { evidence: [file, line] } of Object.values(ONE_OFF)) all[file] = `${all[file] ?? ''}\n// ${line}\n`;
    for (const [file, text] of Object.entries(all)) {
        mkdirSync(join(root, dirname(file)), { recursive: true });
        writeFileSync(join(root, file), text);
    }
    mkdirSync(join(root, 'tools/rename-23'), { recursive: true });
    const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    git('add', '-A');
    return { root, git, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

test('a class added to the styles without regenerating the map fails the check, until the map is regenerated', () => {
    const fixture = fixtureRepo({
        'packages/angulux-styles/src/x/index.ts': 'export const style = `.p-x { color: red }`;\n',
        'packages/angulux/src/x/x.ts': "const classes = { root: 'p-x p-component' };\n"
    });
    try {
        const map = join(fixture.root, MAP_FILE);
        writeFileSync(map, serializeMap(collect(fixture.root).map));
        assert.equal(checkCommittedMap(fixture.root).ok, true);
        writeFileSync(join(fixture.root, 'packages/angulux-styles/src/x/index.ts'), 'export const style = `.p-x { color: red } .p-new { color: blue }`;\n');
        const stale = checkCommittedMap(fixture.root);
        assert.equal(stale.ok, false);
        assert.match(stale.message, /Run: node tools\/rename-23\/map\.mjs/);
        writeFileSync(map, serializeMap(collect(fixture.root).map));
        assert.equal(checkCommittedMap(fixture.root).ok, true);
        assert.equal(JSON.parse(readFileSync(map, 'utf8')).classes['p-new'], 'agl-new');
    } finally {
        fixture.cleanup();
    }
});

test('the generator stops when two names would get one target, and when a one-off name loses its source line', () => {
    const clash = fixtureRepo({ 'packages/angulux/src/x/x.ts': "setAttribute(el, 'data-p-name', '1'); setAttribute(el, 'data-pc-name', 'x');\n" });
    try {
        assert.throws(() => collect(clash.root), /"data-p-name" and "data-pc-name" would both become "data-agl-name"/);
    } finally {
        clash.cleanup();
    }
    const gone = fixtureRepo({});
    try {
        const [file, line] = ONE_OFF.layer.evidence;
        writeFileSync(join(gone.root, file), readFileSync(join(gone.root, file), 'utf8').replace(line, 'the layer is named elsewhere now'));
        assert.throws(() => collect(gone.root), /layer: .* no longer holds/);
    } finally {
        gone.cleanup();
    }
});

test('check:names fails on a stale rename map before the rename: it runs the same comparison', () => {
    const gate = readFileSync(join(ROOT, 'tools/codemod/scan-prime-names.mjs'), 'utf8');
    assert.match(gate, /import \{[^}]*\bcheckCommittedMap\b[^}]*\} from '\.\.\/rename-23\/map\.mjs';/);
    assert.match(gate, /\} else \{\n\s+const renameMap = checkCommittedMap\(ROOT\);\n\s+if \(!renameMap\.ok\) \{[\s\S]*?process\.exit\(1\);/);
});

test('keyframes: every @keyframes the styles define with p-, by the class rule', () => {
    const defined = new Set();
    for (const file of execFileSync('git', ['ls-files', '--', 'packages/angulux-styles/src', 'packages/angulux-themes/src', 'packages/angulux/src', 'packages/angulux-utils/src'], { cwd: ROOT, encoding: 'utf8' }).split('\n')) {
        if (!file.endsWith('.ts') || file.endsWith('.spec.ts')) continue;
        for (const [, name] of readFileSync(join(ROOT, file), 'utf8').matchAll(/@keyframes\s+(p-[\w-]+)/g)) defined.add(name);
    }
    assert.ok(defined.size >= 30, `only ${defined.size} keyframes found`);
    assert.deepEqual(Object.keys(map.keyframes).sort(), [...defined].sort());
    for (const [from, to] of Object.entries(map.keyframes)) assert.equal(to, `agl-${from.slice(2)}`);
});
