/**
 * The `ng update` migration of angulux 23, as the package carries it.
 *
 * `ng update @anguless/angulux` reads the `ng-update` field of the version it moves to: the
 * collection under `migrations`, and the packages under `packageGroup`, which it moves in the
 * same step. The migration itself lives in tools/rename-23 (the ng-update factory, the core it
 * shares with apply.mjs and angulux-migrate, and the map); postbuild copies it into the package
 * at the paths below, which keep the factory's `../rewrite-core.mjs` and `../rename-map.json`
 * pointing where they point in the tree.
 *
 * `packageGroup` is an object of ranges, never an array. The CLI moves every member of an array
 * to the version of the package being updated, and @anguless/angulux-themes versions on its own
 * line (2.x for angulux 23), so an array would ask for a themes version that does not exist. The
 * source manifest names the ranges with `workspace:`, resolved here like a dependency.
 *
 * No process, no exit.
 */

/** [where it is in the repository, where it goes in the package]. */
export const NG_UPDATE_FILES = [
    ['tools/rename-23/ng-update/migration-collection.json', 'schematics/ng-update/migration-collection.json'],
    ['tools/rename-23/ng-update/index.cjs', 'schematics/ng-update/index.cjs'],
    ['tools/rename-23/rewrite-core.mjs', 'schematics/rewrite-core.mjs'],
    ['tools/rename-23/rename-map.json', 'schematics/rename-map.json']
];

/**
 * The `packageGroup` with every `workspace:` range resolved by `resolveSpec(name, spec)`, which
 * returns null when it cannot. Returns `{ group, unresolved }`; an array is refused outright.
 */
export function resolvePackageGroup(packageGroup, resolveSpec) {
    if (Array.isArray(packageGroup)) {
        return { group: packageGroup, unresolved: ['packageGroup is an array: the CLI would move every member to this package\'s version; name each member with its range'] };
    }
    const group = {};
    const unresolved = [];
    for (const [name, spec] of Object.entries(packageGroup ?? {})) {
        if (typeof spec === 'string' && spec.startsWith('workspace:')) {
            const real = resolveSpec(name, spec);
            if (real) group[name] = real;
            else unresolved.push(`packageGroup.${name} → ${spec}`);
        } else {
            group[name] = spec;
        }
    }
    return { group, unresolved };
}
