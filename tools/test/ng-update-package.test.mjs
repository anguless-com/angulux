import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { NG_UPDATE_FILES, resolvePackageGroup } from '../build/ng-update-files.mjs';
import { ngUpdateProblems } from '../publishable-lib.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = (p) => JSON.parse(readFileSync(join(repoRoot, p), 'utf8'));

/**
 * The `ng update` migration of angulux 23, as the package carries it (plan T2.12): the manifest
 * names it, postbuild copies it, check-publishable reads it off the tarball.
 */

/** The tarball postbuild makes: the copied files at their package paths, read from the repository. */
function packed(pkg) {
    const files = new Map([['package/package.json', JSON.stringify(pkg)]]);
    for (const [from, to] of NG_UPDATE_FILES) files.set(`package/${to}`, readFileSync(join(repoRoot, from), 'utf8'));
    return { entries: [...files.keys()], read: (member) => files.get(member) };
}

const resolved = { ...manifest('packages/angulux/package.json'), 'ng-update': { migrations: './schematics/ng-update/migration-collection.json', packageGroup: { '@anguless/angulux': '23.0.0', '@anguless/angulux-themes': '^2.0.0' } } };

test('the library names its migration, with a group of ranges, in both manifests', () => {
    for (const path of ['packages/angulux/package.json', 'packages/angulux/src/package.json']) {
        const field = manifest(path)['ng-update'];
        assert.equal(field.migrations, './schematics/ng-update/migration-collection.json', path);
        assert.deepEqual(field.packageGroup, { '@anguless/angulux': 'workspace:*', '@anguless/angulux-themes': 'workspace:^' }, path);
    }
});

test('every file postbuild copies exists, and the copy is the whole migration', () => {
    for (const [from] of NG_UPDATE_FILES) assert.ok(existsSync(join(repoRoot, from)), from);
    const { entries, read } = packed(resolved);
    assert.deepEqual(ngUpdateProblems(resolved, entries, read, { required: true }), []);
});

test('the group resolves like a dependency, and an array is refused', () => {
    const versions = { '@anguless/angulux': '23.0.0', '@anguless/angulux-themes': '2.0.0' };
    const resolveSpec = (name, spec) => (versions[name] ? (spec === 'workspace:^' ? `^${versions[name]}` : versions[name]) : null);
    assert.deepEqual(resolvePackageGroup({ '@anguless/angulux': 'workspace:*', '@anguless/angulux-themes': 'workspace:^' }, resolveSpec), { group: { '@anguless/angulux': '23.0.0', '@anguless/angulux-themes': '^2.0.0' }, unresolved: [] });
    assert.deepEqual(resolvePackageGroup({ '@anguless/angulux-nothing': 'workspace:^', other: '^1.0.0' }, resolveSpec), { group: { other: '^1.0.0' }, unresolved: ['packageGroup.@anguless/angulux-nothing → workspace:^'] });
    assert.equal(resolvePackageGroup(['@anguless/angulux', '@anguless/angulux-themes'], resolveSpec).unresolved.length, 1);
});

test('the tarball rule finds a missing collection, factory or loaded file, and a group an install cannot resolve', () => {
    const { entries, read } = packed(resolved);
    const without = (path) => entries.filter((e) => e !== `package/${path}`);
    assert.match(ngUpdateProblems(resolved, without('schematics/ng-update/migration-collection.json'), read)[0], /migration-collection\.json, which is NOT in the tarball/);
    assert.match(ngUpdateProblems(resolved, without('schematics/ng-update/index.cjs'), read)[0], /factory schematics\/ng-update\/index\.cjs is NOT in the tarball/);
    assert.match(ngUpdateProblems(resolved, without('schematics/rewrite-core.mjs'), read)[0], /loads \.\.\/rewrite-core\.mjs, and schematics\/rewrite-core\.mjs is NOT in the tarball/);
    assert.match(ngUpdateProblems(resolved, without('schematics/rename-map.json'), read)[0], /schematics\/rename-map\.json is NOT in the tarball/);
    const group = (packageGroup) => ({ ...resolved, 'ng-update': { ...resolved['ng-update'], packageGroup } });
    assert.match(ngUpdateProblems(group({ '@anguless/angulux-themes': 'workspace:^' }), entries, read)[0], /not a range an install can resolve/);
    assert.match(ngUpdateProblems(group(['@anguless/angulux', '@anguless/angulux-themes']), entries, read)[0], /is an array/);
});

test('a package that must carry a migration and names none is caught; one that need not is clean', () => {
    const bare = { ...resolved };
    delete bare['ng-update'];
    assert.deepEqual(ngUpdateProblems(bare, [], () => '', { required: false }), []);
    assert.match(ngUpdateProblems(bare, [], () => '', { required: true })[0], /no ng-update field/);
});
