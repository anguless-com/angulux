/**
 * squeeze-css — ships the stylesheets without their indentation and their comments.
 *
 * Why it is needed. Every stylesheet of the library is a template literal, and to a minifier a
 * template literal is data: the new lines, the eight spaces before each declaration and the notes
 * to a maintainer all reached the application, in its bundle, to be taken out in the browser by
 * `minifyCSS` right before the sheet goes on the page. A fifth of the bytes of the stylesheets was
 * that. It is taken out here instead, once, by the same rules (`minifyCSS` in
 * packages/angulux-utils/src/object/methods), so the page gets the same sheet.
 *
 * What is a stylesheet: a template literal with the comment `css` in front of it, the mark every one
 * of them carries for the sake of the editor. What stands in a `${…}` is code and is left alone, and
 * so is a template inside one unless it has the mark too.
 *
 * The lines taken out of a sheet come back as empty lines behind it, outside the string, where the
 * minifier of the application drops them. So what follows in the file keeps its line, and the source
 * map that was made before stays right.
 */

import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const MARK = /\/\*\s*css\s*\*\//;

/** `minifyCSS` of the library, for a piece of a sheet: what is around the piece is not known, so its ends are not trimmed. */
export const squeeze = (css) =>
    css
        .replace(/\/\*(?:(?!\*\/)[\s\S])*\*\/|[\r\n\t]+/g, '')
        .replace(/ {2,}/g, ' ')
        .replace(/ ([{:}]) /g, '$1')
        .replace(/([;,]) /g, '$1')
        .replace(/ !/g, '!')
        .replace(/: /g, ':');

/** The source of a module with every marked stylesheet squeezed. */
export function squeezeStylesheets(source, fileName = 'module.ts') {
    if (!MARK.test(source)) return source;

    const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
    const edits = [];

    const visit = (node) => {
        const template = ts.isTemplateExpression(node) || ts.isNoSubstitutionTemplateLiteral(node);

        if (template && MARK.test(source.slice(node.pos, node.getStart()))) {
            const pieces = ts.isTemplateExpression(node) ? [node.head, ...node.templateSpans.map((span) => span.literal)] : [node];

            pieces.forEach((piece, i) => {
                const last = i === pieces.length - 1;
                // A piece opens with a backtick or the brace that ends an expression, and closes with a backtick or `${`.
                const start = piece.getStart() + 1;
                const end = piece.end - (last ? 1 : 2);
                let text = squeeze(source.slice(start, end));

                if (i === 0) text = text.trimStart();
                if (last) text = text.trimEnd();
                edits.push({ start, end, text });
            });

            const lines = (text) => text.split('\n').length - 1;
            const removed = edits.slice(-pieces.length).reduce((sum, { start, end, text }) => sum + lines(source.slice(start, end)) - lines(text), 0);

            edits.push({ start: node.end, end: node.end, text: '\n'.repeat(removed) });
        }

        ts.forEachChild(node, visit);
    };

    visit(file);

    return edits
        .sort((a, b) => b.start - a.start || b.end - a.end)
        .reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), source);
}

/** The same for a package that tsup builds. */
export const squeezeCssPlugin = {
    name: 'squeeze-css',
    setup(build) {
        build.onLoad({ filter: /[\\/]src[\\/].*\.ts$/ }, async ({ path }) => ({ contents: squeezeStylesheets(await readFile(path, 'utf8'), path), loader: 'ts' }));
    }
};
