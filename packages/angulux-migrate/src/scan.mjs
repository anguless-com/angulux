import { readFileSync, readdirSync, lstatSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { APP_SOURCE, map, namesIn, setsThemePrefix } from './rename-23.mjs';
import { THEMES, rewrite, rewriteManifestFile } from './rewrite.mjs';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.angular', 'coverage', '.next', 'out']);
const TEMPLATE_EXT = new Set(['.html', '.htm']);
const CODE_EXT = new Set(['.ts', '.js', '.mjs', '.tsx', '.jsx']);

export function* walk(dir, root = dir) {
    let entries;
    try {
        entries = readdirSync(dir);
    } catch {
        return;
    }
    for (const name of entries) {
        if (SKIP_DIRS.has(name)) continue;
        const full = join(dir, name);
        let st;
        try {
            st = lstatSync(full);
        } catch {
            continue;
        }

        // lstat, not stat, and the link is skipped rather than followed.
        //
        // Paths here are built lexically by `join`, and `apply()` reverses that with
        // another `join`, so a path that traverses a link keeps the LINK's name — and the
        // write lands on the target, outside the directory `checkWritable()` just proved
        // clean. `git checkout -- .` does not reach it. Skipping links keeps the set this
        // tool can write to lexically inside the project, which is the only version of
        // that set the clean-tree check actually says anything about.
        //
        // A Windows junction reports `isSymbolicLink()` true here, so it is covered.
        if (st.isSymbolicLink()) continue;

        if (st.isDirectory()) yield* walk(full, root);
        else yield full;
    }
}

/**
 * Everything migrating a project to angulux would change, with nothing changed.
 *
 * Matching is by POSITION and against an ALLOWLIST — never a `p-` → `agl-` pattern. Both
 * properties matter: position keeps CSS classes out of it, and the allowlist keeps a
 * project's own `<p-widget>` out of it.
 *
 * At target 23 (`target: 23`, with the project's TypeScript as `ts`) it also lists the DOM names
 * angulux 23 renames, through the rename map (rename-23.mjs): category `name`, one per name, and
 * `manual`, what the rename cannot see. `cssVariables: false` keeps the `--p-*` variables.
 *
 * @returns {Array<{category: string, file: string, line?: number, from: string, to: string}>}
 */
export function scan(projectRoot, { target = 22, ts = null, cssVariables = true } = {}) {
    const findings = [];

    for (const full of walk(projectRoot)) {
        const ext = extname(full);
        const file = relative(projectRoot, full);
        if (file === 'package.json') continue;

        // At target 22 stylesheets are never read: angulux 22 keeps the `.p-*` class names, so
        // there is nothing here to migrate and everything here to get wrong. At target 23 they
        // are, through the map, which renames only the names angulux 23 renames.
        const legacy = TEMPLATE_EXT.has(ext) || CODE_EXT.has(ext);
        const names = target === 23 && APP_SOURCE.test(file);
        if (!legacy && !names) continue;

        let text;
        try {
            text = readFileSync(full, 'utf8');
        } catch {
            continue;
        }

        // Templates live in .html files and in the strings of a component. Both are read the same way, by the
        // rewrite that --write applies, so the list is what it writes.
        const first = legacy ? rewrite(text, { code: CODE_EXT.has(ext) }) : { text, findings: [] };
        findings.push(...first.findings.map((finding) => ({ file, ...finding })));

        // The 23 names, read in the text the target-22 rewrite leaves, as --write applies both.
        if (names) findings.push(...namesIn(file, first.text, { ts, cssVariables }).findings);
    }

    // After the files, for what they import decides whether the themes have to be a dependency too.
    const manifest = join(projectRoot, 'package.json');
    if (existsSync(manifest)) {
        const { findings: found } = rewriteManifestFile(readFileSync(manifest, 'utf8'), { target, themes: needsThemes(findings) });
        findings.unshift(...found.map((finding) => ({ file: 'package.json', ...finding })));
    }

    return findings;
}

/** Whether the files that these findings are of import `@anguless/angulux-themes` once they are written. */
export const needsThemes = (findings) => findings.some(({ category, to }) => category === 'import' && to === THEMES);

/** The first .ts file whose theme options set the prefix to `p` (spec AC-9: its variables stay `--p-*`), or null. */
export function themePrefixFile(projectRoot, ts) {
    for (const full of walk(projectRoot)) {
        if (extname(full) !== '.ts') continue;
        let text;
        try {
            text = readFileSync(full, 'utf8');
        } catch {
            continue;
        }
        if (setsThemePrefix(text, map, { ts, fileName: full })) return relative(projectRoot, full);
    }
    return null;
}
