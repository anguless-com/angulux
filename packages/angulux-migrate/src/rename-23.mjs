import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, sep } from 'node:path';
import { APP_SOURCE, rewriteAppFile, setsThemePrefix } from './rename-23-core.mjs';

/**
 * `--target 23`: the DOM names of angulux 23.0.0. angulux 23 renames the DOM names of its components once
 * (`.p-*` classes, `data-pc-*` / `data-p-*` attributes, `--p-*` variables, `pc*` pass-through keys, the
 * `p…PT` / `p…Unstyled` inputs) to `agl-`, through one map. This package carries a copy of that map and of
 * the core that reads it (`rename-23-map.json`, `rename-23-core.mjs`), the same two files the
 * `ng update` migration of angulux 23 uses; `test/rename-23-bundle.test.mjs` fails when they drift.
 *
 * A name is renamed only where its position says what it is, and only when the map holds it: `p-4` and a
 * project's own `.p-mine` stay. What the rename cannot see (a class built at run time) is listed apart,
 * with its line, and left as written.
 */

export const TARGETS = [22, 23];
export const map = JSON.parse(readFileSync(new URL('./rename-23-map.json', import.meta.url), 'utf8'));
export { APP_SOURCE, setsThemePrefix };

/** The target when none is given: 23 once angulux 23 or later is installed in the project, else 22. */
export function defaultTarget(projectRoot) {
    try {
        const { version } = JSON.parse(readFileSync(join(projectRoot, 'node_modules', '@anguless', 'angulux', 'package.json'), 'utf8'));
        if (Number.parseInt(version, 10) >= 23) return { target: 23, line: `Target: angulux 23, because @anguless/angulux ${version} is installed here.` };
    } catch {
        // not installed, or unreadable: the target of angulux 22
    }
    return { target: 22, line: 'Target: angulux 22, because no @anguless/angulux 23 or later is installed here. Moving to angulux 23? Re-run with --target 23.' };
}

/** The project's own TypeScript, which reads its .ts files; null when it is not installed. */
export function projectTypeScript(projectRoot) {
    try {
        return createRequire(join(projectRoot, 'package.json'))('typescript');
    } catch {
        return null;
    }
}

const TOKEN = /[\w$-]+/g;

/**
 * The 23 names of one file, from its text after the target-22 rewrite: `{ text, findings }`. A finding per
 * renamed name (`p-button → agl-button`, with its line); a line whose words do not pair up one to one
 * (`{ pcFilter }` becomes `{ aglFilter: pcFilter }`) is one finding, the line before and after. What the
 * rename cannot see is a `manual` finding. A file the core refuses is one `manual` finding and keeps its text.
 */
export function namesIn(file, text, { ts, cssVariables = true }) {
    const name = file.split(sep).join('/');
    let result;
    try {
        result = rewriteAppFile(name, text, map, { ts, cssVariables });
    } catch (error) {
        return { text, findings: [{ category: 'manual', file, line: 1, from: name, to: `not migrated, rename its angulux names to agl- by hand (${error.message})` }] };
    }
    if (!result) return { text, findings: [] };
    const findings = [];
    const before = text.split('\n');
    const after = result.text.split('\n');
    if (before.length !== after.length) findings.push({ category: 'name', file, line: 1, from: name, to: 'renamed' });
    else {
        before.forEach((line, index) => {
            if (line === after[index]) return;
            const a = line.match(TOKEN) ?? [];
            const b = after[index].match(TOKEN) ?? [];
            if (a.length !== b.length) return findings.push({ category: 'name', file, line: index + 1, from: line.trim(), to: after[index].trim() });
            a.forEach((word, at) => {
                if (word !== b[at]) findings.push({ category: 'name', file, line: index + 1, from: word, to: b[at] });
            });
        });
    }
    for (const { line, snippet, reason } of result.unresolved) findings.push({ category: 'manual', file, line, from: snippet, to: reason });
    return { text: result.text, findings };
}
