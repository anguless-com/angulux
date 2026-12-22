#!/usr/bin/env node
/**
 * apply — the repo codemod of the angulux 23.0.0 rename (CONSTITUTION P5 2.0.0). Run once, on trip
 * day, on a clean tree: it renames every PrimeNG DOM and API name the map holds across angulux's
 * own sources, through the rewriter core in library scope (`rewriteTs` for scripts, `libraryEdits`
 * for the other text files), and prints what it could not place.
 *
 * The folders are the library, its styles, themes and the two forked packages whose code writes
 * the same names at run time (angulux-utils adds `p-overflow-hidden` to the body; angulux-styled
 * writes the `--p-` variables, the style-tag attribute and the `primeui` layer), and the showcase,
 * the verification app and the end-to-end suite. `attic/` is never touched: a module promoted from
 * it later is renamed by the name gate.
 *
 * Usage:
 *   node tools/rename-23/apply.mjs            # rename in place
 *   node tools/rename-23/apply.mjs --dry      # count only, write nothing
 *   node tools/rename-23/apply.mjs --verify   # prove the tree is HEAD plus the rename, nothing else
 *   --root <dir>                               # another checkout (the tests use one)
 *
 * Two comments of the forked packages are reworded on top (REWORDS): they name PrimeTek products,
 * and the forks' source maps carry comments into the installed package (spec AC-8).
 *
 * `--verify` reads every file at HEAD, computes the rename of it again, and requires that:
 *   1. each rename is one entry of the map (or a rewording), at the position of the name it replaces;
 *   2. reversing those renames by position in the working tree gives HEAD back, byte for byte;
 *   3. no other tracked file differs from HEAD;
 *   4. read again by the map's own readers, the renamed sources hold none of the names it renames.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { MAP_FILE, ROOT, codeClassNames, dataAttributeNames, keyframeNames, pInputNames, pcNames } from './map.mjs';
import { libraryClassName, libraryEdits, ptKeyValue, rewriteTs } from './rewrite-core.mjs';

export const TARGETS = [
    'packages/angulux/src',
    'packages/angulux-styles',
    'packages/angulux-themes',
    'packages/angulux-styled/src',
    'packages/angulux-utils/src',
    'apps/showcase',
    'apps/verify',
    'e2e'
];
/**
 * Comments reworded with the rename, each exactly once in its file. The tests hold every rule to
 * its line on the tree as it is, so a line changed before trip day fails the build, not the trip.
 */
export const REWORDS = [
    {
        file: 'packages/angulux-utils/src/object/methods/resolveFieldData.ts',
        from: '// Performance optimization: https://github.com/primefaces/primereact/issues/4797',
        to: '// Performance optimization: reading the field directly comes first, it is the common case'
    },
    {
        file: 'packages/angulux-styled/src/utils/themeUtils.ts',
        from: ' // @todo data-primevue -> data-primeui check in primevue usestyle',
        to: ''
    }
];

const SCRIPT = /\.[cm]?[jt]s$/;
const TEXT = /\.(?:html|css|scss|json)$/;
const NEVER = /(?:^|\/)(?:attic|ref|node_modules|dist)\//;

/** The tracked files of the targets the codemod reads. */
export function targetFiles(root = ROOT) {
    return execFileSync('git', ['ls-files', '-z', '--', ...TARGETS], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
        .split('\0')
        .filter((file) => file && (SCRIPT.test(file) || TEXT.test(file)) && !NEVER.test(file))
        .sort();
}

/** The rewordings of one file, as edits; throws when a rule's line is neither as it was nor reworded. */
function rewordEdits(file, text) {
    const edits = [];
    for (const rule of REWORDS.filter((r) => r.file === file)) {
        const at = text.indexOf(rule.from);
        const once = at >= 0 && text.indexOf(rule.from, at + 1) < 0;
        if (once) edits.push({ start: at, end: at + rule.from.length, from: rule.from, to: rule.to });
        // Already reworded (a second run) is fine; the test of REWORDS holds each line on the tree as it is.
        else if (at >= 0 || (rule.to && !text.includes(rule.to))) {
            throw new Error(`${file}: the rewording of "${rule.from}" found it ${at < 0 ? 'nowhere' : 'twice'}; update REWORDS in tools/rename-23/apply.mjs`);
        }
    }
    return edits;
}

/** One file renamed: its new text, one edit per token (`{ start, end, from, to }`), and what it could not place. */
export function rewriteFile(file, text, map) {
    const rewords = rewordEdits(file, text);
    if (SCRIPT.test(file)) {
        const result = rewriteTs(text, map, { ts, scope: 'library', fileName: file });
        if (!rewords.length) return result;
        // a rewording replaces a whole comment: the token edits inside it give way to it
        const inside = (edit) => rewords.some((r) => edit.start >= r.start && edit.end <= r.end);
        const edits = [...result.edits.filter((edit) => !inside(edit)), ...rewords].sort((a, b) => a.start - b.start);
        let out = '';
        let at = 0;
        for (const { start, end, to } of edits) {
            out += text.slice(at, start) + to;
            at = end;
        }
        return { text: out + text.slice(at), edits, unresolved: result.unresolved };
    }
    const edits = [...libraryEdits(text, map).map(({ index, from, to }) => ({ start: index, end: index + from.length, from, to })), ...rewords].sort((a, b) => a.start - b.start);
    let out = '';
    let at = 0;
    for (const { start, end, to } of edits) {
        out += text.slice(at, start) + to;
        at = end;
    }
    return { text: out + text.slice(at), edits, unresolved: [] };
}

/** Whether `from` → `to` is one entry of the map. */
export function isMapEntry(from, to, map) {
    const bare = (prefix) => prefix.replace(/^--|-$/g, '');
    return (
        REWORDS.some((rule) => rule.from === from && rule.to === to) ||
        (from.startsWith('p-') && libraryClassName(from, map) === to) ||
        (from === 'p-' && to === 'agl-') ||
        ptKeyValue(from, map) === to ||
        [map.attributes, map.inputs, map.ptKeys, map.generated.ids].some((family) => Object.hasOwn(family, from) && family[from] === to) ||
        [map.cssVarPrefix, map.styleIdAttribute, map.layer, map.generated.attribute].some((entry) => entry.from === from && entry.to === to) ||
        (from === bare(map.cssVarPrefix.from) && to === bare(map.cssVarPrefix.to))
    );
}

/**
 * The text before the renames, rebuilt from the renamed text by position: each edit's new name is
 * found where the edits put it and replaced by its old one. Throws when a position does not hold
 * the new name, or the pair is not an entry of the map.
 */
export function reverseByPosition(renamed, edits, map) {
    let out = '';
    let at = 0;
    let shift = 0;
    for (const { start, from, to } of [...edits].sort((a, b) => a.start - b.start)) {
        const position = start + shift;
        if (renamed.slice(position, position + to.length) !== to) throw new Error(`position ${position} holds "${renamed.slice(position, position + to.length)}", not "${to}"`);
        if (!isMapEntry(from, to, map)) throw new Error(`"${from}" → "${to}" is not an entry of the map`);
        out += renamed.slice(at, position) + from;
        at = position + to.length;
        shift += to.length - from.length;
    }
    return out + renamed.slice(at);
}

/**
 * The names of the map still in a renamed source, read by the readers the map was generated by,
 * and the one-off names. A name of the same shape outside the map (`data-p-test` in a spec's
 * pass-through, Tailwind's `p-px`) is not the library's, and is not counted.
 */
export function leftIn(file, text, map) {
    const left = [];
    if (SCRIPT.test(file)) {
        const { classes, prefixes } = codeClassNames(text, file);
        for (const name of [...classes, ...prefixes, ...keyframeNames(text, file)]) if (libraryClassName(name, map)) left.push(name);
        for (const name of dataAttributeNames(text, file)) if (Object.hasOwn(map.attributes, name)) left.push(name);
        for (const name of [...pInputNames(text, file), ...pcNames(text, file)]) if (Object.hasOwn(map.inputs, name) || Object.hasOwn(map.ptKeys, name)) left.push(name);
    } else {
        left.push(...libraryEdits(text, map).map(({ from }) => from));
    }
    for (const m of text.matchAll(/data-(?:agl|pc)-name\s*[~|^$*]?=\s*\\?["']?(pc[a-z]+)/g)) if (ptKeyValue(m[1], map)) left.push(m[1]);
    if (SCRIPT.test(file)) for (const m of text.matchAll(/(["'`])(pc[a-z]+)\1/g)) if (ptKeyValue(m[2], map)) left.push(m[2]);
    for (const name of [...Object.keys(map.generated.ids), map.styleIdAttribute.from]) if (text.includes(name)) left.push(name);
    if (new RegExp(`(?<![\\w-])${map.layer.from}(?![\\w-])`).test(text)) left.push(map.layer.from);
    if (/\buuid\(\s*'pc'\s*\)/.test(text)) left.push("uuid('pc')");
    return [...new Set(left)];
}

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

/** The command line. Returns the exit code. */
export function main(argv = process.argv.slice(2)) {
    const rootAt = argv.indexOf('--root');
    const root = rootAt >= 0 ? resolve(argv[rootAt + 1]) : ROOT;
    const dry = argv.includes('--dry');
    const verify = argv.includes('--verify');
    const map = JSON.parse(readFileSync(join(root, MAP_FILE), 'utf8'));
    const files = targetFiles(root);

    if (verify) {
        const problems = [];
        let compared = 0;
        let renames = 0;
        for (const file of files) {
            let before;
            try {
                before = git(root, ['show', `HEAD:${file}`]);
            } catch {
                continue; // a new file has no original to compare against
            }
            compared += 1;
            const now = readFileSync(join(root, file), 'utf8');
            const { edits } = rewriteFile(file, before, map);
            renames += edits.length;
            try {
                if (reverseByPosition(now, edits, map) !== before) problems.push(`${file}: reversing the renames by position does not give HEAD back`);
            } catch (error) {
                problems.push(`${file}: ${error.message}`);
            }
            const left = leftIn(file, now, map);
            if (left.length) problems.push(`${file}: still names ${left.join(', ')}`);
        }
        console.log(`  compared ${compared} of ${files.length} file(s), ${renames} rename(s)`);
        if (!compared) {
            console.error(`✗ compared 0 of ${files.length} file(s): no file has a version at HEAD, so this verified nothing.`);
            return 1;
        }
        const owned = new Set(files);
        for (const file of git(root, ['diff', '--name-only', 'HEAD']).split('\n').filter(Boolean)) {
            if (!owned.has(file)) problems.push(`${file}: differs from HEAD, and the rename does not own it`);
        }
        if (problems.length) {
            for (const problem of problems.slice(0, 20)) console.error(`  ✗ ${problem}`);
            console.error(`✗ ${problems.length} problem(s): the tree is not HEAD plus the rename.`);
            return 1;
        }
        console.log('✓ The tree is HEAD plus the rename and nothing else: every rename is an entry of the map, reversing them by position gives HEAD back, and no name of the map is left.');
        return 0;
    }

    let changed = 0;
    let renames = 0;
    const unresolved = [];
    for (const file of files) {
        const before = readFileSync(join(root, file), 'utf8');
        const result = rewriteFile(file, before, map);
        renames += result.edits.length;
        unresolved.push(...result.unresolved.map((u) => `${file}:${u.line}  ${u.snippet}  ${u.reason}`));
        if (result.text !== before) {
            changed += 1;
            if (!dry) writeFileSync(join(root, file), result.text);
        }
    }
    console.log(`  files read     : ${files.length}`);
    console.log(`  files ${dry ? 'to change' : 'changed  '}: ${changed}`);
    console.log(`  renames        : ${renames}`);
    console.log(`  not rewritten  : ${unresolved.length}`);
    for (const line of unresolved) console.log(`    ${line}`);
    if (dry) console.log('  (--dry: nothing written)');
    return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
