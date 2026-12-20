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

/** The map's name for an attribute written in a selector; null when it is not one the rename touches. */
function renameAttribute(name, map) {
    if (Object.hasOwn(map.attributes, name)) return map.attributes[name];
    if (name === map.styleIdAttribute.from) return map.styleIdAttribute.to;
    return null;
}

const CLASS_SELECTOR = /\.(p-[a-z][\w-]*)/g;
const LAYER_RULE = /@layer\b([^;{]*)/g;
const ATTRIBUTE_SELECTOR = /^\[(\s*)([\w-]+)(\s*)(?:([~|^$*]?=)(\s*)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s\]]+)(\s*[is]?\s*))?\]$/;

const lineAt = (text, index) => text.slice(0, index).split('\n').length;
/** A map value as a literal piece of a regular expression: every metacharacter escaped, the backslash first among them. */
const literal = (value) => value.replace(/[\\^$.*+?()[\]{}|\/-]/g, '\\$&');

/**
 * Rewrites one stylesheet. Strings and `url()` are copied as they are: a file name or generated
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
        return to ? `[${lead}${to}${gap}${operator ?? ''}${gap2 ?? ''}${rawValue ?? ''}${tail ?? ''}]` : selector;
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

/**
 * A string the rewrite cannot place, reported when it names an angulux class, data attribute or pc
 * key, or ends in p- before a value. It stays as written: an app's string may be anything.
 */
function reportUnplaced(raw, at, right, map, report) {
    if (right && ENDS_WITH_P.test(raw)) return report(at + raw.length - 2, 'p-', RUN_TIME);
    for (const found of raw.matchAll(CODE_CLASS_TOKEN)) {
        const name = found[2];
        if (Object.hasOwn(map.classPrefixes, name) || renameClass(name, map)) {
            return report(at + found.index + found[1].length, name, 'names an angulux class where the rename cannot tell it is one (not a selector, classList or class binding): rename it to agl- by hand if it is');
        }
    }
    const attribute = raw.match(DATA_ATTRIBUTE_TOKEN)?.find((name) => Object.hasOwn(map.attributes, name));
    if (attribute) return report(at + raw.indexOf(attribute), attribute, 'names an angulux data attribute where the rename cannot tell it is one: rename it by hand if it is');
    if (ptPath(raw, map)) report(at, raw, 'names a pc key where the rename cannot tell it is a PassThrough key: rename it by hand if it is');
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

    /** The head of a class finished at run time: the map's prefix, or the head of map classes; p- alone is reported. */
    const renameHead = (head, at) => {
        if (Object.hasOwn(map.classPrefixes, head)) return map.classPrefixes[head];
        if (head !== 'p-' && Object.keys(map.classes).some((c) => c.startsWith(head))) return `agl-${head.slice(2)}`;
        if (head === 'p-') report(at, head, RUN_TIME);
        return head;
    };

    /** A written class list. `left`: a value comes before it; `right`: a value comes after it. */
    const classList = (raw, at, { left = false, right = false } = {}) => {
        const parts = raw.split(/(\s+)/);
        let offset = 0;
        const out = parts.map((part, index) => {
            const start = offset;
            offset += part.length;
            if (!part.startsWith('p-') || (left && index === 0)) return part;
            const whole = renameClass(part, map);
            if (whole) return whole;
            return right && index === parts.length - 1 ? renameHead(part, at + start) : part;
        });
        edit(at, at + raw.length, out.join(''));
    };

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

    const renameName = (name) => {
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
    };

    const attribute = (name, nameAt, value, valueAt, tagName) => {
        const renamed = renameName(name);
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

    edits.sort((a, b) => a.start - b.start);
    let out = '';
    let at = 0;
    for (const { start, end, replacement } of edits) {
        if (start < at) throw new Error(`rewriteTemplate: two rewrites overlap at line ${lineAt(text, start)}.`);
        out += text.slice(at, start) + replacement;
        at = end;
    }
    return { text: out + text.slice(at), unresolved: unresolved.sort((a, b) => a.index - b.index) };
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
