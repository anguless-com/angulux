import { ELEMENTS, ATTRIBUTES, IMPORT_FROM, IMPORT_TO } from './selector-map.mjs';
import { BY_NODE_TYPE, DEFAULT_SLOT, ENTRIES, GONE_INPUTS, GONE_SLOTS, INPUTS, OBJECT_STYLES, RETIRED, SLOTS, SLOT_NAMES, SYMBOLS, componentOf } from './template-map.mjs';

/**
 * The rewrite of one file, for the report and for `--write` alike: one pass finds the edits, so what is
 * written is what was listed.
 *
 * Everything is matched by position and against a list. A name is an element only right after `<`, an
 * attribute only between the name of a tag and its `>`, a module only where a module is named, a class of
 * `primeng/config` only in a file that imports it from there. So `.p-button` in a stylesheet, `<p-table-tools>`
 * of the project and `name: 'primeng'`, the usual name of a CSS layer, stay as they are.
 */

const own = (table, name) => (Object.hasOwn(table, name) ? table[name] : undefined);

const SPACE = /\s/;

/** Every tag of a text with its attributes, in order. In TypeScript what looks like one (`Map<string>`) has no name of ours. */
function* tags(text) {
    const open = /<(\/?)([a-zA-Z][\w-]*)/g;

    for (let m = open.exec(text); m; m = open.exec(text)) {
        const tag = { at: m.index, name: m[2], nameAt: m.index + 1 + m[1].length, closing: !!m[1], selfClosing: false, attributes: [], end: open.lastIndex };
        let i = open.lastIndex;

        for (;;) {
            while (i < text.length && SPACE.test(text[i])) i++;
            if (i >= text.length || text[i] === '<') break;
            if (text[i] === '>') {
                i++;
                break;
            }
            if (text[i] === '/' && text[i + 1] === '>') {
                tag.selfClosing = true;
                i += 2;
                break;
            }

            // What follows is no attribute: the text is code, such as `i<n; i++`. The end of a string may lie in a tag.
            if (!/[\w[(*#@:'"`+\\]/.test(text[i])) break;

            const from = i;

            while (i < text.length && !/[\s=<>"']/.test(text[i]) && !(text[i] === '/' && text[i + 1] === '>')) i++;
            if (i === from) {
                i++;
                continue;
            }

            const attribute = { at: from, name: text.slice(from, i), value: undefined, end: i };
            let j = i;

            while (SPACE.test(text[j] ?? '')) j++;
            if (text[j] === '=') {
                j++;
                while (SPACE.test(text[j] ?? '')) j++;

                const quote = text[j] === '\\' ? text.slice(j, j + 2) : text[j];

                if (/^\\?["']$/.test(quote ?? '')) {
                    const close = text.indexOf(quote, j + quote.length);

                    if (close < 0) break;
                    attribute.value = text.slice(j + quote.length, close);
                    attribute.quote = quote;
                    i = close + quote.length;
                } else {
                    i = j;
                    while (i < text.length && !/[\s<>]/.test(text[i])) i++;
                    attribute.value = text.slice(j, i);
                }
                attribute.end = i;
            }
            tag.attributes.push(attribute);
        }
        tag.end = i;
        open.lastIndex = i;
        yield tag;
    }
}

/** `[(name)]`, `[name]`, `(name)`, `*name`, `name` -> what is around the name, and the name. */
const parts = (attribute) => /^(\[\(|[[(*]?)(\w+)(\)\]|[\])]?)$/.exec(attribute);

/**
 * The component that an element is, under its old name or its new one, and nothing for an element of the project. A file
 * that is half migrated is read as well: version 1.0 wrote `aglTemplate="header"`, which nothing in angulux reads.
 */
function library(element) {
    const name = element.replace(/^agl-/, 'p-');

    return own(ELEMENTS, name) ? componentOf(name) : '';
}

/** The declarations of a style as the text of an object, or nothing where they are not plain: an interpolation, a quote, a comment. */
function styleObject(css, quote) {
    if (/['"`{}\\]|\/\*/.test(css)) return '';

    const declarations = css
        .split(/;(?![^(]*\))/)
        .map((declaration) => declaration.trim())
        .filter(Boolean)
        .map((declaration) => /^(-{0,2}[a-zA-Z][\w-]*)\s*:\s*(\S[^]*)$/.exec(declaration));

    return declarations.includes(null) ? '' : `{ ${declarations.map(([, name, value]) => `${/^[a-z]+$/.test(name) ? name : quote + name + quote}: ${quote}${value.replace(/\s+/g, ' ')}${quote}`).join(', ')} }`;
}

/** Whether a place in code is in a string that began with ' on its line. */
function inSingleQuotes(text, at) {
    let open = '';

    for (let i = text.lastIndexOf('\n', at - 1) + 1; i < at; i++) {
        if (text[i] === '\\') i++;
        else if (open) open = text[i] === open ? '' : open;
        else if (/['"`]/.test(text[i])) open = text[i];
    }

    return open === "'";
}

function templates(text, add, hand, code) {
    /** The elements that are open, those without a hyphen left out: none of them is a component of either library. */
    const open = [];
    const parentOf = () => open.findLast(({ tag }) => !/^ng-/.test(tag.name));

    const byType = (entry) => {
        const only = entry.types.length === 1 && entry.types[0].type === 'default';

        for (const { attribute } of entry.types) {
            if (only) name(entry.types[0].tag, attribute, 'node');
            else hand(attribute.at, text.slice(attribute.at, attribute.end), `angulux draws every node of ${entry.tag.name} with one template, #node: bring them together there, with @switch (node.type)`);
        }
    };
    const closeTo = (length) => {
        while (open.length > length) byType(open.pop());
    };

    for (const tag of tags(text)) {
        const facet = /^(?:p|agl)-(header|footer)$/.exec(tag.name)?.[1] ?? '';
        const to = own(ELEMENTS, tag.name);
        const component = library(tag.name);

        if (tag.closing) {
            const at = open.findLastIndex((entry) => entry.tag.name === tag.name);

            if (facet && open[at]?.template) add('template', tag.at, tag.nameAt + tag.name.length, '</ng-template', `</${tag.name}>`, '</ng-template>');
            if (at >= 0) closeTo(at);
            if (to) add('element', tag.nameAt, tag.nameAt + tag.name.length, to);
            continue;
        }

        const parent = parentOf();
        const around = parent ? library(parent.tag.name) : '';
        const entry = { tag, types: [], template: false };

        if (facet) {
            entry.template = !tag.attributes.length && !tag.selfClosing && !!own(SLOTS, around)?.includes(facet);
            if (entry.template) add('template', tag.at, tag.nameAt + tag.name.length, `<ng-template #${facet}`, `<${tag.name}>`, `<ng-template #${facet}>`);
            else hand(tag.at, `<${tag.name}>`, `angulux has no such element: put what is in it into <ng-template #${facet}> of the component around it`);
        }
        if (to) add('element', tag.nameAt, tag.nameAt + tag.name.length, to);
        if (!tag.selfClosing && tag.name.includes('-')) open.push(entry);

        const gone = own(GONE_INPUTS, component);

        for (const attribute of tag.attributes) {
            if (tag.name === 'ng-template' && attribute.name.startsWith('#') && own(GONE_SLOTS, around)?.includes(attribute.name.slice(1))) {
                hand(attribute.at, attribute.name, `${parent.tag.name} of angulux has no such template`);
                continue;
            }

            const [, before, name, after] = parts(attribute.name) ?? [];

            if (!name) continue;
            if (name === 'pTemplate' || name === 'aglTemplate') {
                slot(tag, attribute, before, around, parent);
                continue;
            }
            if (!before && attribute.value?.trim() && own(OBJECT_STYLES, component)?.includes(name)) {
                style(tag, attribute);
                continue;
            }
            if (gone?.includes(name)) hand(attribute.at, attribute.name, `${tag.name} of angulux has no such input`);

            const renamed = own(ATTRIBUTES, name) ?? own(INPUTS, name);

            if (renamed) add('attribute', attribute.at + before.length, attribute.at + attribute.name.length - after.length, renamed, name);
        }
    }
    closeTo(0);

    /** `style="width: 10rem"` on a component that takes its style as an object: `[style]="{ width: '10rem' }"`. */
    function style(tag, attribute) {
        const object = styleObject(attribute.value, attribute.quote?.includes('"') ? "'" : '"');
        const from = text.slice(attribute.at, attribute.end);

        // In a template that is a string between ' itself, the quotes of the object would end it.
        if (!object || (code && inSingleQuotes(text, attribute.at))) return hand(attribute.at, from, `${tag.name} of angulux takes an object here: [${attribute.name}]="{ width: '10rem' }"`);
        add('attribute', attribute.at, attribute.end, `[${attribute.name}]=${attribute.quote}${object}${attribute.quote}`);
    }

    /** Gives a template its name in the place of its `pTemplate`, or takes that out where the name is there already. */
    function name(tag, attribute, slotName) {
        const from = text.slice(attribute.at, attribute.end);
        const there = tag.attributes.some((other) => other.name === `#${slotName}`);
        const space = there ? /\s*$/.exec(text.slice(0, attribute.at))[0].length : 0;

        add('template', attribute.at - space, attribute.end, there ? '' : `#${slotName}`, from, `#${slotName}`);
    }

    /** `pTemplate="header"` is read by no directive of angulux, and nothing would say so: a template has its name as `#header`. */
    function slot(tag, attribute, before, component, parent) {
        const given = before ? /^\s*\\?'([\w-]+)\\?'\s*$/.exec(attribute.value ?? '')?.[1] : (attribute.value ?? '').trim();
        const from = text.slice(attribute.at, attribute.end);
        const slots = own(SLOTS, component);

        if (tag.name !== 'ng-template' || given === undefined) return hand(attribute.at, from, 'angulux reads a template by its name alone: <ng-template #name>');
        if (!slots) return hand(attribute.at, from, `angulux has no pTemplate: give the template a name, <ng-template #${/^[a-zA-Z]\w*$/.test(given) ? given : 'name'}>, and read it with contentChild()`);

        const slotName = own(own(SLOT_NAMES, component) ?? {}, given) ?? given;

        if (slots.includes(slotName)) return name(tag, attribute, slotName);
        if (BY_NODE_TYPE.has(component) && given) return void parent.types.push({ tag, attribute, type: given });
        if (own(GONE_SLOTS, component)?.includes(slotName) || !own(DEFAULT_SLOT, component)) return hand(attribute.at, from, `${parent.tag.name} of angulux has no such template`);

        return name(tag, attribute, DEFAULT_SLOT[component]);
    }
}

/** Where a module is named, and nothing else can stand: `from 'primeng'`, `import('primeng')`, `jest.mock('primeng')`. */
const MODULE_BEFORE = /(?:\bfrom|\bimport|\bmodule|\b(?:require|import|mock|unmock|doMock|requireActual|importActual)\s*\()\s*$/;

/** Exports all that `@primeuix/themes` and `@primeuix/styled` export. The presets of the first, `/aura` and so on, stay: angulux takes them. */
export const THEMES = '@anguless/angulux-themes';

function modules(text, add, hand) {
    const named = (at) => MODULE_BEFORE.test(text.slice(Math.max(0, at - 40), at));

    for (const m of text.matchAll(/(['"])(primeng((?:\/[\w.-]+)*))\1/g)) {
        const [whole, quote, from, path] = m;
        const entry = path.split('/')[1];

        // The word alone is as often the name of a CSS layer or a key of a translation.
        if (!entry && !named(m.index)) continue;
        if (entry && (!ENTRIES.has(entry) || path === '/types/editor')) {
            hand(m.index, from, entry === 'editor' || path === '/types/editor' ? 'angulux has no editor, for it needs Quill: use Quill itself, or another editor, here' : 'neither PrimeNG 21 nor angulux has this module');
            continue;
        }
        add('import', m.index, m.index + whole.length, `${quote}${IMPORT_TO}${path}${quote}`, from, `${IMPORT_TO}${path}`);
    }

    // updatePreset(), $dt() and the rest speak to the theme of their own package. From the old one they would
    // change a theme that no component of angulux reads, and throw nothing.
    for (const m of text.matchAll(/(['"])(@primeuix\/(?:themes|styled))\1/g)) {
        if (named(m.index)) add('import', m.index, m.index + m[0].length, `${m[1]}${THEMES}${m[1]}`, m[2], THEMES);
    }
}

/** The names in the code of a file: not those in a string, a comment or a regular expression, but those in `${…}` of a template. */
function* identifiers(text) {
    /** One number for each `${` that is open: the braces that are open in it. */
    const nested = [];
    /** What is open around the name: `(`, `[`, `{`, or `export{` for a list of exports. */
    const around = [];
    let i = 0;
    let before = '';
    let word = '';
    const string = (quote) => {
        for (; i < text.length; i++) {
            if (text[i] === '\\') i++;
            else if (text[i] === quote) return void i++;
            else if (quote === '`' && text[i] === '$' && text[i + 1] === '{') {
                nested.push(0);
                i += 2;
                return;
            }
        }
    };

    while (i < text.length) {
        const c = text[i];

        if (SPACE.test(c)) i++;
        else if (text.startsWith('//', i)) i = (text.indexOf('\n', i) + 1 || text.length + 1) - 1;
        else if (text.startsWith('/*', i)) i = (text.indexOf('*/', i + 2) + 1 || text.length) + 1;
        else if (/['"`]/.test(c)) {
            i++;
            string(c);
            before = 'x';
        } else if (c === '/' && /^$|[(,=:[!&|?{};+\-*%<>~^]/.test(before)) {
            const regex = /\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//y;

            regex.lastIndex = i;
            i = regex.exec(text) ? regex.lastIndex : i + 1;
            before = 'x';
        } else if (/[\w$]/.test(c)) {
            const at = i;

            while (i < text.length && /[\w$]/.test(text[i])) i++;

            const name = text.slice(at, i);

            if (name !== 'type') word = name;
            yield { name, at, end: i, before, around: around.at(-1) };
            // After these a slash begins a regular expression, after any other name it divides.
            before = /^(?:return|typeof|case|in|of|delete|void|throw|new|else|do|yield|await)$/.test(name) ? '' : 'x';
        } else {
            if (c === '{' && nested.length) nested[nested.length - 1]++;
            if (/[([{]/.test(c)) around.push(c === '{' && word === 'export' && before === 'x' ? 'export{' : c);
            else if (/[)\]}]/.test(c)) around.pop();
            i++;
            if (c === '}' && nested.length && nested[nested.length - 1]-- === 0) {
                nested.pop();
                string('`');
                before = 'x';
            } else before = c;
        }
    }
}

function symbols(text, add, hand) {
    /** The names that the file knows from `primeng`, without those it took under a name of its own. */
    const known = new Set();
    const wanted = new Set();
    const statements = [];

    for (const m of text.matchAll(/\b(import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s*(['"])primeng(?:\/(?:api|config))?\3/g)) {
        statements.push([m.index, m.index + m[0].length]);
        for (const specifier of m[2].split(',')) {
            const [, name, alias] = /^\s*(?:type\s+)?(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(specifier) ?? [];

            if (!own(SYMBOLS, name) && !RETIRED.includes(name)) continue;
            wanted.add(name);
            if (m[1] === 'import' && !alias) known.add(name);
        }
    }
    if (!wanted.size) return;

    const inStatement = ({ at }) => statements.some(([from, to]) => at >= from && at < to);
    const uses = [...identifiers(text)].filter((use) => wanted.has(use.name) && use.before !== '.' && (known.has(use.name) || inStatement(use)));

    for (const name of wanted) {
        const all = uses.filter((use) => use.name === name);
        const to = own(SYMBOLS, name);

        if (!to) retire(name, all);
        else for (const use of all) rename(use, to);
    }

    /** The name of the class changes, and a name that the project gave stays: `PrimeIcons = PrimeIcons`, which a template reads, keeps its left side. */
    function rename({ name, at, end, before, around }, to) {
        const after = /^\s*(as\b|=(?![=>])|.)?/s.exec(text.slice(end))?.[1];

        // A field of a class or a key of an object: what stands before it ends something, where a type or a value has an operator.
        if (/^[=:]$/.test(after ?? '') && /^[x{};),]$/.test(before)) return;
        if (around === 'export{') return add('symbol', at, end, after === 'as' ? to : `${to} as ${name}`);
        if (around === '{' && !inStatement({ at }) && /[{,]/.test(before) && /[},]/.test(after ?? '')) return add('symbol', at, end, `${name}: ${to}`);

        return add('symbol', at, end, to);
    }

    /** A class that only the old templates needed goes, where each use of it is one item of a list. */
    function retire(name, all) {
        const cuts = all.map(({ at, end, around }) => {
            const ahead = /^\s*,(\s*)/.exec(text.slice(end));
            const behind = /,\s*$/.exec(text.slice(0, at));

            if (around === 'export{' || !/[[{,]\s*$/.test(text.slice(0, at)) || !/^\s*[\]},]/.test(text.slice(end))) return null;
            // The last of a list with a comma after it: the comma before it stays, and the line goes.
            if (ahead && behind && /[\]}]/.test(text[end + ahead[0].length])) return [at - behind[0].length + 1, end + ahead[0].length - ahead[1].length];
            if (ahead) return [at, end + ahead[0].length];

            return behind ? [at - behind[0].length, end] : [at, end];
        });

        if (cuts.includes(null)) {
            const what = name === 'PrimeTemplate' ? 'a template is read by its name, <ng-template #name>, with contentChild()' : `<ng-template #${name.toLowerCase()}> takes its place`;

            return hand(all[0].at, name, `angulux has no such class: ${what}`);
        }
        cuts.forEach(([from, to], index) => add('symbol', from, to, '', name, index ? 'taken out of the list' : 'taken out of the import'));
    }
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** The text with its edits made, and what was found in the order of the text, each with its line in the file as it was. */
function finish(text, edits, findings) {
    let out = '';
    let last = 0;

    for (const { at, end, replacement } of edits.sort((a, b) => a.at - b.at)) {
        out += text.slice(last, at) + replacement;
        last = end;
    }

    return { text: out + text.slice(last), findings: findings.sort((a, b) => a.at - b.at).map(({ at, ...finding }) => ({ ...finding, line: lineOf(text, at) })) };
}

/** What is left of an import when every name in it is retired. */
const EMPTY_IMPORT = /^import\s+(?:type\s+)?\{\s*\}\s*from\s*(['"])@anguless\/angulux(?:\/api)?\1;?[ \t]*\r?\n/gm;

/**
 * @param {string} text
 * @param {{code?: boolean}} [options] code: the file is TypeScript or JavaScript, with imports, and templates in its strings
 * @returns {{text: string, findings: Array<{category: string, line: number, from: string, to: string}>}}
 */
export function rewrite(text, { code = false } = {}) {
    const edits = [];
    const findings = [];
    const add = (category, at, end, replacement, from = text.slice(at, end), to = replacement) => {
        edits.push({ at, end, replacement });
        findings.push({ at, category, from, to });
    };
    const hand = (at, from, to) => void findings.push({ at, category: 'manual', from, to });

    if (code) {
        modules(text, add, hand);
        symbols(text, add, hand);
    }
    templates(text, add, hand, code);

    const { text: out, findings: list } = finish(text, edits, findings);

    return { text: code ? out.replace(EMPTY_IMPORT, '') : out, findings: list };
}

const VERSION = { 22: '^22.11.0', 23: '^23.0.0' };
const THEMES_VERSION = { 22: '^1.7.0', 23: '^2.0.0' };

/** A version that npm can look up, not `workspace:*`, `catalog:` or a path. */
const KNOWN = /^(?:[\^~<>=v\s]*\d|latest$|\*$)/;

/**
 * package.json: the dependency, with a version that exists. angulux begins at 22, so the number of PrimeNG,
 * kept, would be one that no registry has.
 *
 * @param {{target?: number, themes?: boolean}} [options] themes: the code imports `@anguless/angulux-themes` now
 */
export function rewriteManifestFile(text, { target = 22, themes = false } = {}) {
    const edits = [];
    const findings = [];
    const add = (at, end, replacement, from, to) => {
        edits.push({ at, end, replacement });
        findings.push({ at, category: 'dependency', from, to });
    };
    const hand = (at, from, to) => void findings.push({ at, category: 'manual', from, to });
    const own = (version, versions) => (KNOWN.test(version) ? versions[target] : version);
    let wanted = themes && !text.includes(`"${THEMES}"`);

    for (const m of text.matchAll(/(\s*)"(primeng|@anguless\/angulux)"(\s*:\s*)"([^"]*)"/g)) {
        const [whole, before, name, colon, version] = m;
        const at = m.index + before.length;
        const end = m.index + whole.length;

        if (name === IMPORT_FROM) {
            add(at, end, `"${IMPORT_TO}"${colon}"${own(version, VERSION)}"`, IMPORT_FROM, IMPORT_TO);
            if (!KNOWN.test(version)) hand(at, `"${IMPORT_FROM}": "${version}"`, `write the version of angulux, ${VERSION[target]}, where yours is kept`);
        }
        if (wanted) {
            add(end, end, `,${before}"${THEMES}"${colon}"${own(version, THEMES_VERSION)}"`, '(new)', THEMES);
            if (!KNOWN.test(version)) hand(end, `"${THEMES}"`, `write its version, ${THEMES_VERSION[target]}, where yours are kept`);
            wanted = false;
        }
    }

    const angular = /"@angular\/core"\s*:\s*"[\^~]?(\d+)[^"]*"/.exec(text);

    if (edits.length && angular && Number(angular[1]) < target) {
        hand(angular.index, `@angular/core ${angular[1]}`, `angulux ${target} needs Angular ${target}. Update it before --write: npx ng update @angular/core@${target} @angular/cli@${target} --force. Or after it: npm install --force, commit, and the same without --force`);
    }

    const presets = /"@primeuix\/themes"\s*:\s*"(latest|\*|>[^"<]*)"/.exec(text);

    if (edits.length && presets) hand(presets.index, `@primeuix/themes ${presets[1]}`, 'this takes 3.0.0, the first release of it under a commercial licence: write ^2.0.3');

    return finish(text, edits, findings);
}
