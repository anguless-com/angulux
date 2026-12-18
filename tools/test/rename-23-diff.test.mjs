import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countBrandNames, diffSnapshots, normalizePage } from '../rename-23/snapshot-lib.mjs';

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
