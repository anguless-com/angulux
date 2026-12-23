/**
 * Which design tokens a style sheet reads, and which of them a stock preset defines.
 *
 * Pure functions, so tools/test/check-style-tokens.test.mjs can hold them to cases the tree
 * does not contain today. tools/check-style-tokens.mjs says why the question matters.
 */
import ts from 'typescript';

/* Path segments that never reach a variable name. The same list as `excludedKeyRegex` in
   packages/angulux-styled/src/config/index.ts; the test compares the two. */
export const EXCLUDED_KEYS = /^(primitive|semantic|components|directives|variables|colorscheme|light|dark|common|root|states|extend|css)$/i;

const dashed = (key) => key.replace(/[A-Z]/g, (c, i) => (i === 0 ? c : '-' + c)).toLowerCase();

/** `form.field.fontSize` → `form-field-font-size`, the variable name without its prefix. */
export const variableName = (path) =>
    path
        .split('.')
        .filter((key) => !EXCLUDED_KEYS.test(key))
        .map(dashed)
        .join('-');

/** Every variable name a preset object defines. */
export function presetVariables(preset) {
    const names = new Set();
    const walk = (node, path) => {
        for (const [key, value] of Object.entries(node ?? {})) {
            if (key === 'css') continue; // a style sheet, not a token
            const next = EXCLUDED_KEYS.test(key) ? path : [...path, dashed(key)];
            if (value && typeof value === 'object') walk(value, next);
            else names.add(next.join('-'));
        }
    };
    walk(preset, []);
    return names;
}

/* `$dt('x')` returns the name of a variable for code to set, so it is not a read. */
const CALL = /(?<![$\w.])dt\(\s*(?:(['"`])([^'"`$\\]+)\1\s*([,)]))?/g;

/**
 * Every `dt(…)` in the strings and the code of a TypeScript source, comments left out.
 * `token` is null where the argument is not a plain string: the caller must not skip those.
 */
export function findReads(source, file = 'style.ts') {
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const reads = [];
    const scan = (text, start) => {
        /* A CSS comment is blanked, not cut, so the offsets stay true. */
        const code = text.replace(/\/\*[\s\S]*?\*\//g, (c) => ' '.repeat(c.length));
        for (const m of code.matchAll(CALL)) {
            reads.push({ token: m[2] ?? null, fallback: m[3] === ',', line: sf.getLineAndCharacterOfPosition(start + m.index).line + 1 });
        }
    };
    const visit = (node) => {
        if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
            scan(node.getText(sf), node.getStart(sf));
        } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'dt') {
            const [arg, fallback] = node.arguments;
            reads.push({
                token: arg && ts.isStringLiteralLike(arg) ? arg.text : null,
                fallback: fallback !== undefined,
                line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1
            });
        }
        ts.forEachChild(node, visit);
    };
    visit(sf);
    return reads;
}

/** The reads that leave a declaration without a value under a stock preset. */
export const unsafeReads = (reads, defined) => reads.filter((r) => r.token === null || (!r.fallback && !defined.has(variableName(r.token))));

/** `found` and `frozen` are { file: [token] }. What is new, and what the frozen list no longer needs. */
export function compare(frozen, found) {
    const minus = (a, b) =>
        Object.entries(a).flatMap(([file, tokens]) => tokens.filter((t) => !(b[file] ?? []).includes(t)).map((token) => ({ file, token })));
    return { added: minus(found, frozen), gone: minus(frozen, found) };
}

/** The frozen list cut down to what is still found. It cannot add. */
export const prune = (frozen, found) =>
    Object.fromEntries(
        Object.entries(frozen)
            .map(([file, tokens]) => [file, tokens.filter((t) => (found[file] ?? []).includes(t))])
            .filter(([, tokens]) => tokens.length)
    );
