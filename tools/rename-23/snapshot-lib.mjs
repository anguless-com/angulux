/**
 * Reads, counts and compares the DOM snapshots that `e2e/rename-23-snapshot.probe.ts` writes: one
 * JSON file per showcase page, with every element of every demo as `[tag, classes, attributes]`
 * and the names the document carries outside the demos (style-tag attributes, CSS custom
 * properties declared in the stylesheets, CSS layer names).
 *
 * The probe records the page as the browser has it. What changes from one render to the next is
 * taken out here, so two readings of the same build compare equal: inline styles, Angular's
 * encapsulation attributes, and the counter at the end of every generated id (`pn_id_7`, the
 * per-component attribute `pc12`).
 *
 * Used for the PrimeNG trace removal (spec `primeng-trace-removal`, AC-4, AC-5, AC-13): the 22.x
 * DOM must stay put, and the 23 build must carry no PrimeNG DOM name while matching 22.x once
 * its names are mapped back through the rename map.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Render noise, plus `class`: the class list is recorded on its own, where a rename map can reach it. */
const NOISE_ATTRIBUTE = /^(?:class|style|ngh|ng-version|ng-reflect-.*|_ngcontent-.*|_nghost-.*)$/;
const GENERATED_ID = /\b(pn_id_|pui_id_|pc)\d+/g;
const ATTRIBUTE_SELECTOR = /^pc\d+$/;

const nameOf = (attribute) => attribute.slice(0, attribute.indexOf('=') === -1 ? attribute.length : attribute.indexOf('='));
const valueOf = (attribute) => (attribute.includes('=') ? attribute.slice(attribute.indexOf('=') + 1) : '');

function normalizeElement([tag, classes, attributes]) {
    return [
        tag,
        classes.filter((name) => !name.startsWith('ng-')).sort(),
        attributes
            .filter((attribute) => !NOISE_ATTRIBUTE.test(nameOf(attribute)))
            .map((attribute) => {
                const name = ATTRIBUTE_SELECTOR.test(nameOf(attribute)) ? 'pc#' : nameOf(attribute);
                return `${name}=${valueOf(attribute).replace(GENERATED_ID, '$1#')}`;
            })
            .sort()
    ];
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
        }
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
 * `generatedIds` counts the generated-id prefixes as well (`pc12` attributes, `pn_id_` / `pui_id_`
 * values), which the spec does not list.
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

/** Renames one element's names through a rename map (the plan's `rename-map.json` contract). */
function mapElement([tag, classes, attributes], map) {
    const mapClass = (name) => {
        if (map.classes?.[name]) return map.classes[name];
        const prefix = Object.keys(map.classPrefixes ?? {}).find((from) => name.startsWith(from));
        return prefix ? map.classPrefixes[prefix] + name.slice(prefix.length) : name;
    };
    const mapAttribute = (attribute) => {
        const name = nameOf(attribute);
        return (map.attributes?.[name] ?? name) + attribute.slice(name.length);
    };
    return [tag, classes.map(mapClass).sort(), attributes.map(mapAttribute).sort()];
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
            }
        }
    }
    return differences;
}
