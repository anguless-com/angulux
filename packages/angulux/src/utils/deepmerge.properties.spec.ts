import * as fc from 'fast-check';
import { deepMerge } from '@anguless/angulux-utils';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
async function holds<T>(property: fc.Property<T>): Promise<void> {
    await expectAsync(fc.assert(property, { numRuns: 200 })).toBeResolved();
}

type Tree = Record<string, unknown>;

const isPlain = (value: unknown): value is Tree => value instanceof Object && value.constructor === Object;

/** Every path to a value that is not a plain object, with that value. Arrays, dates and functions are values. */
function leaves(tree: Tree, prefix: string[] = []): [string[], unknown][] {
    return Object.keys(tree).flatMap((key) => (isPlain(tree[key]) && Object.keys(tree[key] as Tree).length > 0 ? leaves(tree[key] as Tree, [...prefix, key]) : [[[...prefix, key], tree[key]] as [string[], unknown]]));
}

const at = (tree: unknown, path: string[]): unknown => path.reduce<unknown>((node, key) => (isPlain(node) ? node[key] : undefined), tree);

/**
 * Properties of `deepMerge`, which is all of `definePreset`, `updatePreset` and `usePreset`:
 * `definePreset(Lux, { semantic: { primary: ... } })` is `deepMerge(Lux, overrides)`. A preset is a
 * tree of plain objects with strings, numbers and the odd array at the leaves, and an override
 * wins wherever it says something.
 */
describe('deepMerge properties', () => {
    const key = fc.constantFrom('primary', 'surface', 'colorScheme', 'light', 'dark', 'root', 'padding', 'borderRadius', '50', '100');
    const leaf = fc.oneof(fc.string({ maxLength: 6 }), fc.integer(), fc.boolean(), fc.constant(null), fc.array(fc.integer(), { maxLength: 2 }));
    const preset = fc.letrec<{ tree: Tree; value: unknown }>((tie) => ({
        tree: fc.dictionary(key, tie('value'), { maxKeys: 4, depthIdentifier: 'preset', noNullPrototype: true }),
        value: fc.oneof({ depthSize: 'small', depthIdentifier: 'preset' }, leaf, tie('tree'))
    })).tree;

    it('takes every value the override sets', async () => {
        // An empty object in the override says nothing, so it is not one of the values it sets.
        const sets = (override: Tree) => leaves(override).filter(([, value]) => !(isPlain(value) && Object.keys(value).length === 0));
        await holds(fc.property(preset, preset, (base, override) => sets(override).every(([path, value]) => Object.is(at(deepMerge(base, override), path), value))));
    });

    it('keeps every value of the base the override says nothing about', async () => {
        await holds(
            fc.property(preset, preset, (base, override) => {
                const merged = deepMerge(base, override);
                // The override speaks about a path when it holds a value on the way there, or anything at the path itself.
                const covered = (path: string[]) =>
                    path.some((_, i) => {
                        const value = at(override, path.slice(0, i + 1));
                        return value !== undefined && (!isPlain(value) || i === path.length - 1);
                    });
                return leaves(base).every(([path, value]) => covered(path) || Object.is(at(merged, path), value));
            })
        );
    });

    it('changes neither the base nor the override', async () => {
        await holds(
            fc.property(preset, preset, (base, override) => {
                const [b, o] = [structuredClone(base), structuredClone(override)];
                deepMerge(base, override);
                expect(base).toEqual(b);
                expect(override).toEqual(o);
                return true;
            })
        );
    });

    // Not associative, and not meant to be: when b sets a leaf where a and c hold objects,
    // merging b then c drops a's object, merging c into b first keeps it. Presets are merged
    // left to right, `definePreset(base, a, b)`, so that is the order this checks.
    it('merges several presets one after another, left to right', async () => {
        await holds(
            fc.property(preset, preset, preset, (a, b, c) => {
                expect(deepMerge(a, b, c)).toEqual(deepMerge(deepMerge(a, b), c));
                return true;
            })
        );
    });

    it('gives back the base when merged with itself or with nothing', async () => {
        await holds(
            fc.property(preset, (base) => {
                expect(deepMerge(base, base)).toEqual(base);
                expect(deepMerge(base, {})).toEqual(base);
                return true;
            })
        );
    });
});
