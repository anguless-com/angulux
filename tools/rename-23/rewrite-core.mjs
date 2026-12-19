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
 * This part reads stylesheets: CSS, SCSS and LESS files, a component's `styles`, a preset's `css`.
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
