import * as fc from 'fast-check';
import { ɵcompare, ɵequals, ɵreorderArray, ɵresolveFieldData, ɵsort } from './objectutils';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
async function holds<T>(property: fc.Property<T>): Promise<void> {
    await expectAsync(fc.assert(property, { numRuns: 200 })).toBeResolved();
}

const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);

/**
 * Properties of the helpers Table sorts, compares and reorders with.
 *
 * Table hands `ɵcompare`/`ɵsort` to `Array.prototype.sort` (multiple sort mode). ECMAScript leaves
 * the result of `sort` implementation-defined when the comparator is not consistent — it must
 * give opposite signs for swapped arguments and be transitive — so those two are the invariants
 * that decide whether a sorted column comes out in an order at all.
 */
describe('ObjectUtils properties', () => {
    /** The values one table column holds: one type per column, plus the empty cells. */
    const empty = fc.constantFrom(null, undefined, '');
    const columns: { name: string; value: fc.Arbitrary<unknown> }[] = [
        { name: 'numbers', value: fc.oneof(fc.double({ noNaN: true, noDefaultInfinity: true }), empty) },
        { name: 'strings', value: fc.oneof(fc.string({ maxLength: 8 }), empty) },
        { name: 'dates', value: fc.oneof(fc.date({ min: new Date(1950, 0, 1), max: new Date(2100, 0, 1), noInvalidDate: true }), empty) },
        { name: 'booleans', value: fc.oneof(fc.boolean(), empty) }
    ];

    /** The comparator Table's multiple sort mode builds out of the two helpers, for one column. */
    const multiSort = (a: unknown, b: unknown, order: number) => (ɵcompare(a, b, undefined) === 0 ? 0 : ɵsort(a, b, order, undefined, 1));

    for (const column of columns) {
        describe(`over a column of ${column.name}`, () => {
            const order = fc.constantFrom(1, -1);

            it('gives opposite answers when the two values swap places', async () => {
                await holds(fc.property(column.value, column.value, order, (a, b, o) => sign(multiSort(a, b, o)) === -sign(multiSort(b, a, o))));
            });

            it('is transitive, so the sorted order exists', async () => {
                await holds(
                    fc.property(column.value, column.value, column.value, order, (a, b, c, o) => {
                        const le = (x: unknown, y: unknown) => multiSort(x, y, o) <= 0;
                        return !(le(a, b) && le(b, c)) || le(a, c);
                    })
                );
            });

            it('puts empty cells last in both directions, and reverses the rest', async () => {
                await holds(
                    fc.property(fc.array(column.value, { maxLength: 12 }), (values) => {
                        const isEmpty = (v: unknown) => v === null || v === undefined || v === '';
                        const up = [...values].sort((a, b) => multiSort(a, b, 1));
                        const down = [...values].sort((a, b) => multiSort(a, b, -1));
                        const tail = (sorted: unknown[]) => sorted.slice(sorted.findIndex(isEmpty) === -1 ? sorted.length : sorted.findIndex(isEmpty));
                        const filled = (sorted: unknown[]) => sorted.filter((v) => !isEmpty(v));
                        const upFilled = filled(up);
                        const downFilled = filled(down).reverse();
                        return (
                            tail(up).every(isEmpty) &&
                            tail(down).every(isEmpty) &&
                            upFilled.length === downFilled.length &&
                            upFilled.every((v, i) => ɵcompare(v, downFilled[i], undefined) === 0)
                        );
                    })
                );
            });
        });
    }

    describe('ɵequals', () => {
        const json = fc.jsonValue({ maxDepth: 3 });

        it('is reflexive and symmetric, and a deep copy equals its original', async () => {
            await holds(fc.property(json, json, (a, b) => ɵequals(a, a) && ɵequals(a, structuredClone(a)) && ɵequals(a, b) === ɵequals(b, a)));
        });

        it('compares dates by instant', async () => {
            const date = fc.date({ noInvalidDate: true });
            await holds(fc.property(date, date, (a, b) => ɵequals(a, new Date(a.getTime())) && ɵequals(a, b) === (a.getTime() === b.getTime())));
        });
    });

    describe('ɵresolveFieldData', () => {
        it('reads a dotted path the way property access does', async () => {
            const key = fc.constantFrom('a', 'b', 'c', 'name', 'id');
            await holds(
                fc.property(fc.array(key, { minLength: 1, maxLength: 4 }), fc.jsonValue({ maxDepth: 1 }), (path, leaf) => {
                    const data = path.reduceRight<unknown>((inner, k) => ({ [k]: inner }), leaf);
                    return ɵequals(ɵresolveFieldData(data, path.join('.')), leaf);
                })
            );
        });
    });

    describe('ɵreorderArray', () => {
        it('moves the dragged item to the drop index and keeps every other item, in order', async () => {
            await holds(
                fc.property(
                    fc.array(fc.integer(), { minLength: 1, maxLength: 10 }).chain((items) => fc.tuple(fc.constant(items), fc.nat(items.length - 1), fc.nat(items.length - 1))),
                    ([items, from, to]) => {
                        const moved = [...items];
                        ɵreorderArray(moved, from, to);
                        const rest = items.filter((_, i) => i !== from);
                        return moved.length === items.length && moved[to] === items[from] && moved.filter((_, i) => i !== to).every((v, i) => v === rest[i]);
                    }
                )
            );
        });
    });
});
