import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATTRIBUTES, ELEMENTS } from '../src/selector-map.mjs';
import { BY_NODE_TYPE, DEFAULT_SLOT, ENTRIES, GONE_INPUTS, GONE_SLOTS, INPUTS, OBJECT_STYLES, SLOTS, SLOT_NAMES, SYMBOLS, componentOf } from '../src/template-map.mjs';

// The package ships without this repository, so it carries the names. These tests hold them to the corpus,
// which is read from the source of the library and gated against drift.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const library = resolve(root, 'packages/angulux/src');
const { modules } = JSON.parse(readFileSync(resolve(root, 'corpus/corpus.json'), 'utf8'));
const declarations = modules.flatMap((module) => module.declarations);
const elementsOf = (declaration) => declaration.selector.split(',').map((s) => s.trim()).filter((s) => s.startsWith('agl-'));
const inputsOf = (declaration) => [...(declaration.inputs ?? []), ...(declaration.outputs ?? [])].map(({ name }) => name);

test('the templates of every component are those the library reads', () => {
    const expected = {};

    for (const declaration of declarations) {
        if (!declaration.slots?.length) continue;
        for (const element of elementsOf(declaration)) expected[componentOf('p-' + element.slice(4))] = declaration.slots.map(({ name }) => name).sort();
    }
    assert.deepEqual(Object.fromEntries(Object.entries(SLOTS).map(([component, slots]) => [component, [...slots].sort()])), expected);
});

test('a name that pTemplate had leads to a template that is there', () => {
    for (const [component, names] of Object.entries(SLOT_NAMES)) for (const slot of Object.values(names)) assert.ok(SLOTS[component].includes(slot), `${component} #${slot}`);
    for (const [component, slot] of Object.entries(DEFAULT_SLOT)) assert.ok(SLOTS[component].includes(slot), `${component} #${slot}`);
    for (const component of BY_NODE_TYPE) assert.ok(SLOTS[component].includes('node'), component);
});

test('what is said to be gone is gone: a template or an input that the library gains has to leave these lists', () => {
    const known = new Set(Object.keys(ELEMENTS).map(componentOf));

    for (const [component, slots] of Object.entries(GONE_SLOTS)) {
        assert.ok(known.has(component), component);
        for (const slot of slots) assert.ok(!SLOTS[component].includes(slot), `${component} #${slot}`);
    }
    for (const [component, inputs] of Object.entries(GONE_INPUTS)) {
        const declaration = declarations.find((d) => elementsOf(d).some((element) => componentOf('p-' + element.slice(4)) === component));

        assert.ok(declaration, component);
        for (const input of inputs) assert.ok(!inputsOf(declaration).includes(input), `${component} ${input}`);
    }
});

test('every input and output with the prefix of the library has its old name in a map', () => {
    const named = new Set(declarations.flatMap(inputsOf).filter((name) => /^agl[A-Z]/.test(name)));
    const mapped = new Set([...Object.values(ATTRIBUTES), ...Object.values(INPUTS)]);

    assert.deepEqual([...named].filter((name) => !mapped.has(name)), []);
    assert.deepEqual(Object.values(INPUTS).filter((name) => !named.has(name)), []);
});

test('a style is an object only where the type of the input says so', () => {
    const expected = {};

    for (const declaration of declarations) {
        const names = (declaration.inputs ?? []).filter(({ type }) => /\[klass: string\]: unknown/.test(type) && !/\bstring \|/.test(type)).map(({ name }) => name);

        if (names.length) expected[componentOf('p-' + elementsOf(declaration)[0].slice(4))] = names.sort();
    }
    assert.deepEqual(OBJECT_STYLES, expected);
});

test('the entry points are those the library has', () => {
    const missing = modules.map(({ name }) => name).filter((name) => !ENTRIES.has(name));

    assert.deepEqual(missing, [], 'a module that ships is not in ENTRIES');
    assert.deepEqual([...ENTRIES].filter((name) => !existsSync(resolve(library, name))), []);
});

test('the renamed classes, types and functions are exported under their new names', () => {
    const source = ['config', 'api'].flatMap((entry) => readdirSync(resolve(library, entry)).map((file) => readFileSync(resolve(library, entry, file), 'utf8'))).join('\n');

    for (const name of Object.values(SYMBOLS)) assert.match(source, new RegExp(`export (?:abstract )?(?:class|type|interface|const|function) ${name}\\b`));
});
