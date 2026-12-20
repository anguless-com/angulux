'use strict';

/**
 * The `ng update` migration of angulux 23.0.0 (plan T2.9, spec AC-10). `ng update @anguless/angulux`
 * runs it once, on an app moving from 22.x to 23: it renames the DOM names of the components in the
 * app's own sources, through the map of the rename (`rename-map.json`, CONSTITUTION P5 2.0.0) and the
 * core that reads it (`rewrite-core.mjs`), the same two files the repo's own rename used:
 *
 * - stylesheets (`.css`, `.scss`, `.sass`, `.less`): classes, data attributes, `--p-` variables, the layer;
 * - templates (`.html`): the same, plus class bindings, the 15 renamed inputs and pc keys of `[pt]`;
 * - TypeScript (`.ts`, specs included): inline templates and styles, selectors, class lists, preset
 *   `css` blocks, PassThrough objects.
 *
 * A name is renamed only where its position says what it is and the map holds it: `p-4` (a utility
 * class) and `.p-mine` (the app's own) stay. What it cannot rewrite (a class built at run time,
 * `startsWith('p-')`, a regular expression) is printed with `file:line` and left as written.
 *
 * It reads no dependency of its own: the Tree comes from the CLI, TypeScript from the project. It is
 * CommonJS because the devkit loads a factory with require(); it loads the core (an ES module) with
 * import(), which a Rule may await.
 */

/** Directories that hold no source of the app: installed packages, build output, caches. */
const SKIP = new Set(['node_modules', 'dist', 'out-tsc', 'coverage', '.angular', '.git', '.nx', '.cache']);
const SOURCE = /\.(?:css|scss|sass|less|html|ts)$/;

/** Every source file of the tree, sorted, outside the skipped directories. */
function sourcesOf(dir, found = []) {
    for (const name of dir.subfiles) {
        if (SOURCE.test(name)) found.push(dir.file(name).path);
    }
    for (const name of dir.subdirs) if (!SKIP.has(name)) sourcesOf(dir.dir(name), found);
    return found.sort();
}

/** The TypeScript of the project the migration runs in: it reads `.ts` with the project's own compiler. */
function projectTypeScript() {
    for (const from of [process.cwd(), __dirname]) {
        try {
            return require(require.resolve('typescript', { paths: [from] }));
        } catch {
            // not found from here: try the next place
        }
    }
    throw new Error('angulux 23 migration: TypeScript is not installed in this project; the migration reads .ts files with it.');
}

/**
 * Whether the app sets the theme prefix to `p` (`options: { prefix: 'p' }`): its theme variables then stay
 * `--p-*` in 23 (spec AC-9), so its stylesheets keep reading them.
 */
function setsPrefixP(ts, path, text) {
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
    const nameOf = (name) => (ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : null);
    let found = false;
    const visit = (node) => {
        if (
            ts.isPropertyAssignment(node) &&
            nameOf(node.name) === 'prefix' &&
            ts.isStringLiteralLike(node.initializer) &&
            node.initializer.text === 'p' &&
            ts.isObjectLiteralExpression(node.parent) &&
            ts.isPropertyAssignment(node.parent.parent) &&
            nameOf(node.parent.parent.name) === 'options'
        ) {
            found = true;
        }
        if (!found) ts.forEachChild(node, visit);
    };
    visit(file);
    return found;
}

function migrateTo23() {
    return async (tree, context) => {
        const { rewriteCss, rewriteTemplate, rewriteTs } = await import('../rewrite-core.mjs');
        const map = require('../rename-map.json');
        const ts = projectTypeScript();

        const sources = sourcesOf(tree.getDir('/')).map((path) => ({ path, name: path.replace(/^\//, ''), text: tree.read(path).toString('utf8') }));
        const keepsPrefix = sources.find(({ name, text }) => name.endsWith('.ts') && setsPrefixP(ts, name, text));
        const cssVariables = !keepsPrefix;
        if (keepsPrefix) {
            context.logger.info(
                `${keepsPrefix.name} sets the theme prefix to 'p' (options: { prefix: 'p' }), so the theme variables stay --p-* in 23: the --p- variables of the app were kept. To move to --agl-*, remove the option and rename them.`
            );
        }

        const reports = [];
        let changed = 0;
        for (const { path, name, text } of sources) {
            let result;
            try {
                if (name.endsWith('.ts')) result = rewriteTs(text, map, { ts, scope: 'app', cssVariables, fileName: name });
                else if (name.endsWith('.html')) result = rewriteTemplate(text, map, { scope: 'app', cssVariables });
                else result = rewriteCss(text, map, { cssVariables });
            } catch (error) {
                reports.push(`${name}: not migrated, rename its angulux names to agl- by hand (${error.message})`);
                continue;
            }
            if (result.text !== text) {
                tree.overwrite(path, result.text);
                changed += 1;
            }
            for (const { line, snippet, reason } of result.unresolved) reports.push(`${name}:${line} ${snippet}: ${reason}`);
        }

        context.logger.info(`angulux 23: renamed the DOM names of the components (p- classes, data-pc- attributes, --p- variables, pc keys, p inputs) to agl- in ${changed} of ${sources.length} file(s).`);
        if (reports.length) {
            context.logger.warn(`${reports.length} place(s) the migration cannot rewrite. Check each by hand:`);
            for (const report of reports) context.logger.warn(report);
        }
    };
}

module.exports = { migrateTo23 };
