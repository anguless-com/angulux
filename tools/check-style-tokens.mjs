#!/usr/bin/env node
/**
 * check-style-tokens — a style rule may not depend on a token that only one preset defines.
 *
 * WHY THIS EXISTS: `dt('form.field.font.size')` in a style string becomes
 * `var(--p-form-field-font-size)`, with nothing behind it. Lux had just gained that token and
 * nine rules in @anguless/angulux-styles read it (#479). That package reaches every application
 * with the library, whatever preset it runs, and under a stock preset, an earlier Lux or a preset
 * of its own the variable is unset. A field then takes the text size of its parent: 13px in an
 * application whose body text is 13px, on an update that changed nothing it chose. No build or
 * spec sees it, because here everything is rendered in the Lux of the same commit.
 *
 * What it does:
 *
 *   1. Reads every `dt('…')` in the styles package and in the library's own style files, from
 *      the syntax tree (tools/lib/style-tokens.mjs).
 *   2. Requires each token to be one the stock presets define (tools/stock-preset-tokens.json),
 *      or to carry a fallback: `dt('form.field.font.size', '1rem')`.
 *   3. Holds the reads that were like this in the fork's first import to
 *      `tools/style-tokens-baseline.json`. Some are set at run time, some are upstream typos. It
 *      only shrinks: one that is gone fails until `--prune` takes it off the list.
 *
 * WHAT TO WRITE: the value the rule had before the token existed, as the second argument.
 *
 * tools/stock-preset-tokens.json is a record of names, not a dependency. It was read from the last
 * MIT release of the stock presets, which will not change, so nothing has to regenerate it.
 *
 * Exit codes: 0 = examined and clean · 1 = an unsafe read, or a stale baseline · 2 = could not
 * examine (no style files, no reads, or an unreadable list).
 *
 * Usage: node tools/check-style-tokens.mjs
 *        node tools/check-style-tokens.mjs --prune    shrink the baseline to what is left
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compare, findReads, prune, unsafeReads } from './lib/style-tokens.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = ['packages/angulux-styles/src', 'packages/angulux/src'];
const baselinePath = join(root, 'tools/style-tokens-baseline.json');
const count = (o) => Object.values(o).flat().length;

/** { group: [name] } as stored → the set of full names. */
export const readStock = () => {
    const { tokens } = JSON.parse(readFileSync(join(root, 'tools/stock-preset-tokens.json'), 'utf8'));
    return new Set(Object.entries(tokens).flatMap(([group, rest]) => rest.map((r) => (r ? `${group}-${r}` : group))));
};

export function main(argv = process.argv.slice(2)) {
    let stock, stored;
    try {
        stock = readStock();
        stored = JSON.parse(readFileSync(baselinePath, 'utf8'));
        if (!stock.size || !stored.files) throw new Error('a list is empty');
    } catch (e) {
        console.error(`✗ check-style-tokens: could not read the token lists in tools/ (${e.message}).`);
        return 2;
    }

    const reads = {};
    for (const dir of SOURCES) {
        const files = execFileSync('git', ['ls-files', '-z', '--', dir], { cwd: root, encoding: 'utf8' })
            .split('\0')
            .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'));
        for (const file of files) {
            const source = readFileSync(join(root, file), 'utf8');
            if (!source.includes('dt(')) continue;
            const found = findReads(source, file);
            if (found.length) reads[file] = found;
        }
        if (!Object.keys(reads).some((f) => f.startsWith(dir + '/'))) {
            console.error(`✗ check-style-tokens: no dt() was found under ${dir}. Nothing was examined there, which is not the same as clean.`);
            return 2;
        }
    }

    const unsafe = Object.fromEntries(Object.entries(reads).map(([file, r]) => [file, unsafeReads(r, stock)]));
    const found = Object.fromEntries(
        Object.entries(unsafe)
            .filter(([, r]) => r.length)
            .map(([file, r]) => [file, [...new Set(r.map((x) => x.token ?? '(not a plain string)'))]])
    );

    let baseline = stored.files;
    if (argv.includes('--prune')) {
        const next = prune(baseline, found);
        writeFileSync(baselinePath, JSON.stringify({ $comment: stored.$comment, files: next }, null, 4) + '\n');
        console.log(`✓ check-style-tokens --prune: baseline ${count(baseline)} → ${count(next)}. It can only shrink; nothing was added.`);
        baseline = next;
    }

    const { added, gone } = compare(baseline, found);
    if (added.length) {
        console.error(`✗ check-style-tokens: ${added.length} token(s) are read with no value behind them where the preset is not Lux:\n`);
        for (const { file, token } of added) {
            for (const r of unsafe[file].filter((x) => (x.token ?? '(not a plain string)') === token)) console.error(`  ${file}:${r.line}  ${token}`);
        }
        console.error("\n  The stock presets do not define it, so the declaration has no value in an application that runs one.");
        console.error("  Give the value the rule had before the token existed: dt('form.field.font.size', '1rem'). If the name");
        console.error('  is a typo, correct it. The argument has to be a plain string. The baseline does not grow.');
        return 1;
    }
    if (gone.length) {
        console.error(`✗ check-style-tokens: the baseline is stale — ${gone.length} read(s) on it are gone:\n`);
        for (const { file, token } of gone) console.error(`  ${file}  ${token}`);
        console.error('\n  That is progress. Take them off: `node tools/check-style-tokens.mjs --prune`, and commit the result.');
        return 1;
    }

    console.log(`✓ check-style-tokens: ${count(reads)} token reads in ${Object.keys(reads).length} files, each one defined by the stock presets or with a fallback; ${count(baseline)} frozen.`);
    return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
