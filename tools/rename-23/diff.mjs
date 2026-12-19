#!/usr/bin/env node
/**
 * Counts and compares DOM snapshots of the showcase demos (written by
 * `e2e/rename-23-snapshot.probe.ts`, read by `snapshot-lib.mjs`).
 *
 * Usage:
 *   node tools/rename-23/diff.mjs count <dir> [--out counts.json]
 *       PrimeNG DOM names in the snapshot, with the most frequent ones. Exit 0.
 *   node tools/rename-23/diff.mjs diff <dirA> <dirB> [--map rename-map.json] [--max 20]
 *       Every difference, page by page (at most --max lines per page). Exit 1 when there is any.
 *       With --map, the names of <dirA> are renamed first: a renamed build must then match.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { countBrandNames, diffSnapshots, readSnapshot } from './snapshot-lib.mjs';

const [command, ...rest] = process.argv.slice(2);
const option = (name, fallback) => {
    const at = rest.indexOf(name);
    if (at === -1) return fallback;
    const [value] = rest.splice(at, 2).slice(1);
    if (value === undefined) throw new Error(`${name} needs a value`);
    return value;
};

if (command === 'count') {
    const out = option('--out');
    const [dir] = rest;
    if (!dir) throw new Error('usage: diff.mjs count <dir> [--out counts.json]');
    const counts = countBrandNames(readSnapshot(dir));
    const summary = { ...counts, top: Object.fromEntries(Object.entries(counts.top).map(([kind, list]) => [kind, list.slice(0, 15)])) };
    if (out) writeFileSync(out, JSON.stringify({ ...counts, source: dir }, null, 2) + '\n');
    console.log(JSON.stringify(summary, null, 2));
} else if (command === 'diff') {
    const mapFile = option('--map');
    const max = Number(option('--max', '20'));
    const [dirA, dirB] = rest;
    if (!dirA || !dirB) throw new Error('usage: diff.mjs diff <dirA> <dirB> [--map rename-map.json] [--max 20]');
    const map = mapFile ? JSON.parse(readFileSync(mapFile, 'utf8')) : undefined;
    const differences = diffSnapshots(readSnapshot(dirA), readSnapshot(dirB), map);

    const byPage = Map.groupBy(differences, (d) => d.page);
    for (const [page, list] of byPage) {
        console.log(`${page}: ${list.length} difference(s)`);
        for (const d of list.slice(0, max)) {
            const where = d.part ?? (d.element !== undefined ? `demo ${d.demo} element ${d.element}` : d.demo !== undefined ? `demo ${d.demo}` : 'page');
            console.log(`  ${where}\n    a: ${d.a ?? '(missing)'}\n    b: ${d.b ?? '(missing)'}`);
        }
    }
    console.log(`${differences.length} difference(s) across ${byPage.size} page(s)${map ? ', names of a renamed through the map' : ''}`);
    process.exitCode = differences.length ? 1 : 0;
} else {
    console.error('usage: diff.mjs count <dir> [--out file] | diff.mjs diff <dirA> <dirB> [--map file] [--max N]');
    process.exitCode = 2;
}
