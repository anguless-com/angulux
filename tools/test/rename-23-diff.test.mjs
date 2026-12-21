import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countBrandNames, diffSnapshots, normalizePage } from '../rename-23/snapshot-lib.mjs';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MAP_FILE, ROOT } from '../rename-23/map.mjs';

/** One showcase page as `e2e/rename-23-snapshot.probe.ts` writes it. */
const page = (overrides = {}) => ({
    page: '/button',
    demos: [
        [
            ['div', ['card'], []],
            ['button', ['p-button', 'p-component'], ['class=p-button p-component', 'data-pc-name=button', 'data-pc-section=root', 'type=button', 'pc12=', 'id=pn_id_7', '_ngcontent-ng-c42=', 'style=width: 3px']],
            ['span', ['p-button-label'], ['data-p-disabled=false', 'data-p=']]
        ]
    ],
    document: { styleAttributes: ['data-primevue-style-id', 'type'], customProperties: ['--p-primary-color', '--x-own'], layers: ['primeui'] },
    ...overrides
});

const snapshot = (...pages) => Object.fromEntries(pages.map((p) => [p.page, normalizePage(p)]));

test('normalizePage drops render noise and masks generated ids', () => {
    const [, button] = normalizePage(page()).demos[0];
    assert.deepEqual(button[2], ['data-pc-name=button', 'data-pc-section=root', 'id=pn_id_#', 'pc#=', 'type=button']);
});

test('two readings of the same page give no difference', () => {
    assert.deepEqual(diffSnapshots(snapshot(page()), snapshot(page())), []);
});

test('ids that differ only by their generated number give no difference', () => {
    const other = page();
    other.demos[0][1][2] = other.demos[0][1][2].map((a) => a.replace('pn_id_7', 'pn_id_31').replace('pc12', 'pc40'));
    assert.deepEqual(diffSnapshots(snapshot(page()), snapshot(other)), []);
});

test('a class planted in one snapshot is reported with its page, demo and element', () => {
    const planted = page();
    planted.demos[0][2][1] = ['p-button-label', 'p-x'];
    const differences = diffSnapshots(snapshot(page()), snapshot(planted));
    assert.equal(differences.length, 1);
    assert.equal(differences[0].page, '/button');
    assert.equal(differences[0].demo, 0);
    assert.equal(differences[0].element, 2);
    assert.match(differences[0].b, /p-x/);
});

test('a page, a demo or an element missing on one side is reported', () => {
    const fewer = page({ demos: [page().demos[0].slice(0, 2)] });
    assert.ok(diffSnapshots(snapshot(page()), snapshot(fewer)).some((d) => d.element === 2 && d.b === undefined));
    assert.ok(diffSnapshots(snapshot(page(), page({ page: '/tag' })), snapshot(page())).some((d) => d.page === '/tag' && d.b === undefined));
    assert.ok(diffSnapshots(snapshot(page()), snapshot(page({ demos: [] }))).some((d) => d.demo === 0 && d.b === undefined));
});

test('the document section is compared too', () => {
    const extra = page({ document: { ...page().document, layers: ['primeui', 'other'] } });
    assert.ok(diffSnapshots(snapshot(page()), snapshot(extra)).some((d) => d.page === '/button' && d.part === 'layers'));
});

test('countBrandNames counts every PrimeNG DOM name of the spec, plus the generated-id prefixes', () => {
    const counts = countBrandNames(snapshot(page()));
    assert.equal(counts.pages, 1);
    assert.equal(counts.demos, 1);
    assert.equal(counts.elements, 3);
    assert.equal(counts.dom.classes, 3);
    assert.equal(counts.dom.dataPc, 2);
    assert.equal(counts.dom.dataP, 2);
    assert.equal(counts.document.styleAttributes, 1);
    assert.equal(counts.document.customProperties, 1);
    assert.equal(counts.document.layers, 1);
    assert.equal(counts.total, 10);
    assert.equal(counts.generatedIds.attrSelector, 1);
    assert.equal(counts.generatedIds.idValues, 1);
    assert.deepEqual(counts.top.classes[0], ['p-button', 1]);
});

test('a class token like p-4 is still a p- class: the count does not guess which ones are ours', () => {
    const utility = page({ demos: [[['div', ['p-4'], []]]] });
    assert.equal(countBrandNames(snapshot(utility)).dom.classes, 1);
});

test('with a rename map, the renamed build matches the original', () => {
    const map = {
        classes: { 'p-button': 'agl-button', 'p-component': 'agl-component' },
        classPrefixes: { 'p-button-': 'agl-button-' },
        attributes: { 'data-pc-name': 'data-agl-name', 'data-pc-section': 'data-agl-section', 'data-p-disabled': 'data-agl-disabled', 'data-p': 'data-agl' },
        cssVarPrefix: { from: '--p-', to: '--agl-' },
        styleIdAttribute: { from: 'data-primevue-style-id', to: 'data-agl-style-id' },
        layer: { from: 'primeui', to: 'angulux' }
    };
    const renamed = page({
        demos: [
            [
                ['div', ['card'], []],
                ['button', ['agl-button', 'agl-component'], ['data-agl-name=button', 'data-agl-section=root', 'type=button', 'pc12=', 'id=pn_id_7']],
                ['span', ['agl-button-label'], ['data-agl-disabled=false', 'data-agl=']]
            ]
        ],
        document: { styleAttributes: ['data-agl-style-id', 'type'], customProperties: ['--agl-primary-color', '--x-own'], layers: ['angulux'] }
    });
    assert.notDeepEqual(diffSnapshots(snapshot(page()), snapshot(renamed)), []);
    assert.deepEqual(diffSnapshots(snapshot(page()), snapshot(renamed), map), []);
    assert.equal(countBrandNames(snapshot(renamed)).total, 0);
});

/* Computed-style parity (plan T2.13, spec AC-6): the probe run with SNAPSHOT_STYLES=1 adds `styles`. */

const PROPERTIES = ['animation-name', 'background-color', 'color', 'transform'];
const styled = (overrides = {}, styles = {}) =>
    page({
        styles: {
            properties: PROPERTIES,
            root: { '--p-primary-color': 'rgb(16, 185, 129)', '--x-own': '1px' },
            demos: [
                [
                    { s: ['none', 'rgba(0, 0, 0, 0)', 'rgb(0, 0, 0)', 'none'] },
                    { s: ['none', 'rgb(16, 185, 129)', 'rgb(255, 255, 255)', 'none'], before: ['none', 'rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)', 'none'] },
                    { s: ['p-progressspinner-dash', 'rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)', 'matrix(1, 0, 0, 1, 0, 0)'] }
                ]
            ],
            ...styles
        },
        ...overrides
    });
const REAL_MAP = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));

test('styles: two readings of the same build give no difference, and normalizePage keeps them', () => {
    assert.deepEqual(normalizePage(styled()).styles.properties, PROPERTIES);
    assert.deepEqual(diffSnapshots(snapshot(styled()), snapshot(styled())), []);
});

test('styles: a planted colour is reported on its element, with the property and both values', () => {
    const planted = styled();
    planted.styles.demos[0][1].s[1] = 'rgb(1, 2, 3)';
    assert.deepEqual(diffSnapshots(snapshot(styled()), snapshot(planted)), [
        { page: '/button', demo: 0, element: 1, node: 'button.p-button.p-component', part: 'style', property: 'background-color', a: 'rgb(16, 185, 129)', b: 'rgb(1, 2, 3)' }
    ]);
});

test('diff.mjs prints a style difference with its element and property, and tallies the properties', () => {
    const dir = mkdtempSync(join(tmpdir(), 'agl-style-diff-'));
    const write = (name, value) => {
        mkdirSync(join(dir, name));
        writeFileSync(join(dir, name, 'button.json'), JSON.stringify(value));
    };
    const planted = styled();
    planted.styles.demos[0][1].s[1] = 'rgb(1, 2, 3)';
    write('a', styled());
    write('b', planted);
    write('c', styled());
    const run = (...args) => spawnSync(process.execPath, [join(ROOT, 'tools/rename-23/diff.mjs'), 'diff', ...args], { encoding: 'utf8' });
    const found = run(join(dir, 'a'), join(dir, 'b'));
    assert.equal(found.status, 1);
    assert.match(found.stdout, /^ {2}demo 0 element 1 button\.p-button\.p-component style background-color\n {4}a: rgb\(16, 185, 129\)\n {4}b: rgb\(1, 2, 3\)$/m);
    assert.match(found.stdout, /^by property: background-color 1$/m);
    const none = run(join(dir, 'a'), join(dir, 'c'));
    assert.equal(none.status, 0);
    assert.doesNotMatch(none.stdout, /by property/);
    rmSync(dir, { recursive: true, force: true });
});

test('styles: a pseudo-element and a root variable are compared too', () => {
    const other = styled();
    other.styles.demos[0][1].before[2] = 'rgb(0, 0, 0)';
    other.styles.root['--x-own'] = '2px';
    assert.deepEqual(
        diffSnapshots(snapshot(styled()), snapshot(other)).map((d) => [d.part, d.property, d.a, d.b]),
        [
            ['root', '--x-own', '1px', '2px'],
            ['style::before', 'color', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)']
        ]
    );
    const gone = styled();
    delete gone.styles.demos[0][1].before;
    assert.deepEqual(diffSnapshots(snapshot(styled()), snapshot(gone)).map((d) => [d.part, d.a, d.b]), [['style::before', 'present', undefined]]);
});

test('styles: a snapshot without them against one with them is one difference per page, not a silent pass', () => {
    assert.deepEqual(diffSnapshots(snapshot(page()), snapshot(styled())).map((d) => [d.part, d.a, d.b]), [['styles', undefined, 'present']]);
});

test('with the rename map: generated prefixes, variable names and keyframes in values follow the rename', () => {
    const renamed = styled(
        {
            demos: [
                [
                    ['div', ['card'], []],
                    ['button', ['agl-button', 'agl-component'], ['data-agl-name=button', 'data-agl-section=root', 'type=button', 'agl31=', 'id=agl_id_9', 'aria-controls=agl_id_9_list']],
                    ['span', ['agl-button-label'], ['data-agl-disabled=false', 'data-agl=']]
                ]
            ],
            document: { styleAttributes: ['data-angulux-style-id', 'type'], customProperties: ['--agl-primary-color', '--x-own'], layers: ['angulux'] }
        },
        { root: { '--agl-primary-color': 'rgb(16, 185, 129)', '--x-own': '1px' } }
    );
    renamed.styles.demos[0][2].s[0] = 'agl-progressspinner-dash';
    const original = styled();
    original.demos[0][1][2] = [...original.demos[0][1][2], 'aria-controls=pui_id_3_list'];
    assert.deepEqual(diffSnapshots(snapshot(original), snapshot(renamed), REAL_MAP), []);
    const renamedAgain = normalizePage(renamed);
    assert.deepEqual(renamedAgain.demos[0][1][2].filter((a) => /agl#|agl_id_/.test(a)), ['agl#=', 'aria-controls=agl_id_#_list', 'id=agl_id_#'], 'the 23 generated numbers are masked like the 22 ones');
    renamed.styles.root['--agl-primary-color'] = 'rgb(0, 0, 0)';
    assert.deepEqual(
        diffSnapshots(snapshot(original), snapshot(renamed), REAL_MAP).map((d) => [d.part, d.property, d.a, d.b]),
        [['root', '--agl-primary-color', 'rgb(16, 185, 129)', 'rgb(0, 0, 0)']]
    );
});

test('how many generated attributes an element carries is render noise: a server and a client number that coincide are one attribute', () => {
    // Live 22: the prerender worker had rendered other pages (pc49) before the client stamped pc1.
    // Rehearsal: both numbered 1, so the second stamp set the same attribute again.
    const twice = page();
    twice.demos[0][1][2] = [...twice.demos[0][1][2], 'pc49=', 'pn_id_29=', 'pn_id_3='];
    const once = page();
    once.demos[0][1][2] = [...once.demos[0][1][2], 'pn_id_3='];
    assert.deepEqual(normalizePage(twice).demos[0][1][2], ['data-pc-name=button', 'data-pc-section=root', 'id=pn_id_#', 'pc#=', 'pn_id_#=', 'type=button']);
    assert.deepEqual(diffSnapshots(snapshot(twice), snapshot(once)), []);
});

test('with the rename map: a pt key in data-pc-name and our class names inside attribute values follow the rename', () => {
    const original = page();
    original.demos[0][1][2] = ['data-pc-name=pcinputtext', 'data-scrollselectors=.p-treetable-scrollable-body', 'name=p-anchored-overlay', 'icon=pi pi-user', 'label=p-4'];
    const renamed = page();
    renamed.demos[0][1] = ['button', ['agl-button', 'agl-component'], ['data-agl-name=aglinputtext', 'data-scrollselectors=.agl-treetable-scrollable-body', 'name=agl-anchored-overlay', 'icon=pi pi-user', 'label=p-4']];
    renamed.demos[0][2] = ['span', ['agl-button-label'], ['data-agl-disabled=false', 'data-agl=']];
    const elementDifferences = (a, b) => diffSnapshots(snapshot(a), snapshot(b), REAL_MAP).filter((d) => d.element !== undefined);
    assert.deepEqual(elementDifferences(original, renamed), []);
    const wrong = structuredClone(renamed);
    wrong.demos[0][1][2][0] = 'data-agl-name=pcinputtext';
    assert.equal(elementDifferences(original, wrong).length, 1, 'a pt key left unrenamed is a difference');
});

test('a generated id inside a style value is masked, and follows the rename through the map', () => {
    const original = styled();
    original.styles.demos[0][0].s[3] = 'url("#pui_id_1")';
    const later = styled();
    later.styles.demos[0][0].s[3] = 'url("#pui_id_7")';
    assert.deepEqual(diffSnapshots(snapshot(original), snapshot(later)), []);
    const renamed = styled({}, { root: { '--agl-primary-color': 'rgb(16, 185, 129)', '--x-own': '1px' } });
    renamed.styles.demos[0][0].s[3] = 'url("#agl_id_9")';
    renamed.styles.demos[0][2].s[0] = 'agl-progressspinner-dash';
    const styleDifferences = diffSnapshots(snapshot(original), snapshot(renamed), REAL_MAP).filter((d) => d.property);
    assert.deepEqual(styleDifferences, []);
});

test('with the rename map: pn_id_ and pui_id_ names on one element become one agl_id_ name, as 23 has one counter for both', () => {
    const original = page();
    original.demos[0][2][2] = ['pn_id_3=', 'pui_id_5='];
    const renamed = page();
    renamed.demos[0][1] = ['button', ['agl-button', 'agl-component'], ['data-agl-name=button', 'data-agl-section=root', 'type=button', 'agl12=', 'id=agl_id_7']];
    renamed.demos[0][2] = ['span', ['agl-button-label'], ['agl_id_8=']];
    const elementDifferences = diffSnapshots(snapshot(original), snapshot(renamed), REAL_MAP).filter((d) => d.element !== undefined);
    assert.deepEqual(elementDifferences, []);
});
