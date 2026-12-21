/**
 * Generates `tools/rename-23/rename-map.json`, the one list of PrimeNG DOM names that angulux 23.0.0
 * renames (spec `primeng-trace-removal`, CONSTITUTION P5 2.0.0). The repo codemod, the `ng update`
 * migration and `angulux-migrate --target 23` all read it, so a name is renamed everywhere or
 * nowhere, and a name outside it (`p-4`, an app's own `.p-mine`) is never touched.
 *
 * Classes:
 * - the class names in the selectors of `angulux-styles` and of the Lux presets;
 * - the class names the library writes from script: style class maps, host bindings, inline
 *   templates, `classList` and `querySelector` strings, in `angulux` and `angulux-utils`;
 * - the class prefixes the library completes at run time (`p-button-${severity}`,
 *   `'p-timeline-' + align`), kept apart because the full names exist only in the browser.
 *
 * Keyframes: the names of the `@keyframes` the styles define (`p-progressspinner-dash`). They are
 * not classes, but they are global names an app's stylesheet can reach (`animation-name`), and
 * they keep the class rule: `p-` → `agl-`.
 *
 * The other names:
 * - `attributes`: `data-p`, `data-p-*` and `data-pc-*`, read from the selectors and from script;
 * - `inputs`: the inputs whose name starts with `p` and a capital (`pButtonPT`), read from their
 *   declarations;
 * - `ptKeys`: every identifier `pc` + capital in the library, with or without a leading `$`: the
 *   pass-through keys of the types (`pcOverlay`), the style class keys and enum members
 *   (`TableClasses.pcSortBadge`) and the parent-instance members (`$pcButton`, `pcFluid`). All of
 *   them reach the built types, and spec AC-7 counts every key matching `pc[A-Z]` there;
 * - one-off names, each checked against the line of source that holds it: the CSS variable
 *   prefix, the style-tag attribute, the default layer, and the generated attribute and id prefixes.
 *
 * Only string literals, the text of template literals and identifiers are read, never comments,
 * so a name in a JSDoc line does not enter the map. Each family maps by replacing its prefix
 * (`p-` → `agl-`, `data-p` / `data-pc` → `data-agl`, `p` → `agl`, `pc` → `agl`); the generator
 * stops if two names would get one target, so every family is a bijection. `generated.ids` is
 * the one deliberate merge: `pn_id_` and `pui_id_` become `agl_id_`, one prefix with one counter.
 *
 * `angulux-migrate` runs where there is no checkout (`npx angulux-migrate --target 23`), so it ships a copy
 * of the map and of the core (`BUNDLES`). Writing the map writes them too; `--bundle` writes only them,
 * after an edit of the core, and after Angular 23, when the map is frozen. Its test fails when they drift.
 *
 *   node tools/rename-23/map.mjs                  write the map, and the copies angulux-migrate ships
 *   node tools/rename-23/map.mjs --bundle         write only the copies
 *   node tools/rename-23/map.mjs --check          exit 1 when the committed map differs from a fresh one
 *   node tools/rename-23/map.mjs --root <dir>     read and write another checkout (the tests' fixtures)
 */

import ts from 'typescript';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MAP_FILE = 'tools/rename-23/rename-map.json';

/** Where the selectors are: the forked styles and the presets. */
export const CSS_SOURCES = ['packages/angulux-styles/src', 'packages/angulux-themes/src'];
/** Where script writes class names. Specs are readers of the names, not sources of them. */
export const CODE_SOURCES = ['packages/angulux/src', 'packages/angulux-utils/src'];

/** Where `p…` inputs and `pc…` identifiers are declared and used. */
export const API_SOURCES = ['packages/angulux/src'];

/** `p-` words in class-looking strings that are not classes, with the reason. */
export const NOT_CLASSES = {
    'p-bind': 'the key createElement and setAttributes read pass-through attributes from; consumed in script, never written to the DOM'
};

const OLD = 'p-';
const NEW = 'agl-';
const CSS_CLASS = /\.(p-[a-zA-Z][\w-]*)/g;
const KEYFRAMES = /@keyframes\s+(p-[a-zA-Z][\w-]*)/g;
/** Not after a word character or a dash, so `--p-color` and `data-p-disabled` stay out. */
const CODE_CLASS = /(?<![\w-])\.?(p-[a-zA-Z][\w-]*)/g;
const LOWERCASE = /^p-[a-z][a-z0-9_-]*$/;

/** Not after a word character or a dash, so `data-primevue-style-id` and `x-data-p` stay out. */
const DATA_ATTRIBUTE = /(?<![\w-])(data-pc?(?:-[a-z][a-z0-9]*)*)(?![\w-])/g;
const PC_NAME = /^\$?pc[A-Z]\w*$/;
const PC_IN_TEXT = /(?<![\w$.-])\$?pc[A-Z]\w*/g;
const P_INPUT = /^p[A-Z]\w*$/;

/**
 * The names that are not lists, each with the source line that proves it is current. The
 * generator stops when the evidence is gone: the map must not promise a rename of a name the
 * library no longer writes.
 */
export const ONE_OFF = {
    cssVarPrefix: { from: '--p-', to: '--agl-', evidence: ['packages/angulux-styled/src/config/index.ts', "prefix: 'p',"] },
    styleIdAttribute: { from: 'data-primevue-style-id', to: 'data-angulux-style-id', evidence: ['packages/angulux-styled/src/utils/themeUtils.ts', 'data-primevue-style-id="'] },
    layer: { from: 'primeui', to: 'angulux', evidence: ['packages/angulux-styled/src/utils/themeUtils.ts', "name: 'primeui',"] },
    generatedAttribute: { from: 'pc', to: 'agl', evidence: ['packages/angulux/src/basecomponent/basecomponent.ts', "$attrSelector = uuid('pc');"] },
    generatedIdPn: { from: 'pn_id_', to: 'agl_id_', evidence: ['packages/angulux/src/utils/uniquecomponentid.ts', "prefix = 'pn_id_'"] },
    generatedIdPui: { from: 'pui_id_', to: 'agl_id_', evidence: ['packages/angulux-utils/src/uuid/index.ts', "prefix: string = 'pui_id_'"] }
};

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

/** The names of the `@keyframes` one source defines that start with `p-`. */
export function keyframeNames(source, where = 'source') {
    const names = new Set();
    for (const { text } of literalPieces(source, where)) {
        for (const [, name] of text.matchAll(KEYFRAMES)) {
            checkLowercase(name, where);
            names.add(name);
        }
    }
    return names;
}

/** The `data-p`, `data-p-*` and `data-pc-*` names in one source, selectors and script alike. */
export function dataAttributeNames(source, where = 'source') {
    const names = new Set();
    for (const { text } of literalPieces(source, where)) for (const [, name] of text.matchAll(DATA_ATTRIBUTE)) names.add(name);
    return names;
}

const isInputFactory = (expression) => {
    if (!ts.isCallExpression(expression)) return false;
    const callee = expression.expression;
    const base = ts.isPropertyAccessExpression(callee) ? callee.expression : callee;
    return ts.isIdentifier(base) && (base.text === 'input' || base.text === 'model');
};
/** `@Input('alias')` or `@Input({ alias })`; for `input()` / `model()` only the options object, the first argument being the default. */
const aliasOf = (call, decorator) => {
    for (const argument of call.arguments) {
        if (decorator && ts.isStringLiteral(argument)) return argument.text;
        if (ts.isObjectLiteralExpression(argument)) {
            for (const property of argument.properties) {
                if (ts.isPropertyAssignment(property) && property.name.getText() === 'alias' && ts.isStringLiteral(property.initializer)) return property.initializer.text;
            }
        }
    }
    return null;
};

/**
 * The public names of the inputs declared in one source that start with `p` and a capital: the
 * property of an `input()` / `model()` field or of an `@Input()` one, or its alias.
 */
export function pInputNames(source, where = 'source') {
    const file = ts.createSourceFile(where, source, ts.ScriptTarget.Latest, true);
    const names = new Set();
    const visit = (node) => {
        if (ts.isPropertyDeclaration(node) && node.name && ts.isIdentifier(node.name)) {
            const decorator = (ts.getDecorators(node) ?? []).find((d) => ts.isCallExpression(d.expression) && d.expression.expression.getText(file) === 'Input');
            const isInput = decorator || (node.initializer && isInputFactory(node.initializer));
            if (isInput) {
                const call = decorator ? decorator.expression : node.initializer;
                const name = aliasOf(call, Boolean(decorator)) ?? node.name.text;
                if (P_INPUT.test(name)) names.add(name);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(file);
    return names;
}

/** Every `pc` + capital identifier of one source, with or without `$`, in code and in template text. */
export function pcNames(source, where = 'source') {
    const file = ts.createSourceFile(where, source, ts.ScriptTarget.Latest, false);
    const names = new Set();
    const visit = (node) => {
        if ((ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) && PC_NAME.test(node.text)) names.add(node.text);
        ts.forEachChild(node, visit);
    };
    visit(file);
    for (const { text } of literalPieces(source, where)) for (const [name] of text.matchAll(PC_IN_TEXT)) names.add(name);
    return names;
}

/**
 * The Angular major angulux 23.0.0 ships with (CONSTITUTION P5 2.0.0). From it on, the map is
 * history: the sources hold no PrimeNG DOM name, so check:names stops comparing the map with them
 * and fails on any name the readers below still find (group 14 of scan-prime-names).
 */
export const RENAME_MAJOR = 23;

/** Where group 14 looks: every source the map is read from, the theme engine, and the showcase. */
export const DOM_NAME_SOURCES = [...CSS_SOURCES, ...CODE_SOURCES, 'packages/angulux-styled/src', 'apps/showcase/src'];

const TEXT_TOKENS = [
    ['class', CODE_CLASS],
    ['keyframes', KEYFRAMES],
    ['data attribute', DATA_ATTRIBUTE],
    ['pc name', PC_IN_TEXT]
];
/** One-off names that are text: read in the literals of a script, like the other names. */
const ONE_OFF_TEXT = [
    ['CSS variable', /(?<![\w-])--p-(?=[\w-])/g],
    ['generated id', /(?<![A-Za-z0-9])(?:pn|pui)_id_/g],
    ['layer', /(?<![\w-])primeui(?![\w-])/g]
];
/** One-off names that are code: the call and the property that write them. */
const ONE_OFF_CODE = [
    ['generated attribute', /\buuid\(\s*['"]pc['"]\s*\)/g],
    ['theme prefix', /\bprefix\s*:\s*['"]p['"]/g]
];

/**
 * The PrimeNG DOM names one source still writes, read the way the map was generated: the classes,
 * class prefixes, keyframes, data attributes, `p…` inputs and `pc…` names of a script (string
 * literals, template text and identifiers, never comments), and the map's one-off names. A
 * stylesheet or page is read token by token. Each entry is `{ kind, name, index }`; `p-bind` and
 * the other NOT_CLASSES are not names.
 */
export function primeDomNamesIn(source, where = 'source.ts') {
    const found = [];
    const add = (kind, name, index = source.indexOf(name)) => found.push({ kind, name, index: Math.max(0, index) });
    if (where.endsWith('.ts')) {
        try {
            const { classes, prefixes } = codeClassNames(source, where);
            for (const name of [...classes, ...prefixes]) add('class', name);
            for (const name of keyframeNames(source, where)) add('keyframes', name);
        } catch (error) {
            add('class', error.message, 0);
        }
        for (const name of dataAttributeNames(source, where)) add('data attribute', name);
        for (const name of pInputNames(source, where)) add('input', name);
        for (const name of pcNames(source, where)) add('pc name', name);
        for (const { text } of literalPieces(source, where)) for (const [kind, token] of ONE_OFF_TEXT) for (const [name] of text.matchAll(token)) add(kind, name);
        for (const [kind, token] of ONE_OFF_CODE) for (const m of source.matchAll(token)) add(kind, m[0], m.index);
    } else {
        for (const [kind, token] of [...TEXT_TOKENS, ...ONE_OFF_TEXT]) {
            for (const m of source.matchAll(token)) if (!Object.hasOwn(NOT_CLASSES, m[1] ?? m[0])) add(kind, m[1] ?? m[0], m.index);
        }
    }
    const seen = new Set();
    return found.filter(({ kind, name }) => !seen.has(`${kind} ${name}`) && seen.add(`${kind} ${name}`));
}

/**
 * Group 14 of check:names. `files` is a list of `{ file, text }`; `angularMajor` is the one the
 * workspace catalog targets. Before RENAME_MAJOR the group is dormant and its findings are the
 * rename's to-do list; from it on, every finding fails the build.
 */
export function primeDomNameState(files, angularMajor) {
    const findings = files.flatMap(({ file, text }) => primeDomNamesIn(text, file).map((hit) => ({ file, ...hit })));
    return { active: angularMajor >= RENAME_MAJOR, findings };
}

/** The tracked files group 14 reads: scripts that are not specs, stylesheets and pages. */
export function domNameFiles(root = ROOT) {
    return execFileSync('git', ['ls-files', '-z', '--', ...DOM_NAME_SOURCES], { cwd: root, encoding: 'utf8' })
        .split('\0')
        .filter((file) => file && /\.(?:ts|css|scss|html)$/.test(file) && !isSpec(file))
        .sort();
}

const renamed = (name) => NEW + name.slice(OLD.length);
const sortedObject = (names, rename = renamed) => Object.fromEntries([...names].sort().map((name) => [name, rename(name)]));
const renameDataAttribute = (name) => name.replace(/^data-pc?(?=-|$)/, 'data-agl');
const renameInput = (name) => `agl${name.slice(1)}`;
const renamePcName = (name) => name.replace(/^(\$?)pc/, '$1agl');

/** Stops when two names of a family would get one target. */
function injective(family, object) {
    const seen = new Map();
    for (const [from, to] of Object.entries(object)) {
        if (seen.has(to)) throw new Error(`${family}: "${seen.get(to)}" and "${from}" would both become "${to}".`);
        seen.set(to, from);
    }
    return object;
}

function oneOff(root, read) {
    for (const [key, { from, evidence: [file, line] }] of Object.entries(ONE_OFF)) {
        if (!read(file).includes(line)) throw new Error(`${key}: ${file} no longer holds \`${line}\`, the evidence that the library writes "${from}". Find where it went and update ONE_OFF.`);
    }
    return {
        cssVarPrefix: { from: ONE_OFF.cssVarPrefix.from, to: ONE_OFF.cssVarPrefix.to },
        styleIdAttribute: { from: ONE_OFF.styleIdAttribute.from, to: ONE_OFF.styleIdAttribute.to },
        generated: {
            attribute: { from: ONE_OFF.generatedAttribute.from, to: ONE_OFF.generatedAttribute.to },
            ids: { [ONE_OFF.generatedIdPn.from]: ONE_OFF.generatedIdPn.to, [ONE_OFF.generatedIdPui.from]: ONE_OFF.generatedIdPui.to }
        },
        layer: { from: ONE_OFF.layer.from, to: ONE_OFF.layer.to }
    };
}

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
    const attributes = new Set();
    const keyframes = new Set();
    for (const file of trackedSources([...CSS_SOURCES, ...CODE_SOURCES], root)) {
        const text = read(file);
        dataAttributeNames(text, file).forEach((name) => attributes.add(name));
        keyframeNames(text, file).forEach((name) => keyframes.add(name));
    }
    const inputs = new Set();
    const pc = new Set();
    for (const file of trackedSources(API_SOURCES, root)) {
        const text = read(file);
        pInputNames(text, file).forEach((name) => inputs.add(name));
        pcNames(text, file).forEach((name) => pc.add(name));
    }
    const map = {
        version: 1,
        source: `tools/rename-23/map.mjs: classes, keyframes and data attributes in ${[...CSS_SOURCES, ...CODE_SOURCES].join(', ')}; inputs and pc names in ${API_SOURCES.join(', ')}; one-off names checked against their source line`,
        classes: injective('classes', sortedObject(new Set([...css, ...code]))),
        classPrefixes: injective('classPrefixes', sortedObject(prefixes)),
        keyframes: injective('keyframes', sortedObject(keyframes)),
        attributes: injective('attributes', sortedObject(attributes, renameDataAttribute)),
        ...oneOff(root, read),
        inputs: injective('inputs', sortedObject(inputs, renameInput)),
        ptKeys: injective('ptKeys', sortedObject(pc, renamePcName))
    };
    return { map, css, code, prefixes };
}

export const buildMap = (root = ROOT) => collect(root).map;
export const serializeMap = (map) => `${JSON.stringify(map, null, 4)}\n`;

/** The copies angulux-migrate ships: the map as it is, the core under a line that says where it comes from. */
export const BUNDLES = [
    { from: MAP_FILE, to: 'packages/angulux-migrate/src/rename-23-map.json', banner: '' },
    {
        from: 'tools/rename-23/rewrite-core.mjs',
        to: 'packages/angulux-migrate/src/rename-23-core.mjs',
        banner: '// GENERATED from tools/rename-23/rewrite-core.mjs by `node tools/rename-23/map.mjs --bundle`: edit the source, then run it.\n'
    }
];
export const bundleText = (bundle, root = ROOT) => bundle.banner + readFileSync(join(root, bundle.from), 'utf8');
const writeBundles = (root) => {
    // a checkout without the package (a test's fixture) has nothing to copy into
    if (!BUNDLES.every((bundle) => existsSync(dirname(join(root, bundle.to))))) return console.log(`· ${root} has no packages/angulux-migrate: no copy written.`);
    for (const bundle of BUNDLES) writeFileSync(join(root, bundle.to), bundleText(bundle, root));
    console.log(`✓ ${BUNDLES.map((bundle) => bundle.to).join(', ')}: copied from ${BUNDLES.map((bundle) => bundle.from).join(', ')}.`);
};

const describe = ({ map, css, code }) =>
    `${Object.keys(map.classes).length} classes (${css.size} in selectors, ${[...code].filter((n) => !css.has(n)).length} only written by script), ` +
    `${Object.keys(map.classPrefixes).length} class prefixes, ${Object.keys(map.keyframes).length} keyframes, ${Object.keys(map.attributes).length} data attributes, ${Object.keys(map.inputs).length} inputs, ${Object.keys(map.ptKeys).length} pc names`;

/**
 * Compares the committed map with a fresh generation. `check:names` calls this, so a name added
 * to the library without regenerating the map turns the build red the same day.
 */
export function checkCommittedMap(root = ROOT) {
    const found = collect(root);
    let committed = '';
    try {
        committed = readFileSync(join(root, MAP_FILE), 'utf8');
    } catch {}
    const ok = committed === serializeMap(found.map);
    const message = ok
        ? `✓ ${MAP_FILE}: ${describe(found)}, equal to a fresh generation.`
        : `✗ ${MAP_FILE} is not what map.mjs generates from the sources (${describe(found)}). Run: node tools/rename-23/map.mjs`;
    return { ok, message };
}

function main(argv) {
    const rootAt = argv.indexOf('--root');
    const root = rootAt === -1 ? ROOT : argv[rootAt + 1];
    if (argv.includes('--check')) {
        const { ok, message } = checkCommittedMap(root);
        (ok ? console.log : console.error)(message);
        return ok ? 0 : 1;
    }
    if (argv.includes('--bundle')) {
        writeBundles(root);
        return 0;
    }
    const found = collect(root);
    writeFileSync(join(root, MAP_FILE), serializeMap(found.map));
    console.log(`✓ ${MAP_FILE}: ${describe(found)}.`);
    writeBundles(root);
    return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv.slice(2));
