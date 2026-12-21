import { readFileSync, readdirSync, lstatSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { ELEMENTS, ATTRIBUTES, IMPORT_FROM, IMPORT_TO } from './selector-map.mjs';
import { rewriteText } from './apply.mjs';
import { APP_SOURCE, map, namesIn, setsThemePrefix } from './rename-23.mjs';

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

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/**
 * Element selectors, matched ONLY in tag position.
 *
 * The `<` or `</` anchor is what keeps `.p-button` in a stylesheet — or in a `styles: []`
 * block inside a component — from being mistaken for a selector. The fork deliberately kept
 * every `.p-*` CSS class name so themes keep working, so rewriting one would break a
 * consumer's styling in a way nothing would report.
 */
const ELEMENT_RX = /<\/?([a-zA-Z][a-zA-Z0-9-]*)/g;

/**
 * Attribute selectors, matched only where an attribute can appear: after whitespace, and
 * optionally wrapped in Angular's binding brackets. `pButton`, `[pTooltip]`, `(pSomething)`.
 * The trailing boundary stops `pButton` from matching inside `pButtonish`.
 */
const ATTRIBUTE_RX = /(?<=\s)[[(]?([a-zA-Z][a-zA-Z0-9]*)[\])]?(?=[\s=>\]/])/g;

/** `from 'primeng'` / `from "primeng/table"` — the quoted specifier, not any mention. */
const IMPORT_RX = /(['"])(primeng(?:\/[a-zA-Z0-9._-]+)*)\1/g;

function scanTemplate(text, file, findings) {
    for (const m of text.matchAll(ELEMENT_RX)) {
        const to = ELEMENTS[m[1]];
        if (to) findings.push({ category: 'element', file, line: lineOf(text, m.index), from: m[1], to });
    }
    for (const m of text.matchAll(ATTRIBUTE_RX)) {
        const to = ATTRIBUTES[m[1]];
        if (to) findings.push({ category: 'attribute', file, line: lineOf(text, m.index), from: m[1], to });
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

    const pkgPath = join(projectRoot, 'package.json');
    if (existsSync(pkgPath)) {
        const text = readFileSync(pkgPath, 'utf8');
        let pkg;
        try {
            pkg = JSON.parse(text);
        } catch {
            pkg = null;
        }
        if (pkg) {
            for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
                if (pkg[field]?.[IMPORT_FROM]) {
                    const idx = text.indexOf(`"${IMPORT_FROM}"`);
                    findings.push({
                        category: 'dependency',
                        file: relative(projectRoot, pkgPath),
                        line: idx >= 0 ? lineOf(text, idx) : 1,
                        from: IMPORT_FROM,
                        to: IMPORT_TO
                    });
                }
            }
        }
    }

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

        if (CODE_EXT.has(ext)) {
            for (const m of text.matchAll(IMPORT_RX)) {
                findings.push({
                    category: 'import',
                    file,
                    line: lineOf(text, m.index),
                    from: m[2],
                    to: m[2].replace(IMPORT_FROM, IMPORT_TO)
                });
            }
        }

        if (legacy) {
            // Templates live in .html files and in `template:` blocks inside components; both
            // are scanned the same way, because the same selectors appear in both.
            scanTemplate(text, file, findings);
        }

        // The 23 names, read in the text the target-22 rewrite leaves, as --write applies both.
        if (names) findings.push(...namesIn(file, legacy ? rewriteText(text, { code: CODE_EXT.has(ext) }) : text, { ts, cssVariables }).findings);
    }

    return findings;
}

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
