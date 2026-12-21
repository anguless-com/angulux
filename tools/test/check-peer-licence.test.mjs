import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compareVersions, staysBelow, upperBound } from '../peer-licence-lib.mjs';
import { FIRST_COMMERCIAL, isPrimeTekPackage } from '../../packages/angulux-license-guard/src/boundary.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const at = (p) => join(repoRoot, p);

/**
 * The gate that asks the licence question about the CONSUMER's install.
 *
 * `check:license` proves the tree installed here is clean. A consumer never installs that
 * tree — they install the published package and their package manager resolves whatever the
 * RANGE in its manifest admits. Up to angulux 22 the manifest named `"@primeuix/themes": "^2.0.0"`
 * as an optional peer; widening it would have made angulux's own manifest the thing that pulls
 * commercially-licensed software onto a stranger's machine. From 23 it names no PrimeTek package,
 * and the gate keeps proving any range that comes back.
 */

test('a caret stops exactly where the boundary starts, which is why ^2.0.0 is safe', () => {
    assert.equal(upperBound('^2.0.0'), '3.0.0');
    assert.equal(staysBelow('^2.0.0', '3.0.0'), true, 'the bound is EXCLUSIVE — stopping at 3.0.0 means never reaching it');
    assert.equal(staysBelow('^3.0.0', '3.0.0'), false, 'and a caret ON the boundary admits it');
});

test('the leading-zero caret rule is load-bearing, not a footnote', () => {
    // @primeuix/utils has its boundary at 0.8.0. Treating ^0.7.x like ^7.x would make a
    // range that stops at 0.8.0 look like one that stops at 1.0.0 — safe read as unsafe, or
    // worse the other way round on a neighbouring version.
    assert.equal(upperBound('^0.7.4'), '0.8.0');
    assert.equal(staysBelow('^0.7.4', FIRST_COMMERCIAL['@primeuix/utils']), true);
    assert.equal(staysBelow('^0.8.0', FIRST_COMMERCIAL['@primeuix/utils']), false);
    assert.equal(upperBound('^0.0.3'), '0.0.4');
});

test('tilde and exact versions are provable too', () => {
    assert.equal(upperBound('~2.0.0'), '2.1.0');
    assert.equal(upperBound('2.0.3'), '2.0.4');
    assert.equal(staysBelow('2.0.3', '3.0.0'), true);
});

test('a range shape it cannot reason about is null — never a guess', () => {
    // null is the caller's signal to FAIL. An approximation here would turn the only
    // question this gate asks into an opinion.
    for (const shape of ['^2.0.0 || ^3.0.0', '>=2.0.0', '>2 <4', '*', '2.x', 'latest', '', 'catalog:']) {
        assert.equal(upperBound(shape), null, `${shape} must not be approximated`);
        assert.equal(staysBelow(shape, '3.0.0'), null);
    }
});

test('version comparison is by release, and a prerelease sorts with its release', () => {
    assert.equal(compareVersions('2.0.3', '3.0.0'), -1);
    assert.equal(compareVersions('3.0.0', '3.0.0'), 0);
    assert.equal(compareVersions('22.1.0', '3.0.0'), 1, 'string comparison would get this backwards');
    assert.equal(compareVersions('3.0.0-rc.1', '3.0.0'), 0);
});

test('the matcher it trusts is the one the licence guard already publishes', () => {
    // One definition of "is this PrimeTek's" for the installed tree and the declared range.
    assert.ok(isPrimeTekPackage('@primeuix/themes'));
    assert.ok(isPrimeTekPackage('primeicons'));
    assert.ok(!isPrimeTekPackage('prettier'), 'deliberately narrow — a consumer package named prime-* is not theirs');
});

test('the published manifests name no PrimeTek package, not even an optional peer', () => {
    // The claim the README makes to a reader deciding whether to adopt this library (spec AC-8).
    // It is asserted here so that changing a manifest cannot quietly make the sentence false.
    for (const path of ['packages/angulux/package.json', 'packages/angulux/src/package.json']) {
        const manifest = JSON.parse(readFileSync(at(path), 'utf8'));
        for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies', 'peerDependenciesMeta']) {
            assert.deepEqual(Object.keys(manifest[field] ?? {}).filter(isPrimeTekPackage), [], `${path} → ${field}`);
        }
    }
});

test('the gate runs green and names every range it proved', () => {
    const out = execFileSync(process.execPath, [at('tools/check-peer-licence.mjs')], { cwd: repoRoot, encoding: 'utf8' });

    assert.match(out, /✓ check-peer-licence: \d+ PrimeTek range\(s\), every one provably below its commercial boundary/);
    assert.match(out, /apps\/showcase\/package\.json → dependencies\.primeicons = "7\.0\.0" < 8\.0\.0/);
    assert.doesNotMatch(out, /@primeuix\/themes/, 'no manifest and no catalog entry names the preset package');
});
