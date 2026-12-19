/**
 * Generates `tools/rename-23/rename-map.json`, the one list of PrimeNG DOM names that angulux 23.0.0
 * renames (spec `primeng-trace-removal`, CONSTITUTION P5 2.0.0). The repo codemod, the `ng update`
 * migration and `angulux-migrate --target 23` all read it, so a name is renamed everywhere or
 * nowhere, and a name outside it (`p-4`, an app's own `.p-mine`) is never touched.
 *
 * This part reads the classes:
 * - the class names in the selectors of `angulux-styles` and of the Lux presets;
 * - the class names the library writes from script: style class maps, host bindings, inline
 *   templates, `classList` and `querySelector` strings, in `angulux` and `angulux-utils`;
 * - the class prefixes the library completes at run time (`p-button-${severity}`,
 *   `'p-timeline-' + align`), kept apart because the full names exist only in the browser.
 *
 * Only string literals and the text of template literals are read, never comments, so a class
 * named in a JSDoc line does not enter the map. Every class maps to the same name with `agl-` in
 * place of `p-`, which makes the map a bijection by construction; the tests hold it to that.
 *
 *   node tools/rename-23/map.mjs           write the map
 *   node tools/rename-23/map.mjs --check   exit 1 when the committed map differs from a fresh one
 */

import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MAP_FILE = 'tools/rename-23/rename-map.json';

/** Where the selectors are: the forked styles and the presets. */
export const CSS_SOURCES = ['packages/angulux-styles/src', 'packages/angulux-themes/src'];
/** Where script writes class names. Specs are readers of the names, not sources of them. */
export const CODE_SOURCES = ['packages/angulux/src', 'packages/angulux-utils/src'];

/** `p-` words in class-looking strings that are not classes, with the reason. */
export const NOT_CLASSES = {
    'p-bind': 'the key createElement and setAttributes read pass-through attributes from; consumed in script, never written to the DOM'
};

const OLD = 'p-';
const NEW = 'agl-';
const CSS_CLASS = /\.(p-[a-zA-Z][\w-]*)/g;
/** Not after a word character or a dash, so `--p-color` and `data-p-disabled` stay out. */
const CODE_CLASS = /(?<![\w-])\.?(p-[a-zA-Z][\w-]*)/g;
const LOWERCASE = /^p-[a-z][a-z0-9_-]*$/;

const isSpec = (file) => /\.(spec|test)\.ts$/.test(file);

/** The tracked `.ts` files under the given folders, specs left out. */
export function trackedSources(folders, root = ROOT) {
    return execFileSync('git', ['ls-files', '-z', '--', ...folders.map((f) => `${f}/*.ts`)], { cwd: root, encoding: 'utf8' })
        .split('\0')
        .filter((f) => f && !isSpec(f))
        .sort();
}

/**
 * The literal text of a TypeScript source: every string literal and every text part of a template
 * literal. `beforeSubstitution` says the text is directly followed by `${…}`.
 */
export function literalPieces(source, fileName = 'source.ts') {
    const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, false);
    const pieces = [];
    const visit = (node) => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
            pieces.push({ text: node.text, beforeSubstitution: false });
        } else if (ts.isTemplateExpression(node)) {
            pieces.push({ text: node.head.text, beforeSubstitution: true });
            for (const span of node.templateSpans) pieces.push({ text: span.literal.text, beforeSubstitution: ts.isTemplateMiddle(span.literal) });
        }
        ts.forEachChild(node, visit);
    };
    visit(file);
    return pieces;
}

function checkLowercase(name, where) {
    if (!LOWERCASE.test(name)) {
        throw new Error(`${where}: "${name}" has a character outside a-z, 0-9, "_" and "-". The map holds class names as the DOM spells them; teach map.mjs this spelling before adding it.`);
    }
}

/** The class names in the selectors of one stylesheet source. */
export function cssClassNames(source, where = 'source') {
    const names = new Set();
    for (const { text } of literalPieces(source, where)) {
        for (const [, name] of text.matchAll(CSS_CLASS)) {
            if (name.endsWith('-')) throw new Error(`${where}: selector ".${name}" ends with a dash; stylesheets are expected to name whole classes.`);
            checkLowercase(name, where);
            names.add(name);
        }
    }
    return names;
}

/**
 * The class names and class prefixes one script source writes. A name ending with a dash is a
 * prefix the code completes at run time: before `${…}`, before `' + x`, or before a documentation
 * placeholder such as `p-datatable-paginator-[position]`.
 */
export function codeClassNames(source, where = 'source') {
    const classes = new Set();
    const prefixes = new Set();
    for (const { text } of literalPieces(source, where)) {
        for (const [, name] of text.matchAll(CODE_CLASS)) {
            if (Object.hasOwn(NOT_CLASSES, name)) continue;
            if (name.endsWith('-')) {
                checkLowercase(name.slice(0, -1), where);
                prefixes.add(name);
            } else {
                checkLowercase(name, where);
                classes.add(name);
            }
        }
    }
    return { classes, prefixes };
}

const renamed = (name) => NEW + name.slice(OLD.length);
const sortedObject = (names) => Object.fromEntries([...names].sort().map((name) => [name, renamed(name)]));

/** Reads the sources and returns the map, with the per-source sets for reporting. */
export function collect(root = ROOT) {
    const read = (file) => readFileSync(join(root, file), 'utf8');
    const css = new Set();
    for (const file of trackedSources(CSS_SOURCES, root)) for (const name of cssClassNames(read(file), file)) css.add(name);
    const code = new Set();
    const prefixes = new Set();
    for (const file of trackedSources(CODE_SOURCES, root)) {
        const found = codeClassNames(read(file), file);
        found.classes.forEach((name) => code.add(name));
        found.prefixes.forEach((name) => prefixes.add(name));
    }
    const map = {
        version: 1,
        source: `tools/rename-23/map.mjs: class selectors in ${CSS_SOURCES.join(', ')}; class strings and prefixes in ${CODE_SOURCES.join(', ')}`,
        classes: sortedObject(new Set([...css, ...code])),
        classPrefixes: sortedObject(prefixes)
    };
    return { map, css, code, prefixes };
}

export const buildMap = (root = ROOT) => collect(root).map;
export const serializeMap = (map) => `${JSON.stringify(map, null, 4)}\n`;

function main(argv) {
    const { map, css, code, prefixes } = collect();
    const text = serializeMap(map);
    const counts = `${Object.keys(map.classes).length} classes (${css.size} in selectors, ${code.size} written by script, ${[...code].filter((n) => !css.has(n)).length} of those only by script), ${prefixes.size} prefixes`;
    if (argv.includes('--check')) {
        let committed = '';
        try {
            committed = readFileSync(join(ROOT, MAP_FILE), 'utf8');
        } catch {}
        if (committed !== text) {
            console.error(`✗ ${MAP_FILE} is not what map.mjs generates from the sources (${counts}). Run: node tools/rename-23/map.mjs`);
            return 1;
        }
        console.log(`✓ ${MAP_FILE}: ${counts}, equal to a fresh generation.`);
        return 0;
    }
    writeFileSync(join(ROOT, MAP_FILE), text);
    console.log(`✓ ${MAP_FILE}: ${counts}.`);
    return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv.slice(2));
