// GENERATED from tools/rename-23/rewrite-core.mjs by `node tools/rename-23/map.mjs --bundle`: edit the source, then run it.
/**
 * Applies the rename map of angulux 23.0.0 (`rename-map.json`, CONSTITUTION P5 2.0.0) to text, by
 * position. Three users read it: the repo codemod run once on trip day, the `ng update` migration
 * shipped inside `@anguless/angulux@23`, and `angulux-migrate --target 23`. It has no dependency,
 * because the migration runs it in the user's project.
 *
 * A name is renamed only where its position says what it is, and only when the map holds it:
 * `.p-4` (a utility class) and `.p-mine` (an app's own) are not in the map and stay. What cannot be
 * renamed from the text alone (a selector such as `[class*="p-"]` that matches every class) is
 * returned in `unresolved`, with its line, for the caller to print.
 *
 * `rewriteCss` reads stylesheets: CSS, SCSS and LESS files, a component's `styles`, a preset's `css`.
 * `rewriteTemplate` reads Angular templates: `.html` files and the text of an inline `template`.
 * `rewriteTs` reads TypeScript; it takes the compiler from its caller (`{ ts }`), the project's own.
 */

/** The map's name for a class, completing a run-time name (`p-toast-top-right`) from its prefix; null when the class is not angulux's. */
export function renameClass(name, map) {
    if (Object.hasOwn(map.classes, name)) return map.classes[name];
    let best = null;
    for (const [from, to] of Object.entries(map.classPrefixes)) {
        if (name.startsWith(from) && name.length > from.length && (!best || from.length > best[0].length)) best = [from, to];
    }
    return best ? best[1] + name.slice(best[0].length) : null;
}

/**
 * The map's name for a `p-` word of the library's own text: a class, a class prefix, a keyframes
 * name, a class the library completes at run time from one of the map's prefixes
 * (`p-button-primary`, from `p-button-${severity}`), or a prefix that only a reader of the classes
 * writes (`p-datepicker-${part}` in a spec): a word ending in a dash that begins some class of the
 * map keeps the class rule. Null otherwise.
 */
export function libraryClassName(name, map) {
    for (const family of [map.classes, map.classPrefixes, map.keyframes]) if (Object.hasOwn(family, name)) return family[name];
    const completed = renameClass(name, map);
    if (completed) return completed;
    if (name.endsWith('-') && name !== 'p-' && Object.keys(map.classes).some((c) => c.startsWith(name))) return `agl-${name.slice(2)}`;
    return null;
}

/** The bare class prefix as a selector of the library's styles writes it: `[class^='p-']`, `[class*="p-"]`. */
const BARE_PREFIX_SELECTOR = /\[class\s*[\^*|~]?=\s*(['"]?)p-\1\s*(?:[is]\s*)?\]/g;

/**
 * The 23 value of a `data-pc-name` that names a pass-through key. The library writes the key
 * lowercased (`pccolumnfilterbutton`), so in 23 it reads `aglcolumnfilterbutton`. Null for any other
 * value (`button`, the name of a component).
 */
export function ptKeyValue(value, map) {
    for (const [from, to] of Object.entries(map.ptKeys)) if (from.toLowerCase() === value) return to.toLowerCase();
    return null;
}

/** The attribute whose value can name a pass-through key. */
const NAME_ATTRIBUTE = 'data-pc-name';

/** The value of a `data-pc-name` written in a selector or a template (`data-pc-name="pcfilter"`, `[data-pc-name=\'pcfilter\']`). */
const PT_KEY_VALUE = /(data-pc-name\s*[~|^$*]?=\s*\\?["']?)(pc[a-z]+)/g;

/** The map's name for an attribute written in a selector; null when it is not one the rename touches. */
function renameAttribute(name, map) {
    if (Object.hasOwn(map.attributes, name)) return map.attributes[name];
    if (name === map.styleIdAttribute.from) return map.styleIdAttribute.to;
    return null;
}

const CLASS_SELECTOR = /\.(p-[a-z][\w-]*)/g;
const LAYER_RULE = /@layer\b([^;{]*)/g;
const KEYFRAMES_RULE = /(@(?:-webkit-)?keyframes\s+)(p-[a-zA-Z][\w-]*)/g;
const ANIMATION_DECLARATION = /((?<![\w-])(?:-webkit-)?animation(?:-name)?\s*:)([^;{}]*)/g;
const KEYFRAMES_NAME = /(?<![\w-])p-[a-zA-Z][\w-]*/g;
const ATTRIBUTE_SELECTOR = /^\[(\s*)([\w-]+)(\s*)(?:([~|^$*]?=)(\s*)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s\]]+)(\s*[is]?\s*))?\]$/;

const lineAt = (text, index) => text.slice(0, index).split('\n').length;
/** A map value as a literal piece of a regular expression: every metacharacter escaped, the backslash first among them. */
const literal = (value) => value.replace(/[\\^$.*+?()[\]{}|\/-]/g, '\\$&');

/**
 * Rewrites one stylesheet: class selectors, attribute selectors, `--p-` variables, the `primeui`
 * layer, and the keyframes of the library where a stylesheet names them (`@keyframes`,
 * `animation`, `animation-name`). Strings and `url()` are copied as they are: a file name or generated
 * content is not a selector. Comments are rewritten like the code around them, so a commented-out
 * rule still names what it would style.
 *
 * Options: `cssVariables: false` keeps `--p-*`, for an app that sets the theme prefix to `p`
 * (spec AC-9).
 */
export function rewriteCss(text, map, { cssVariables = true } = {}) {
    const unresolved = [];
    const varFrom = new RegExp(`(?<![\\w-])${literal(map.cssVarPrefix.from)}(?=[\\w-])`, 'g');
    const layer = new RegExp(`(?<![\\w-])${literal(map.layer.from)}(?![\\w-])`, 'g');

    const rewriteCode = (code) => {
        let out = code.replace(CLASS_SELECTOR, (whole, name) => {
            const to = renameClass(name, map);
            return to ? `.${to}` : whole;
        });
        if (cssVariables) out = out.replace(varFrom, map.cssVarPrefix.to);
        const keyframes = (name) => (Object.hasOwn(map.keyframes, name) ? map.keyframes[name] : name);
        out = out.replace(KEYFRAMES_RULE, (whole, at, name) => at + keyframes(name));
        out = out.replace(ANIMATION_DECLARATION, (whole, property, value) => property + value.replace(KEYFRAMES_NAME, keyframes));
        return out.replace(LAYER_RULE, (whole, prelude) => `@layer${prelude.replace(layer, map.layer.to)}`);
    };

    const rewriteAttributeSelector = (selector, at) => {
        const parts = ATTRIBUTE_SELECTOR.exec(selector);
        if (!parts) return selector;
        const [, lead, name, gap, operator, gap2, rawValue, tail] = parts;
        if (name === 'class' && operator && rawValue) {
            const quote = /^["']/.test(rawValue) ? rawValue[0] : '';
            const value = quote ? rawValue.slice(1, -1) : rawValue;
            if (!value.startsWith('p-')) return selector;
            const exact = renameClass(value, map);
            const prefix = Object.hasOwn(map.classPrefixes, value) ? map.classPrefixes[value] : null;
            const partial = operator !== '~=' && operator !== '=' && Object.keys(map.classes).some((c) => c.startsWith(value)) ? `agl-${value.slice(2)}` : null;
            const to = exact ?? prefix ?? partial;
            if (to && to !== `agl-`) return `[${lead}${name}${gap}${operator}${gap2}${quote}${to}${quote}${tail ?? ''}]`;
            if (value === 'p-' || to === 'agl-') {
                unresolved.push({ index: at, line: lineAt(text, at), snippet: selector, reason: 'matches every angulux class by its p- prefix: write it for agl- by hand, the prefix of every class in 23' });
            }
            return selector;
        }
        const to = renameAttribute(name, map);
        if (!to) return selector;
        let value = rawValue ?? '';
        if (name === NAME_ATTRIBUTE && rawValue) {
            const quote = /^["']/.test(rawValue) ? rawValue[0] : '';
            const renamed = ptKeyValue(quote ? rawValue.slice(1, -1) : rawValue, map);
            if (renamed) value = `${quote}${renamed}${quote}`;
        }
        return `[${lead}${to}${gap}${operator ?? ''}${gap2 ?? ''}${value}${tail ?? ''}]`;
    };

    let out = '';
    let code = '';
    const flush = () => {
        out += rewriteCode(code);
        code = '';
    };
    /** The end of a quoted string that starts at `start`, past its closing quote. */
    const stringEnd = (start) => {
        const quote = text[start];
        let i = start + 1;
        while (i < text.length && text[i] !== quote && text[i] !== '\n') i += text[i] === '\\' ? 2 : 1;
        return Math.min(i + 1, text.length);
    };

    let i = 0;
    while (i < text.length) {
        const c = text[i];
        if (c === '"' || c === "'") {
            const end = stringEnd(i);
            flush();
            out += text.slice(i, end);
            i = end;
        } else if (text.startsWith('url(', i) && !/[\w-]/.test(text[i - 1] ?? '')) {
            let j = i + 4;
            while (j < text.length && text[j] !== ')') j = text[j] === '"' || text[j] === "'" ? stringEnd(j) : j + 1;
            flush();
            out += text.slice(i, j + 1);
            i = j + 1;
        } else if (c === '[') {
            let j = i + 1;
            while (j < text.length && text[j] !== ']' && text[j] !== '\n') j = text[j] === '"' || text[j] === "'" ? stringEnd(j) : j + 1;
            if (text[j] !== ']') {
                code += c;
                i += 1;
                continue;
            }
            flush();
            out += rewriteAttributeSelector(text.slice(i, j + 1), i);
            i = j + 1;
        } else {
            code += c;
            i += 1;
        }
    }
    flush();
    return { text: out, unresolved };
}

/* ------------------------------------------------------------------------------------------------
 * Templates
 * --------------------------------------------------------------------------------------------- */

/**
 * Binding names whose value is a class list: class, className, ngClass, styleClass and every other
 * *Class input; Angular's animate.enter / animate.leave; the motion name of [aglMotion] (and the
 * name of <agl-motion>, see classAttribute), the base of its enter and leave classes.
 */
const CLASS_BINDING = /^(?:class|className|ngClass|attr\.class|[a-z][A-Za-z0-9]*Class|animate\.(?:enter|leave)|aglMotionName)$/;
const classAttribute = (name, tagName) => CLASS_BINDING.test(name) || (tagName === 'agl-motion' && name === 'name');

const RUN_TIME = 'a class built at run time from p- and a value: the rename cannot see the result; write agl- if the value names an angulux class';
/** The token rules the map was generated by (map.mjs CODE_CLASS, DATA_ATTRIBUTE). */
const CODE_CLASS_TOKEN = /(?<![\w-])(\.?)(p-[a-zA-Z][\w-]*)/g;
const DATA_ATTRIBUTE_TOKEN = /(?<![\w-])data-pc?(?:-[a-z][a-z0-9]*)*(?![\w-])/g;
const ENDS_WITH_P = /(?<![\w-])\.?p-$/;
const BARE_PREFIX = 'the bare class prefix p-, as code that tests or builds a class writes it (startsWith(\'p-\')): every angulux class is agl- in 23, so write agl- by hand if it means angulux classes (Tailwind\'s p- utilities keep p-)';
const REGEX_CLASS = 'a regular expression matching angulux classes by their p- name: the rename does not rewrite expressions; write agl- by hand where it tests angulux classes';
/** In the source of a regular expression: p- at the start of a token (after ^, \b, \s or a character that is not a name's), bare or starting a name. */
const REGEX_CLASS_TOKEN = /(?<=^|[^\w\\-]|\\[bBsS])p-([a-zA-Z][\w-]*)?(?![\w-])/g;

/**
 * A string the rewrite cannot place, reported when it names an angulux class, data attribute or pc
 * key, or ends in p- before a value. It stays as written: an app's string may be anything.
 */
function reportUnplaced(raw, at, right, map, report) {
    if (right && ENDS_WITH_P.test(raw)) return report(at + raw.length - 2, 'p-', RUN_TIME);
    if (/^\.?p-$/.test(raw)) return report(at, raw, BARE_PREFIX);
    for (const found of raw.matchAll(CODE_CLASS_TOKEN)) {
        const name = found[2];
        if (Object.hasOwn(map.classPrefixes, name) || renameClass(name, map)) {
            return report(at + found.index + found[1].length, name, 'names an angulux class where the rename cannot tell it is one (not a selector, classList or class binding): rename it to agl- by hand if it is');
        }
    }
    const attribute = raw.match(DATA_ATTRIBUTE_TOKEN)?.find((name) => Object.hasOwn(map.attributes, name));
    if (attribute) return report(at + raw.indexOf(attribute), attribute, 'names an angulux data attribute where the rename cannot tell it is one: rename it by hand if it is');
    const value = ptKeyValue(raw, map);
    if (value) return report(at, raw, `is a pass-through key as data-pc-name carries it (lowercase): if it is compared with that attribute, it is ${value} in 23`);
    if (ptPath(raw, map)) report(at, raw, 'names a pc key where the rename cannot tell it is a PassThrough key: rename it by hand if it is');
}

/** The head of a class finished at run time: the map's prefix, or the head of map classes; p- alone is reported. */
function renameHead(head, at, map, report) {
    if (Object.hasOwn(map.classPrefixes, head)) return map.classPrefixes[head];
    if (head !== 'p-' && Object.keys(map.classes).some((c) => c.startsWith(head))) return `agl-${head.slice(2)}`;
    if (head === 'p-') report(at, head, RUN_TIME);
    return head;
}

/** A written class list at `at`, renamed. `left`: a value comes before it; `right`: a value comes after it. */
function classListText(raw, at, { left = false, right = false } = {}, map, report) {
    const parts = raw.split(/(\s+)/);
    let offset = 0;
    return parts
        .map((part, index) => {
            const start = offset;
            offset += part.length;
            if (!part.startsWith('p-') || (left && index === 0)) return part;
            const whole = renameClass(part, map);
            if (whole) return whole;
            return right && index === parts.length - 1 ? renameHead(part, at + start, map, report) : part;
        })
        .join('');
}
const STYLE_BINDING = /^(?:style|ngStyle|attr\.style)$/;
/** Bindings whose value is a PassThrough object: pt, ptOptions and the PT input of a directive (pButtonPT). */
const PT_BINDING = /^(?:pt|ptOptions|[a-z][A-Za-z0-9]*PT)$/;
const BLOCK_WITH_PARAMETERS = /@(?:else\s+if|if|for|switch|case|defer|placeholder|loading|error)\s*\(/y;
const LET_BLOCK = /@let\s+[\w$]+\s*=/y;
const BRACKETS = { '(': ')', '[': ']', '{': '}' };

/** The end of a quoted string of an expression that starts at `start`, past its closing quote. */
function expressionStringEnd(src, start) {
    const quote = src[start];
    let i = start + 1;
    while (i < src.length && src[i] !== quote) i += src[i] === '\\' ? 2 : 1;
    return Math.min(i + 1, src.length);
}

/** The index of the bracket that closes the one at `open`, strings and template literals skipped. */
function matchingClose(src, open) {
    const stack = [BRACKETS[src[open]]];
    let i = open + 1;
    while (i < src.length) {
        const c = src[i];
        if (c === '"' || c === "'") i = expressionStringEnd(src, i);
        else if (c === '`') i = templateLiteral(src, i).end;
        else {
            if (BRACKETS[c]) stack.push(BRACKETS[c]);
            else if (c === stack.at(-1)) {
                stack.pop();
                if (!stack.length) return i;
            }
            i += 1;
        }
    }
    return src.length;
}

/** A template literal starting at `start`: its raw text parts and the `${…}` expressions between them. */
function templateLiteral(src, start) {
    const parts = [];
    const values = [];
    let i = start + 1;
    let from = i;
    while (i < src.length && src[i] !== '`') {
        if (src[i] === '\\') i += 2;
        else if (src[i] === '$' && src[i + 1] === '{') {
            parts.push({ start: from, end: i });
            const close = matchingClose(src, i + 1);
            values.push({ start: i + 2, end: close });
            i = close + 1;
            from = i;
        } else i += 1;
    }
    parts.push({ start: from, end: Math.min(i, src.length) });
    return { parts, values, end: Math.min(i + 1, src.length) };
}

/** The tokens of an Angular expression, with their positions: strings, template literals, identifiers, punctuation. */
function tokenize(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
        const c = src[i];
        if (/\s/.test(c)) i += 1;
        else if (c === '"' || c === "'") {
            const end = expressionStringEnd(src, i);
            tokens.push({ type: 'string', start: i, end });
            i = end;
        } else if (c === '`') {
            const literal = templateLiteral(src, i);
            tokens.push({ type: 'template', start: i, ...literal });
            i = literal.end;
        } else if (/[A-Za-z_$]/.test(c)) {
            const end = i + /^[\w$]+/.exec(src.slice(i))[0].length;
            tokens.push({ type: 'identifier', start: i, end, value: src.slice(i, end) });
            i = end;
        } else if (/\d/.test(c)) {
            i += /^[\w.]+/.exec(src.slice(i))[0].length;
        } else {
            tokens.push({ type: 'punctuation', start: i, end: i + 1, value: c });
            i += 1;
        }
    }
    return tokens;
}

/** A string naming a pc key, whole or as the head of a dotted PassThrough path (`'pcHeaderCheckbox.icon'`); null otherwise. */
function ptPath(raw, map) {
    const [head, ...rest] = raw.split('.');
    if (!Object.hasOwn(map.ptKeys, head) || !rest.every((segment) => /^[A-Za-z]\w*$/.test(segment))) return null;
    return [map.ptKeys[head], ...rest].join('.');
}

/** The new name of a template attribute (`[class.p-x]`, `[attr.data-pc-x]`, `[style.--p-x]`, `data-p-x`, an input); null when it keeps its name. */
function renameAttributeName(name, map, cssVariables) {
    const { kind, inner, at } = bindingOf(name);
    const wrap = (to) => name.slice(0, at) + to + name.slice(at + inner.length);
    if (kind === 'property') {
        let found;
        if ((found = /^class\.(p-.+)$/.exec(inner))) return renameClass(found[1], map) && wrap(`class.${renameClass(found[1], map)}`);
        if ((found = /^attr\.(.+)$/.exec(inner))) return renameAttribute(found[1], map) && wrap(`attr.${renameAttribute(found[1], map)}`);
        if ((found = /^style\.(--.+)$/.exec(inner)) && cssVariables && found[1].startsWith(map.cssVarPrefix.from)) return wrap(`style.${map.cssVarPrefix.to}${found[1].slice(map.cssVarPrefix.from.length)}`);
    }
    if ((kind === 'property' || kind === 'static') && Object.hasOwn(map.inputs, inner)) return wrap(map.inputs[inner]);
    if (kind === 'static') return renameAttribute(name, map);
    return null;
}

const isPunctuation = (token, ...values) => token?.type === 'punctuation' && values.includes(token.value);

/** The kind of an attribute from its name, the name inside its brackets, and where that name starts. */
function bindingOf(name) {
    const forms = [
        [/^\[\((.+)\)\]$/, 'property', 2],
        [/^\[(.+)\]$/, 'property', 1],
        [/^\((.+)\)$/, 'event', 1],
        [/^bindon-(.+)$/, 'property', 7],
        [/^bind-(.+)$/, 'property', 5],
        [/^on-(.+)$/, 'event', 3],
        [/^\*(.+)$/, 'event', 1],
        [/^(?:#|ref-|let-)(.+)$/, 'reference', 0]
    ];
    for (const [form, kind, at] of forms) {
        const found = form.exec(name);
        if (found) return { kind, inner: found[1], at };
    }
    return { kind: 'static', inner: name, at: 0 };
}

/**
 * Rewrites one Angular template: an `.html` file or the text of an inline `template`. Names are
 * renamed where the template says what they are:
 *
 * - class lists: `class`, `styleClass` and the other `*Class` attributes, `[class]`, `[ngClass]`
 *   (strings, object keys, arrays, template literals), `[class.p-x]`;
 * - attribute names: `data-pc-*` / `data-p-*`, written or bound through `[attr.…]`;
 * - the 15 inputs, in every binding form;
 * - PassThrough objects bound to `[pt]`, `[ptOptions]` or a PT input: their pc keys, and their
 *   strings as class lists;
 * - animation classes: `animate.enter` / `animate.leave`, the motion name of `[aglMotion]` and of
 *   `<agl-motion>`;
 * - styles: a `<style>` element, the `style` attribute, `[ngStyle]`, `[style.--p-x]`.
 *
 * Text, comments and every other attribute stay as written. An expression string that names an
 * angulux class, attribute or pc key elsewhere stays too, and is reported. A class finished at run time is
 * renamed when its written head is a prefix of the map (`'p-button-' + size`); `'p-' + kind` is
 * returned in `unresolved`.
 *
 * Options: `scope: 'library'` is angulux's own templates, where every identifier and every whole
 * string naming a pc key is the library's own (`$pcButton`, `ptm('pcBadge')`, `cx('pcSortBadge')`)
 * and every string and written attribute value is read as a class list, the rule the map was
 * generated by. The default,
 * `'app'`, renames pc keys only where a PassThrough object puts them: an app's own field called
 * `pcOverlay` stays. `cssVariables: false` keeps `--p-*`, as in `rewriteCss`.
 */
export function rewriteTemplate(text, map, { scope = 'app', cssVariables = true } = {}) {
    const edits = [];
    const unresolved = [];
    const edit = (start, end, replacement) => {
        if (text.slice(start, end) !== replacement) edits.push({ start, end, replacement });
    };
    const report = (index, snippet, reason) => unresolved.push({ index, line: lineAt(text, index), snippet, reason });
    const cssAt = (value, at) => {
        const result = rewriteCss(value, map, { cssVariables });
        edit(at, at + value.length, result.text);
        for (const u of result.unresolved) report(at + u.index, u.snippet, u.reason);
    };

    const classList = (raw, at, sides) => edit(at, at + raw.length, classListText(raw, at, sides, map, report));

    /** One expression at `base`; `context` is class, style, pt or plain. */
    const expression = (src, base, context) => {
        const stringContext = scope === 'library' && context === 'plain' ? 'class' : context;
        const tokens = tokenize(src);
        const stack = [];
        tokens.forEach((token, k) => {
            if (token.type === 'punctuation') {
                if (BRACKETS[token.value]) stack.push(token.value);
                else if (')]}'.includes(token.value)) stack.pop();
                return;
            }
            const previous = tokens[k - 1];
            const next = tokens[k + 1];
            const inObject = stack.at(-1) === '{' && isPunctuation(previous, '{', ',');
            const isKey = inObject && isPunctuation(next, ':');
            const concatenated = isPunctuation(next, '+');
            const at = base + token.start;

            if (token.type === 'identifier') {
                const to = Object.hasOwn(map.ptKeys, token.value) ? map.ptKeys[token.value] : null;
                if (!to) return;
                if (scope === 'library' || (context === 'pt' && isKey)) edit(at, base + token.end, to);
                else if (context === 'pt' && inObject && isPunctuation(next, ',', '}')) edit(at, base + token.end, `${to}: ${token.value}`);
                return;
            }
            if (token.type === 'string') {
                const raw = src.slice(token.start + 1, token.end - 1);
                const path = ptPath(raw, map);
                if (path && (scope === 'library' || (context === 'pt' && isKey))) return edit(at + 1, at + 1 + raw.length, path);
                if (context === 'pt' && isKey && Object.hasOwn(map.attributes, raw)) return edit(at + 1, at + 1 + raw.length, map.attributes[raw]);
                if (stringContext === 'class' || stringContext === 'pt') return classList(raw, at + 1, { right: concatenated, left: isPunctuation(previous, '+') });
                if (stringContext === 'style') return cssAt(raw, at + 1);
                return reportUnplaced(raw, at + 1, concatenated, map, report);
            }
            // A template literal: its text is a class list around each value; each value is an expression of the same kind.
            token.parts.forEach((part, index) => {
                const raw = src.slice(part.start, part.end);
                if (stringContext === 'class' || stringContext === 'pt') classList(raw, base + part.start, { left: index > 0, right: index < token.parts.length - 1 || concatenated });
                else if (stringContext === 'style') cssAt(raw, base + part.start);
                else reportUnplaced(raw, base + part.start, index < token.parts.length - 1 || concatenated, map, report);
            });
            for (const value of token.values) expression(src.slice(value.start, value.end), base + value.start, context);
        });
    };

    /** The interpolations of an attribute value or text; the literal text between them is a class list when `classes`. */
    const interpolated = (value, at, classes) => {
        let pos = 0;
        while (pos <= value.length) {
            const open = value.indexOf('{{', pos);
            if (classes) classList(value.slice(pos, open < 0 ? value.length : open), at + pos, { left: pos > 0, right: open >= 0 });
            if (open < 0) return;
            const close = interpolationEnd(value, open + 2);
            expression(value.slice(open + 2, close), at + open + 2, classes ? 'class' : 'plain');
            pos = close + 2;
        }
    };

    const attribute = (name, nameAt, value, valueAt, tagName) => {
        const renamed = renameAttributeName(name, map, cssVariables);
        if (renamed) edit(nameAt, nameAt + name.length, renamed);
        if (value === null) return;
        const { kind, inner } = bindingOf(name);
        if (kind === 'property') expression(value, valueAt, classAttribute(inner, tagName) ? 'class' : STYLE_BINDING.test(inner) ? 'style' : PT_BINDING.test(inner) ? 'pt' : 'plain');
        else if (kind === 'event') expression(value, valueAt, 'plain');
        else if (kind === 'static' && name === 'style') cssAt(value, valueAt);
        // The library: every written value is read as a class list, the rule the map was generated by.
        else if (kind === 'static') interpolated(value, valueAt, scope === 'library' || classAttribute(name, tagName));
    };

    /** A start tag at `i`: its attributes, and the text of a <style> element. Returns the index past it. */
    const startTag = (i) => {
        const tag = /<([^\s/>]+)/y;
        tag.lastIndex = i;
        const tagName = tag.exec(text)[1].toLowerCase();
        let j = tag.lastIndex;
        while (j < text.length) {
            while (/\s/.test(text[j] ?? '')) j += 1;
            if (text[j] === '>' || text.startsWith('/>', j)) {
                j += text[j] === '>' ? 1 : 2;
                break;
            }
            const attributeName = /[^\s=>\/"']+/y;
            attributeName.lastIndex = j;
            const found = attributeName.exec(text);
            if (!found) {
                j += 1;
                continue;
            }
            const name = found[0];
            const nameAt = j;
            j = attributeName.lastIndex;
            let k = j;
            while (/\s/.test(text[k] ?? '')) k += 1;
            if (text[k] !== '=') {
                attribute(name, nameAt, null, 0, tagName);
                continue;
            }
            k += 1;
            while (/\s/.test(text[k] ?? '')) k += 1;
            if (text[k] === '"' || text[k] === "'") {
                const close = text.indexOf(text[k], k + 1);
                const end = close < 0 ? text.length : close;
                attribute(name, nameAt, text.slice(k + 1, end), k + 1, tagName);
                j = end + 1;
            } else {
                const unquoted = /[^\s>]+/y;
                unquoted.lastIndex = k;
                const raw = unquoted.exec(text)?.[0] ?? '';
                attribute(name, nameAt, raw, k, tagName);
                j = k + raw.length;
            }
        }
        if (tagName === 'style' || tagName === 'script') {
            const close = text.indexOf(`</${tagName}`, j);
            const end = close < 0 ? text.length : close;
            if (tagName === 'style') cssAt(text.slice(j, end), j);
            return end;
        }
        return j;
    };

    let i = 0;
    while (i < text.length) {
        if (text.startsWith('<!--', i)) {
            const close = text.indexOf('-->', i + 4);
            i = close < 0 ? text.length : close + 3;
        } else if (text[i] === '<' && /[A-Za-z]/.test(text[i + 1] ?? '')) {
            i = startTag(i);
        } else if (text.startsWith('{{', i)) {
            const close = interpolationEnd(text, i + 2);
            expression(text.slice(i + 2, close), i + 2, 'plain');
            i = close + 2;
        } else if (text[i] === '@') {
            BLOCK_WITH_PARAMETERS.lastIndex = i;
            LET_BLOCK.lastIndex = i;
            if (BLOCK_WITH_PARAMETERS.test(text)) {
                const open = BLOCK_WITH_PARAMETERS.lastIndex - 1;
                const close = matchingClose(text, open);
                expression(text.slice(open + 1, close), open + 1, 'plain');
                i = close + 1;
            } else if (LET_BLOCK.test(text)) {
                const from = LET_BLOCK.lastIndex;
                const end = statementEnd(text, from);
                expression(text.slice(from, end), from, 'plain');
                i = end;
            } else i += 1;
        } else i += 1;
    }

    return applyEdits(text, edits, unresolved, 'rewriteTemplate');
}

/** The index of the `}}` that closes an interpolation whose expression starts at `from`. */
function interpolationEnd(src, from) {
    let i = from;
    while (i < src.length && !src.startsWith('}}', i)) {
        if (src[i] === '"' || src[i] === "'") i = expressionStringEnd(src, i);
        else if (src[i] === '`') i = templateLiteral(src, i).end;
        else if (BRACKETS[src[i]]) i = matchingClose(src, i) + 1;
        else i += 1;
    }
    return Math.min(i, src.length);
}

/** The index of the `;` that ends a statement starting at `from`, brackets and strings skipped. */
function statementEnd(src, from) {
    let i = from;
    while (i < src.length && src[i] !== ';') {
        if (src[i] === '"' || src[i] === "'") i = expressionStringEnd(src, i);
        else if (src[i] === '`') i = templateLiteral(src, i).end;
        else if (BRACKETS[src[i]]) i = matchingClose(src, i) + 1;
        else i += 1;
    }
    return Math.min(i, src.length);
}

/* ------------------------------------------------------------------------------------------------
 * TypeScript
 * --------------------------------------------------------------------------------------------- */

/** A name of the library's literal text: a pc key or one of the 15 inputs, as an identifier would spell it. */
const NAME_TOKEN = /(?<![\w$])\$?[A-Za-z_]\w*/g;

/** Calls whose string argument is a CSS selector, a class, or an attribute name. */
const SELECTOR_CALLS = new Set(['querySelector', 'querySelectorAll', 'closest', 'matches', 'waitForSelector', 'locator', '$', '$$']);
const CLASS_LIST_CALLS = new Set(['add', 'remove', 'contains', 'toggle', 'replace']);
const CLASS_CALLS = new Set(['addClass', 'removeClass', 'hasClass', 'toggleClass', 'toHaveClass']);
const ATTRIBUTE_CALLS = new Set(['getAttribute', 'hasAttribute', 'setAttribute', 'removeAttribute', 'toggleAttribute', 'getAttributeNode', 'toHaveAttribute']);

/**
 * The renames of one text of the library, token by token, by the rule the map was generated by run
 * backwards: every class token of the map (or a prefix, before a value; see libraryClassName), every
 * keyframes name, the bare prefix of a class selector (`[class^='p-']`), every data attribute, every
 * pc name and input name, `--p-` variables, and the map's one-off names that only the library writes
 * (`pn_id_` / `pui_id_`, the style-tag attribute, the `primeui` layer). Each entry is
 * `{ index, from, to }`, `index` into `raw`. The repo codemod applies them to angulux's own sources,
 * where every such token is the library's by construction of the map.
 */
export function libraryEdits(raw, map, { cssVariables = true } = {}) {
    const found = [];
    const add = (index, from, to) => found.push({ index, from, to });
    for (const m of raw.matchAll(CODE_CLASS_TOKEN)) {
        const to = libraryClassName(m[2], map);
        if (to) add(m.index + m[1].length, m[2], to);
    }
    for (const m of raw.matchAll(BARE_PREFIX_SELECTOR)) add(m.index + m[0].indexOf('p-'), 'p-', 'agl-');
    for (const m of raw.matchAll(DATA_ATTRIBUTE_TOKEN)) if (Object.hasOwn(map.attributes, m[0])) add(m.index, m[0], map.attributes[m[0]]);
    for (const m of raw.matchAll(PT_KEY_VALUE)) {
        const to = ptKeyValue(m[2], map);
        if (to) add(m.index + m[1].length, m[2], to);
    }
    for (const m of raw.matchAll(NAME_TOKEN)) {
        const to = Object.hasOwn(map.ptKeys, m[0]) ? map.ptKeys[m[0]] : Object.hasOwn(map.inputs, m[0]) ? map.inputs[m[0]] : null;
        if (to) add(m.index, m[0], to);
    }
    const oneOff = [
        [`(?<![\\w-])${literal(map.cssVarPrefix.from)}(?=[\\w-])`, () => cssVariables && map.cssVarPrefix.to],
        [`(?<![A-Za-z0-9])(?:${Object.keys(map.generated.ids).map(literal).join('|')})`, (name) => map.generated.ids[name]],
        [`(?<![\\w-])${literal(map.styleIdAttribute.from)}(?![\\w-])`, () => map.styleIdAttribute.to],
        [`(?<![\\w-])${literal(map.layer.from)}(?![\\w-])`, () => map.layer.to]
    ];
    for (const [pattern, target] of oneOff) {
        for (const m of raw.matchAll(new RegExp(pattern, 'g'))) {
            const to = target(m[0]);
            if (to) add(m.index, m[0], to);
        }
    }
    found.sort((a, b) => a.index - b.index);
    for (let i = 1; i < found.length; i += 1) {
        const before = found[i - 1];
        if (found[i].index < before.index + before.from.length) throw new Error(`libraryEdits: "${before.from}" and "${found[i].from}" overlap in "${raw.slice(Math.max(0, before.index - 20), found[i].index + 20)}".`);
    }
    return found;
}

/** One literal text of the library with `libraryEdits` applied. */
export function libraryText(raw, map, options) {
    let out = '';
    let at = 0;
    for (const { index, from, to } of libraryEdits(raw, map, options)) {
        out += raw.slice(at, index) + to;
        at = index + from.length;
    }
    return out + raw.slice(at);
}

/**
 * Rewrites one TypeScript source. `ts` is the TypeScript compiler of the project being rewritten.
 *
 * In an app (`scope: 'app'`, the default), a string is renamed where its position says what it is:
 *
 * - a selector: `querySelector(All)`, `closest`, `matches`, `By.css`, `locator`, `cy.get`, … (rewriteCss);
 * - a class: `classList.add/remove/contains/toggle/replace`, `addClass`/`removeClass`/`hasClass`,
 *   `toHaveClass`, `expect(el.classList).toContain`, a `class` / `*Class` property;
 * - an attribute name: `get/has/set/removeAttribute`, `toHaveAttribute`;
 * - a host binding: `@HostBinding('class.p-x')`;
 * - a stylesheet: the `css` of a preset and the `styles` of a component (rewriteCss); the `template`
 *   of a component (rewriteTemplate);
 * - a PassThrough object, typed `…PassThrough` (annotation, `as`, `satisfies`, a type argument) or
 *   the `pt` / `ptOptions` of the configuration: its pc keys at any depth, its strings as classes.
 *
 * What it cannot place is returned in `unresolved` with `file` and `line`: a class finished at run
 * time from `p-`, a string naming an angulux class elsewhere, a pc key in an object not known to be
 * a PassThrough object.
 *
 * In the library (`scope: 'library'`), every literal text, comment and regular expression goes
 * through `libraryEdits`, a string that is the bare class prefix (`startsWith('p-')`) becomes
 * `agl-`, and every identifier naming a pc key or one of the 15 inputs is renamed:
 * the library's own fields (`$pcButton`), keys, enum members and input declarations. Comments are
 * the library's documentation of the same names, so they follow them. Two internal rules complete
 * the one-off names of the map: the generated host attribute (`uuid('pc')`, and the `^pc\d` of an
 * expression that matches it) and the default theme prefix (a `prefix: 'p'` property). The result
 * carries `edits`, one per token (`{ start, end, from, to }`), for the codemod's `--verify`.
 * App comments stay, and so do module paths in both scopes.
 */
export function rewriteTs(text, map, { ts, scope = 'app', cssVariables = true, fileName = 'source.ts' } = {}) {
    if (!ts) throw new Error('rewriteTs reads TypeScript with the compiler of the project it rewrites: pass { ts } (the typescript module).');
    const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const edits = [];
    const unresolved = [];
    const edit = (start, end, replacement) => {
        if (text.slice(start, end) !== replacement) edits.push({ start, end, replacement });
    };
    const report = (index, snippet, reason) => unresolved.push({ file: fileName, index, line: lineAt(text, index), snippet, reason });

    const isLiteral = (node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node);
    const isModulePath = (node) => ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent) || ts.isExternalModuleReference(node.parent) || ts.isLiteralTypeNode(node.parent);
    const nameText = (name) => (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isPrivateIdentifier(name) ? name.text : null);

    /** The raw text of a literal: one piece for a string, one per part of a template literal; `left` / `right` say a value touches it. */
    const piecesOf = (node) => {
        const concatLeft = /\+\s*$/.test(text.slice(0, node.getStart(file)));
        const concatRight = /^\s*\+/.test(text.slice(node.end));
        if (!ts.isTemplateExpression(node)) return [{ start: node.getStart(file) + 1, end: node.end - 1, left: concatLeft, right: concatRight }];
        const pieces = [{ start: node.head.getStart(file) + 1, end: node.head.end - 2, left: concatLeft, right: true }];
        node.templateSpans.forEach((span) => {
            const tail = ts.isTemplateTail(span.literal);
            pieces.push({ start: span.literal.getStart(file) + 1, end: span.literal.end - (tail ? 1 : 2), left: true, right: tail ? concatRight : true });
        });
        return pieces;
    };
    const rawOf = (piece) => text.slice(piece.start, piece.end);

    if (scope === 'library') {
        const token = (start, from, to) => edits.push({ start, end: start + from.length, replacement: to, from, to });
        const textEdits = (raw, at) => {
            for (const { index, from, to } of libraryEdits(raw, map, { cssVariables })) token(at + index, from, to);
        };
        const covered = [];
        const visit = (node) => {
            if (isLiteral(node) && !isModulePath(node)) {
                // the bare class prefix, as code that tests or builds a class with it writes it:
                // startsWith('p-'), 'p-' + kind. Every class of the library is agl- after the rename.
                if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && /^\.?p-$/.test(node.text)) {
                    token(node.getStart(file) + 1 + node.text.indexOf('p-'), 'p-', 'agl-');
                } else if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && ptKeyValue(node.text, map)) {
                    // a pass-through key as data-pc-name carries it, compared with the attribute:
                    // toHaveAttribute('data-pc-name', 'pcfilterclearbutton'), === 'pcmoveupbutton'
                    token(node.getStart(file) + 1, node.text, ptKeyValue(node.text, map));
                } else {
                    for (const piece of piecesOf(node)) {
                        const raw = rawOf(piece);
                        textEdits(raw, piece.start);
                        if (piece.right && ENDS_WITH_P.test(raw)) token(piece.end - 2, 'p-', 'agl-');
                    }
                }
            } else if (ts.isRegularExpressionLiteral(node)) {
                const start = node.getStart(file);
                const raw = text.slice(start, node.end);
                textEdits(raw, start);
                // the generated host attribute, as an expression that tests for it writes it: /^pc\d+$/
                for (const m of raw.matchAll(new RegExp(`(?<=\\^)${literal(map.generated.attribute.from)}(?=\\\\d)`, 'g'))) token(start + m.index, m[0], map.generated.attribute.to);
            } else if (ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) {
                const to = Object.hasOwn(map.ptKeys, node.text) ? map.ptKeys[node.text] : Object.hasOwn(map.inputs, node.text) ? map.inputs[node.text] : null;
                if (to) token(node.getStart(file), node.text, to);
            }
            // the generated host attribute: uuid('pc')
            if (ts.isCallExpression(node) && /(?:^|\.)uuid$/.test(node.expression.getText(file)) && node.arguments[0] && ts.isStringLiteral(node.arguments[0]) && node.arguments[0].text === map.generated.attribute.from) {
                token(node.arguments[0].getStart(file) + 1, map.generated.attribute.from, map.generated.attribute.to);
            }
            // the default theme prefix: prefix: 'p' writes the --p- variables
            const prefix = map.cssVarPrefix.from.replace(/^--|-$/g, '');
            if (ts.isPropertyAssignment(node) && nameText(node.name) === 'prefix' && ts.isStringLiteral(node.initializer) && node.initializer.text === prefix) {
                token(node.initializer.getStart(file) + 1, prefix, map.cssVarPrefix.to.replace(/^--|-$/g, ''));
            }
            if (isLiteral(node) || ts.isRegularExpressionLiteral(node)) {
                const pieces = ts.isTemplateExpression(node) ? [node.head, ...node.templateSpans.map((span) => span.literal)] : [node];
                for (const piece of pieces) covered.push([piece.getStart(file), piece.end]);
            }
            ts.forEachChild(node, visit);
        };
        visit(file);
        // Comments: the text outside every literal and regular expression that starts with // or /*.
        covered.sort((a, b) => a[0] - b[0]);
        let next = 0;
        for (let i = 0; i < text.length; i += 1) {
            while (next < covered.length && covered[next][1] <= i) next += 1;
            if (next < covered.length && covered[next][0] <= i) {
                i = covered[next][1] - 1;
                continue;
            }
            if (text[i] === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) {
                const close = text[i + 1] === '/' ? text.indexOf('\n', i) : text.indexOf('*/', i + 2);
                const end = close < 0 ? text.length : text[i + 1] === '/' ? close : close + 2;
                textEdits(text.slice(i, end), i);
                i = end - 1;
            }
        }
        return applyEdits(text, edits, unresolved, 'rewriteTs');
    }

    const isWrapper = (node) => node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isTypeAssertionExpression(node) || ts.isNonNullExpression(node));
    const namesPassThrough = (type) => Boolean(type) && /PassThrough/.test(type.getText(file));

    /** An object literal typed as a PassThrough object, or the pt / ptOptions of a configuration. */
    const isPassThroughRoot = (object) => {
        let child = object;
        let parent = object.parent;
        while (isWrapper(parent)) {
            if ((ts.isAsExpression(parent) || ts.isSatisfiesExpression(parent) || ts.isTypeAssertionExpression(parent)) && namesPassThrough(parent.type)) return true;
            child = parent;
            parent = parent.parent;
        }
        if ((ts.isVariableDeclaration(parent) || ts.isPropertyDeclaration(parent) || ts.isParameter(parent)) && parent.initializer === child) return namesPassThrough(parent.type);
        if (ts.isPropertyAssignment(parent) && parent.initializer === child) return /^(?:pt|ptOptions)$/.test(nameText(parent.name) ?? '');
        if (ts.isCallExpression(parent) && parent.arguments.includes(child)) return (parent.typeArguments ?? []).some(namesPassThrough);
        return false;
    };

    /** Whether a property sits in a PassThrough object, at any depth. */
    const inPassThrough = (property) => {
        let object = property.parent;
        while (object && ts.isObjectLiteralExpression(object)) {
            if (isPassThroughRoot(object)) return true;
            let up = object.parent;
            while (isWrapper(up)) up = up.parent;
            if (!up || !ts.isPropertyAssignment(up)) return false;
            object = up.parent;
        }
        return false;
    };

    /** What a call does with its string arguments: selector, class, attribute or binding; null when nothing known. */
    const callContext = (call) => {
        const callee = call.expression;
        const name = ts.isPropertyAccessExpression(callee) ? callee.name.text : ts.isIdentifier(callee) ? callee.text : null;
        let object = ts.isPropertyAccessExpression(callee) ? callee.expression : null;
        const objectName = object && (ts.isIdentifier(object) ? object.text : ts.isPropertyAccessExpression(object) ? object.name.text : null);
        if ((name === 'css' && objectName === 'By') || (name === 'get' && objectName === 'cy') || SELECTOR_CALLS.has(name)) return 'selector';
        if ((objectName === 'classList' && CLASS_LIST_CALLS.has(name)) || CLASS_CALLS.has(name)) return 'class';
        if (name === 'toContain') {
            if (object && ts.isPropertyAccessExpression(object) && object.name.text === 'not') object = object.expression;
            if (object && ts.isCallExpression(object) && object.expression.getText(file) === 'expect' && /\.classList$/.test(object.arguments[0]?.getText(file) ?? '')) return 'class';
        }
        if (ATTRIBUTE_CALLS.has(name)) return 'attribute';
        if (name === 'HostBinding') return 'binding';
        return null;
    };

    /** The context of an app string, from the nodes it sits in. */
    const contextOf = (literalNode) => {
        let child = literalNode;
        let parent = literalNode.parent;
        while (parent) {
            if (ts.isCallExpression(parent)) return parent.arguments.includes(child) ? (callContext(parent) ?? 'plain') : 'plain';
            if (ts.isPropertyAssignment(parent)) {
                if (parent.initializer !== child) return 'plain';
                const name = nameText(parent.name) ?? '';
                if (name === 'template') return 'template';
                if (name === 'styles' || name === 'css') return 'style';
                if (CLASS_BINDING.test(name) || inPassThrough(parent)) return 'class';
                return 'plain';
            }
            const passes =
                isWrapper(parent) ||
                ts.isArrayLiteralExpression(parent) ||
                ts.isTemplateSpan(parent) ||
                ts.isTemplateExpression(parent) ||
                ts.isReturnStatement(parent) ||
                (ts.isConditionalExpression(parent) && parent.condition !== child) ||
                (ts.isBinaryExpression(parent) && [ts.SyntaxKind.PlusToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(parent.operatorToken.kind)) ||
                ((ts.isArrowFunction(parent) || ts.isFunctionExpression(parent)) && parent.body === child) ||
                (ts.isBlock(parent) && (ts.isArrowFunction(parent.parent) || ts.isFunctionExpression(parent.parent)));
            if (!passes) return 'plain';
            child = parent;
            parent = parent.parent;
        }
        return 'plain';
    };

    const reportPlain = (raw, at, right) => reportUnplaced(raw, at, right, map, report);

    /**
     * A selector or stylesheet in a literal: each value is held by a marker while rewriteCss reads the whole.
     * `quote`: the quote of a string literal, unescaped while it is read ("[data-pc-name=\"button\"]").
     */
    const css = (pieces, quote) => {
        const marker = (index) => `0_${index}_0`;
        const marked = pieces.map((piece, index) => (index ? marker(index) : '') + rawOf(piece)).join('');
        const result = rewriteCss(quote ? unescapeQuote(marked, quote) : marked, map, { cssVariables });
        const parts = result.text.split(/0_\d+_0/);
        if (parts.length !== pieces.length) throw new Error(`rewriteTs: a value marker was lost in ${fileName}:${lineAt(text, pieces[0].start)}.`);
        pieces.forEach((piece, index) => {
            edit(piece.start, piece.end, quote ? escapeQuote(parts[index], quote) : parts[index]);
            if (piece.right && index < pieces.length - 1 && ENDS_WITH_P.test(rawOf(piece))) report(piece.end - 2, 'p-', RUN_TIME);
        });
        let offset = 0;
        const starts = pieces.map((piece, index) => {
            const at = offset + (index ? marker(index).length : 0);
            offset = at + piece.end - piece.start;
            return at;
        });
        for (const u of result.unresolved) {
            const index = starts.findLastIndex((start) => start <= u.index);
            report(pieces[index].start + u.index - starts[index], u.snippet, u.reason);
        }
    };

    const literalNode = (node) => {
        if (ts.isPropertyAssignment(node.parent) && node.parent.name === node) return;
        const pieces = piecesOf(node);
        const context = contextOf(node);
        const quote = ts.isStringLiteral(node) ? text[node.getStart(file)] : null;
        if (context === 'template') {
            if (pieces.length > 1) return report(pieces[0].start, 'template', 'an inline template built with ${…}: rewrite it by hand');
            const raw = rawOf(pieces[0]);
            const result = rewriteTemplate(quote ? unescapeQuote(raw, quote) : raw, map, { scope: 'app', cssVariables });
            edit(pieces[0].start, pieces[0].end, quote ? escapeQuote(result.text, quote) : result.text);
            for (const u of result.unresolved) report(pieces[0].start + u.index, u.snippet, u.reason);
        } else if (context === 'style' || context === 'selector') css(pieces, quote);
        else if (context === 'class') pieces.forEach((piece) => edit(piece.start, piece.end, classListText(rawOf(piece), piece.start, piece, map, report)));
        else if (context === 'attribute' && pieces.length === 1) {
            const to = renameAttribute(rawOf(pieces[0]), map);
            if (to) edit(pieces[0].start, pieces[0].end, to);
            // the value argument: toHaveAttribute('data-pc-name', 'pcfilter')
            else if (ptKeyValue(rawOf(pieces[0]), map)) reportPlain(rawOf(pieces[0]), pieces[0].start, pieces[0].right);
        } else if (context === 'binding' && pieces.length === 1) {
            const to = renameAttributeName(`[${rawOf(pieces[0])}]`, map, cssVariables);
            if (to) edit(pieces[0].start, pieces[0].end, to.slice(1, -1));
        } else pieces.forEach((piece) => reportPlain(rawOf(piece), piece.start, piece.right));
    };

    const property = (node) => {
        const key = nameText(node.name);
        if (key === null) return;
        const quoted = ts.isStringLiteral(node.name);
        const start = node.name.getStart(file) + (quoted ? 1 : 0);
        const end = node.name.end - (quoted ? 1 : 0);
        const passThrough = inPassThrough(node);
        const path = ptPath(key, map);
        if (path && passThrough) edit(start, end, ts.isShorthandPropertyAssignment(node) ? `${path}: ${key}` : path);
        else if (path) report(start, key, 'a pc key in an object the rename cannot tell is a PassThrough object: type it as …PassThrough, or rename the key by hand');
        else if (quoted && passThrough && Object.hasOwn(map.attributes, key)) edit(start, end, map.attributes[key]);
        else if (quoted && !passThrough) reportPlain(key, start, false);
    };

    /** A regular expression is never rewritten in an app: it is reported when it names an angulux class, a prefix of the map, or the bare p-. */
    const regularExpression = (node) => {
        const start = node.getStart(file);
        const raw = text.slice(start, node.end);
        const source = raw.slice(1, raw.lastIndexOf('/'));
        for (const found of source.matchAll(REGEX_CLASS_TOKEN)) {
            const name = found[0];
            const angulux = !found[1] || Object.hasOwn(map.classPrefixes, name) || renameClass(name, map) || (name.endsWith('-') && Object.keys(map.classes).some((c) => c.startsWith(name)));
            if (angulux) return report(start, raw, REGEX_CLASS);
        }
    };

    const visit = (node) => {
        if (isLiteral(node) && !isModulePath(node)) literalNode(node);
        else if (ts.isRegularExpressionLiteral(node)) regularExpression(node);
        else if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) property(node);
        ts.forEachChild(node, visit);
    };
    visit(file);
    return applyEdits(text, edits, unresolved, 'rewriteTs');
}

/* ------------------------------------------------------------------------------------------------
 * Apps: what the ng update migration and angulux-migrate --target 23 share
 * --------------------------------------------------------------------------------------------- */

/** The files of an app the rename reads: stylesheets, templates, TypeScript (specs included). */
export const APP_SOURCE = /\.(?:css|scss|sass|less|html|ts)$/;

/** One file of an app, read by its extension: `{ text, unresolved }`, or null for a file the rename does not read. */
export function rewriteAppFile(fileName, text, map, { ts, cssVariables = true } = {}) {
    if (!APP_SOURCE.test(fileName)) return null;
    if (fileName.endsWith('.ts')) return rewriteTs(text, map, { ts, scope: 'app', cssVariables, fileName });
    const result = fileName.endsWith('.html') ? rewriteTemplate(text, map, { scope: 'app', cssVariables }) : rewriteCss(text, map, { cssVariables });
    return { ...result, unresolved: result.unresolved.map((u) => ({ file: fileName, ...u })) };
}

/**
 * Whether the theme options of an app set the prefix of the theme variables to the map's (`options: { prefix: 'p' }`,
 * as the upstream theming docs show). Its variables then stay `--p-*` in 23 (spec AC-9), so a migration keeps the ones
 * its stylesheets read: pass `cssVariables: false`.
 */
export function setsThemePrefix(text, map, { ts, fileName = 'source.ts' } = {}) {
    const prefix = map.cssVarPrefix.from.replace(/^--|-$/g, '');
    const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
    const nameOf = (name) => (ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : null);
    const sets = (node) =>
        (ts.isPropertyAssignment(node) &&
            nameOf(node.name) === 'prefix' &&
            ts.isStringLiteralLike(node.initializer) &&
            node.initializer.text === prefix &&
            ts.isObjectLiteralExpression(node.parent) &&
            ts.isPropertyAssignment(node.parent.parent) &&
            nameOf(node.parent.parent.name) === 'options') ||
        Boolean(ts.forEachChild(node, sets));
    return sets(file);
}

/**
 * The raw text of a string literal with its own quote unescaped, so that a selector, stylesheet or template
 * in it reads as written; escapeQuote puts the escapes back. Every other escape stays a pair, `\\` among them.
 */
const unescapeQuote = (raw, quote) => raw.replace(/\\([\s\S])/g, (pair, c) => (c === quote ? c : pair));
const escapeQuote = (cooked, quote) => cooked.replace(/\\[\s\S]|["']/g, (found) => (found === quote ? `\\${quote}` : found));

/** The text with every edit applied, and the reports in source order. */
function applyEdits(text, edits, unresolved, who) {
    edits.sort((a, b) => a.start - b.start);
    let out = '';
    let at = 0;
    for (const { start, end, replacement } of edits) {
        if (start < at) throw new Error(`${who}: two rewrites overlap at line ${lineAt(text, start)}.`);
        out += text.slice(at, start) + replacement;
        at = end;
    }
    return { text: out + text.slice(at), unresolved: unresolved.sort((a, b) => a.index - b.index), edits };
}
