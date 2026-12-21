/**
 * Reads, counts and compares the DOM snapshots that `e2e/rename-23-snapshot.probe.ts` writes: one
 * JSON file per showcase page, with every element of every demo as `[tag, classes, attributes]`
 * and the names the document carries outside the demos (style-tag attributes, CSS custom
 * properties declared in the stylesheets, CSS layer names).
 *
 * The probe records the page as the browser has it. What changes from one render to the next is
 * taken out here, so two readings of the same build compare equal: inline styles, Angular's
 * encapsulation attributes, and the counter at the end of every generated id (`pn_id_7`, the
 * per-component attribute `pc12`; in 23, `agl_id_7` and `agl12`). How many generated attributes
 * an element carries is noise as well: the prerender stamps one and hydration stamps another, and
 * when the two numbers coincide (a prerender worker that rendered no page before this one) they
 * are one attribute. So each masked name is kept once.
 *
 * Run with SNAPSHOT_STYLES=1, the probe also records `styles` (plan T2.13, spec AC-6): the computed
 * style of every element of every demo, of its ::before and ::after when they render, and the value
 * of every declared custom property on :root, with infinite animations paused at their start.
 * `diffSnapshots` compares them property by property.
 *
 * Used for the PrimeNG trace removal (spec `primeng-trace-removal`, AC-4, AC-5, AC-13): the 22.x
 * DOM must stay put, and the 23 build must carry no PrimeNG DOM name while matching 22.x once
 * its names are mapped back through the rename map.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { libraryClassName } from './rewrite-core.mjs';

/** Render noise, plus `class`: the class list is recorded on its own, where a rename map can reach it. */
const NOISE_ATTRIBUTE = /^(?:class|style|ngh|ng-version|ng-reflect-.*|_ngcontent-.*|_nghost-.*)$/;
const GENERATED_ID = /\b(pn_id_|pui_id_|agl_id_|pc|agl)\d+/g;
const GENERATED_NAME = /^(pn_id_|pui_id_|agl_id_|pc|agl)\d+$/;

const nameOf = (attribute) => attribute.slice(0, attribute.indexOf('=') === -1 ? attribute.length : attribute.indexOf('='));
const valueOf = (attribute) => (attribute.includes('=') ? attribute.slice(attribute.indexOf('=') + 1) : '');

function normalizeElement([tag, classes, attributes]) {
    return [
        tag,
        classes.filter((name) => !name.startsWith('ng-')).sort(),
        [
            ...new Set(
                attributes
                    .filter((attribute) => !NOISE_ATTRIBUTE.test(nameOf(attribute)))
                    .map((attribute) => {
                        const generated = GENERATED_NAME.exec(nameOf(attribute));
                        const name = generated ? `${generated[1]}#` : nameOf(attribute);
                        return `${name}=${valueOf(attribute).replace(GENERATED_ID, '$1#')}`;
                    })
            )
        ].sort()
    ];
}

const maskStyle = (values) => values && values.map((value) => value.replace(GENERATED_ID, '$1#'));

/** Computed values with their generated ids masked, as attribute values are (an SVG icon's `clip-path: url("#pui_id_3")`). */
function normalizeStyles(styles) {
    return {
        properties: styles.properties,
        root: Object.fromEntries(Object.entries(styles.root).map(([name, value]) => [name, value.replace(GENERATED_ID, '$1#')])),
        demos: styles.demos.map((demo) =>
            demo.map(({ s, before, after }) => ({ s: maskStyle(s), ...(before && { before: maskStyle(before) }), ...(after && { after: maskStyle(after) }) }))
        )
    };
}

/** One page as the probe wrote it → the form every comparison and count works on. */
export function normalizePage(page) {
    return {
        page: page.page,
        demos: page.demos.map((demo) => demo.map(normalizeElement)),
        document: {
            styleAttributes: [...new Set(page.document.styleAttributes)].sort(),
            customProperties: [...new Set(page.document.customProperties)].sort(),
            layers: [...new Set(page.document.layers)].sort()
        },
        ...(page.styles && { styles: normalizeStyles(page.styles) })
    };
}

/** A snapshot directory → `{ [page]: normalized page }`. */
export function readSnapshot(dir) {
    const pages = readdirSync(dir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => normalizePage(JSON.parse(readFileSync(join(dir, file), 'utf8'))));
    if (pages.length === 0) throw new Error(`no snapshot pages in ${dir}`);
    return Object.fromEntries(pages.map((page) => [page.page, page]));
}

const isBrandClass = (name) => name.startsWith('p-');
const isDataPc = (name) => name.startsWith('data-pc-');
const isDataP = (name) => name === 'data-p' || name.startsWith('data-p-');

function tally(into, name) {
    into.set(name, (into.get(name) ?? 0) + 1);
}

const ranked = (tallies) => [...tallies].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));

/**
 * Every PrimeNG DOM name in the snapshot, as the spec defines them: `p-` class tokens, `data-pc-*`,
 * `data-p-*` and `data-p` attributes inside the demos; `data-primevue-*` style-tag attributes,
 * `--p-*` custom properties and the `primeui` layer in the document (counted once per page).
 * `generatedIds` counts the generated-id prefixes as well, which the spec does not list: elements
 * with a `pc12` attribute (how many such attributes one element carries is render noise, so each
 * counts once; the spec's inventory of 19/12 counted 2,116 attributes, 839 elements) and values
 * naming `pn_id_` / `pui_id_`.
 */
export function countBrandNames(snapshot) {
    const classes = new Map();
    const attributes = new Map();
    const customProperties = new Map();
    const counts = {
        pages: 0,
        demos: 0,
        elements: 0,
        dom: { classes: 0, dataPc: 0, dataP: 0 },
        document: { styleAttributes: 0, customProperties: 0, layers: 0 },
        generatedIds: { attrSelector: 0, idValues: 0 }
    };

    for (const page of Object.values(snapshot)) {
        counts.pages++;
        counts.demos += page.demos.length;
        for (const [, classList, attributeList] of page.demos.flat()) {
            counts.elements++;
            for (const name of classList.filter(isBrandClass)) {
                counts.dom.classes++;
                tally(classes, name);
            }
            for (const attribute of attributeList) {
                const name = nameOf(attribute);
                if (isDataPc(name)) counts.dom.dataPc++;
                if (isDataP(name)) counts.dom.dataP++;
                if (isDataPc(name) || isDataP(name)) tally(attributes, name);
                if (name === 'pc#') counts.generatedIds.attrSelector++;
                if (/\b(?:pn_id_|pui_id_)#/.test(valueOf(attribute))) counts.generatedIds.idValues++;
            }
        }
        counts.document.styleAttributes += page.document.styleAttributes.filter((name) => name.startsWith('data-primevue')).length;
        const declared = page.document.customProperties.filter((name) => name.startsWith('--p-'));
        counts.document.customProperties += declared.length;
        declared.forEach((name) => tally(customProperties, name));
        counts.document.layers += page.document.layers.filter((name) => name === 'primeui').length;
    }

    counts.total = Object.values(counts.dom).reduce((a, b) => a + b, 0) + Object.values(counts.document).reduce((a, b) => a + b, 0);
    counts.top = { classes: ranked(classes), attributes: ranked(attributes), customProperties: ranked(customProperties) };
    return counts;
}

/** The generated names of a value (`pn_id_#`, `pui_id_#`, `pc#`) as the rename map's `generated` entry renames them. */
function mapGenerated(value, map) {
    if (!map.generated) return value;
    let out = value;
    for (const [from, to] of Object.entries(map.generated.ids ?? {})) out = out.replaceAll(`${from}#`, `${to}#`);
    const { from, to } = map.generated.attribute ?? {};
    return from ? out.replace(/(?<![\w-])([a-z]+)#/g, (whole, name) => (name === from ? `${to}#` : whole)) : out;
}

/** A computed value through the map: a keyframes name (`animation-name`), a theme variable and a generated id named in it. */
function mapValue(value, map) {
    const prefix = map.cssVarPrefix;
    return mapGenerated(value, map).replace(/(?<![\w-])(?:--)?p-[\w-]*/g, (token) => {
        if (prefix && token.startsWith(prefix.from)) return prefix.to + token.slice(prefix.from.length);
        return map.keyframes?.[token] ?? token;
    });
}

/** A `p-` word of the library inside an attribute value (`.p-treetable-scrollable-body`, a motion name). */
const LIBRARY_WORD = /(?<![\w-])p-[\w-]+/g;

/**
 * An attribute value through the map: generated names, the library's `p-` words (by the rule the
 * rename applies to the library's own text), and in `data-pc-name` a pass-through key, which the
 * library writes lowercased (`pcinputtext`).
 */
function mapAttributeValue(name, value, map) {
    const families = { classes: {}, classPrefixes: {}, keyframes: {}, ...map };
    const mapped = mapGenerated(value, map).replace(LIBRARY_WORD, (word) => libraryClassName(word, families) ?? word);
    if (name !== 'data-pc-name' || !map.ptKeys) return mapped;
    const key = Object.entries(map.ptKeys).find(([from]) => from.toLowerCase() === mapped);
    return key ? key[1].toLowerCase() : mapped;
}

/** Renames one element's names through a rename map (the plan's `rename-map.json` contract). */
function mapElement([tag, classes, attributes], map) {
    const mapClass = (name) => {
        if (map.classes?.[name]) return map.classes[name];
        const prefix = Object.keys(map.classPrefixes ?? {}).find((from) => name.startsWith(from));
        return prefix ? map.classPrefixes[prefix] + name.slice(prefix.length) : name;
    };
    const mapAttribute = (attribute) => {
        const name = nameOf(attribute);
        return `${mapGenerated(map.attributes?.[name] ?? name, map)}=${mapAttributeValue(name, valueOf(attribute), map)}`;
    };
    return [tag, classes.map(mapClass).sort(), [...new Set(attributes.map(mapAttribute))].sort()];
}

function mapDocument(document, map) {
    const swap = (rule, name) => (rule && name === rule.from ? rule.to : name);
    const prefix = map.cssVarPrefix;
    return {
        styleAttributes: document.styleAttributes.map((name) => swap(map.styleIdAttribute, name)).sort(),
        customProperties: document.customProperties.map((name) => (prefix && name.startsWith(prefix.from) ? prefix.to + name.slice(prefix.from.length) : name)).sort(),
        layers: document.layers.map((name) => swap(map.layer, name)).sort()
    };
}

const render = (element) => (element ? `${element[0]}.${element[1].join('.')}[${element[2].join('][')}]` : undefined);

const STYLE_PARTS = [
    ['s', 'style'],
    ['before', 'style::before'],
    ['after', 'style::after']
];

/** Every property of two style readings that differs, the values of `a` mapped first; `properties` name the positions. */
function styleDifferences(a, b, properties, map, at) {
    const differences = [];
    for (const [key, part] of STYLE_PARTS) {
        const left = a?.[key];
        const right = b?.[key];
        if (!left && !right) continue;
        if (!left || !right) {
            differences.push({ ...at, part, a: left && 'present', b: right && 'present' });
            continue;
        }
        const leftByName = new Map(properties.a.map((name, index) => [name, left[index]]));
        const rightByName = new Map(properties.b.map((name, index) => [name, right[index]]));
        for (const property of [...new Set([...leftByName.keys(), ...rightByName.keys()])]) {
            const x = leftByName.has(property) && map ? mapValue(leftByName.get(property), map) : leftByName.get(property);
            const y = rightByName.get(property);
            if (x !== y) differences.push({ ...at, part, property, a: x, b: y });
        }
    }
    return differences;
}

/** The declared custom properties on :root, names and values of `a` mapped first. */
function rootDifferences(a, b, map, page) {
    const prefix = map?.cssVarPrefix;
    const left = Object.fromEntries(
        Object.entries(a).map(([name, value]) => [prefix && name.startsWith(prefix.from) ? prefix.to + name.slice(prefix.from.length) : name, map ? mapValue(value, map) : value])
    );
    return [...new Set([...Object.keys(left), ...Object.keys(b)])]
        .sort()
        .filter((property) => left[property] !== b[property])
        .map((property) => ({ page, part: 'root', property, a: left[property], b: b[property] }));
}

/**
 * Every difference between two snapshots, as `{ page, demo?, element?, part?, a, b }`. With a
 * rename map, the names of `a` are renamed first, so a renamed build compares equal to the build
 * it was renamed from.
 */
export function diffSnapshots(a, b, map) {
    const differences = [];
    for (const name of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
        const left = a[name];
        const right = b[name];
        if (!left || !right) {
            differences.push({ page: name, a: left ? 'present' : undefined, b: right ? 'present' : undefined });
            continue;
        }
        const leftDocument = map ? mapDocument(left.document, map) : left.document;
        for (const part of ['styleAttributes', 'customProperties', 'layers']) {
            const onlyLeft = leftDocument[part].filter((x) => !right.document[part].includes(x));
            const onlyRight = right.document[part].filter((x) => !leftDocument[part].includes(x));
            if (onlyLeft.length || onlyRight.length) differences.push({ page: name, part, a: onlyLeft.join(' '), b: onlyRight.join(' ') });
        }
        const styles = Boolean(left.styles) && Boolean(right.styles);
        if (Boolean(left.styles) !== Boolean(right.styles)) differences.push({ page: name, part: 'styles', a: left.styles && 'present', b: right.styles && 'present' });
        if (styles) differences.push(...rootDifferences(left.styles.root, right.styles.root, map, name));
        for (let demo = 0; demo < Math.max(left.demos.length, right.demos.length); demo++) {
            const leftDemo = left.demos[demo];
            const rightDemo = right.demos[demo];
            if (!leftDemo || !rightDemo) {
                differences.push({ page: name, demo, a: leftDemo && `${leftDemo.length} elements`, b: rightDemo && `${rightDemo.length} elements` });
                continue;
            }
            for (let element = 0; element < Math.max(leftDemo.length, rightDemo.length); element++) {
                const x = render(leftDemo[element] && (map ? mapElement(leftDemo[element], map) : leftDemo[element]));
                const y = render(rightDemo[element]);
                if (x !== y) differences.push({ page: name, demo, element, a: x, b: y });
                if (styles && leftDemo[element] && rightDemo[element]) {
                    const properties = { a: left.styles.properties, b: right.styles.properties };
                    const [tag, classes] = rightDemo[element];
                    const at = { page: name, demo, element, node: [tag, ...classes].join('.') };
                    differences.push(...styleDifferences(left.styles.demos[demo]?.[element], right.styles.demos[demo]?.[element], properties, map, at));
                }
            }
        }
    }
    return differences;
}
