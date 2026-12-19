import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { brandProblems } from '../publishable-lib.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = (p) => JSON.parse(readFileSync(join(repoRoot, p), 'utf8'));

/**
 * The brand rule of check-publishable: a package the library ships under the angulux name
 * carries no PrimeNG keyword and does not name PrimeTek as its author (spec
 * primeng-trace-removal, AC-2). The copyright stays in LICENSE, which MIT requires; the
 * manifest is where npm search and the package page read the name from.
 */

const clean = { name: '@anguless/angulux-utils', author: 'Anguless', keywords: ['utilities', 'helpers'] };

test('a clean manifest has no brand problem', () => {
    assert.deepEqual(brandProblems(clean), []);
});

test('a keyword that names PrimeNG is caught, whatever its case', () => {
    assert.deepEqual(brandProblems({ ...clean, keywords: ['angular', 'primeng-fork'] }), ['keyword "primeng-fork" names PrimeNG: npm search lists the package under it']);
    assert.equal(brandProblems({ ...clean, keywords: ['PrimeVue', 'primeuix'] }).length, 2);
});

test('PrimeTek as author is caught, as a string or as an object', () => {
    assert.deepEqual(brandProblems({ ...clean, author: 'PrimeTek Informatics' }), ['author is "PrimeTek Informatics": the copyright stays in LICENSE, the package is published by Anguless']);
    assert.equal(brandProblems({ ...clean, author: { name: 'PrimeTek Informatics', url: 'https://example.com' } }).length, 1);
    assert.equal(brandProblems({ ...clean, author: 'primetek <x@example.com>' }).length, 1);
});

test('a tool whose audience searches for PrimeNG may keep the keyword, never the author', () => {
    const guard = { name: 'angulux-license-guard', keywords: ['license', 'primeng', 'primevue'] };
    assert.deepEqual(brandProblems(guard, { keywordsMayNamePrime: true }), []);
    assert.equal(brandProblems({ ...guard, author: 'PrimeTek Informatics' }, { keywordsMayNamePrime: true }).length, 1);
});

test('the library and its five support packages pass the rule from source', () => {
    // Source manifests, so this fails in the fast suite; check-publishable reads the same
    // rule off the packed tarballs after the build.
    const sources = ['packages/angulux/package.json', 'packages/angulux/src/package.json', 'packages/angulux-styled/package.json', 'packages/angulux-styles/package.json', 'packages/angulux-motion/package.json', 'packages/angulux-utils/package.json', 'packages/angulux-themes/package.json'];
    const found = sources.flatMap((p) => brandProblems(manifest(p)).map((problem) => `${p}: ${problem}`));
    assert.deepEqual(found, []);
});
