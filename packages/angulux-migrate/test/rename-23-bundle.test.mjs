import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUNDLES, ROOT, bundleText } from '../../../tools/rename-23/map.mjs';

// `--target 23` renames through the same map and core as the repo's rename and the ng update migration.
// The package ships copies, because `npx angulux-migrate` runs where there is no checkout; this fails
// when a copy is not what `node tools/rename-23/map.mjs --bundle` writes.
for (const bundle of BUNDLES) {
    test(`${bundle.to} is the copy of ${bundle.from}`, () => {
        assert.equal(readFileSync(join(ROOT, bundle.to), 'utf8'), bundleText(bundle), 'run: node tools/rename-23/map.mjs --bundle');
    });
}

test('the package ships both copies', () => {
    const { files } = JSON.parse(readFileSync(join(ROOT, 'packages/angulux-migrate/package.json'), 'utf8'));
    assert.ok(files.includes('src'), 'src/ is in the tarball');
    assert.deepEqual(BUNDLES.map((bundle) => bundle.to.replace('packages/angulux-migrate/', '')).sort(), ['src/rename-23-core.mjs', 'src/rename-23-map.json']);
});
