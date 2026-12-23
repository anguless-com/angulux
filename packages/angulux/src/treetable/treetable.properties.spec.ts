import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as fc from 'fast-check';
import { TreeNode } from '@anguless/angulux/api';
import { FilterService } from '@anguless/angulux/api';
import { TreeTable, TreeTableModule } from './treetable';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
async function holds<T>(property: fc.Property<T>): Promise<void> {
    await expectAsync(fc.assert(property, { numRuns: 200 })).toBeResolved();
}

const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);

interface Shape {
    id: number;
    children: Shape[];
}

/** A tree reduced to what filtering decides: which nodes are there, under which parent, in which order. */
const shape = (nodes: TreeNode[] | null | undefined): Shape[] => (nodes ?? []).map((n) => ({ id: n.data.id, children: shape(n.children) }));

/** Gives every node of a generated tree a unique `data.id`, in document order. */
function number(nodes: TreeNode[], next = { id: 0 }): TreeNode[] {
    for (const node of nodes) {
        node.data = { ...node.data, id: next.id++ };
        if (node.children) number(node.children, next);
    }
    return nodes;
}

/**
 * Properties of TreeTable's own logic: filtering a tree and multiple sort.
 *
 * `treetable.spec.ts` pins single cases. These state, for EVERY tree, what filtering means in
 * each mode and what a consistent sort needs. The matchers themselves are FilterService's and
 * have their own properties; here they are the oracle's building block, so a failure is in how
 * TreeTable walks the tree.
 */
describe('TreeTable properties', () => {
    let treetable: TreeTable;
    let service: FilterService;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [TreeTableModule], providers: [provideZonelessChangeDetection()] });
        treetable = TestBed.createComponent(TreeTable).componentInstance;
        service = TestBed.inject(FilterService);
    });

    describe('filtering', () => {
        const name = fc.string({ unit: fc.constantFrom('a', 'b', 'c'), maxLength: 3 });
        const tree = fc.letrec<{ node: TreeNode; nodes: TreeNode[] }>((tie) => ({
            node: fc.record({ data: fc.record({ name, size: name }), children: fc.option(tie('nodes'), { nil: undefined, depthSize: 'small' }) }, { requiredKeys: ['data'] }) as fc.Arbitrary<TreeNode>,
            nodes: fc.array(tie('node'), { maxLength: 3, depthIdentifier: 'tree' })
        })).nodes.map((nodes) => number(nodes));
        const filter = fc.record({ value: fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 1, maxLength: 2 }), matchMode: fc.constantFrom('contains', 'startsWith', 'endsWith', 'equals') });

        /** Runs the table's own filter over `nodes` and returns what it shows. */
        function filtered(nodes: TreeNode[], mode: 'lenient' | 'strict', filters: Record<string, { value: string; matchMode: string }>, globalFilterFields?: string[]): TreeNode[] {
            treetable.value = nodes;
            treetable.filterMode = mode;
            treetable.globalFilterFields = globalFilterFields;
            treetable.filters = filters;
            treetable._filter();
            return treetable.filteredNodes ?? nodes;
        }

        /**
         * What each mode means, written as a reference. Lenient: a node that matches is shown with
         * everything under it, and a node that does not is shown only for a match below it. Strict:
         * a node is shown when it or something below it matches, and under it only what is shown
         * on those same terms.
         */
        function oracle(nodes: TreeNode[], mode: 'lenient' | 'strict', matches: (node: TreeNode) => boolean): Shape[] {
            const out: Shape[] = [];
            for (const node of nodes) {
                if (mode === 'lenient' && matches(node)) {
                    out.push({ id: node.data.id, children: shape(node.children) });
                    continue;
                }
                const children = oracle(node.children ?? [], mode, matches);
                if (children.length > 0 || (mode === 'strict' && matches(node))) out.push({ id: node.data.id, children });
            }
            return out;
        }

        for (const mode of ['lenient', 'strict'] as const) {
            it(`shows exactly the nodes a ${mode} column filter selects, in their order`, async () => {
                await holds(
                    fc.property(tree, filter, (nodes, f) => {
                        const matches = (node: TreeNode) => service.filters[f.matchMode](node.data.name, f.value);
                        expect(shape(filtered(nodes, mode, { name: f }))).toEqual(oracle(nodes, mode, matches));
                        return true;
                    })
                );
            });

            it(`shows exactly the nodes a ${mode} global filter selects, matching any of its fields`, async () => {
                await holds(
                    fc.property(tree, filter, (nodes, f) => {
                        const matches = (node: TreeNode) => ['name', 'size'].some((field) => service.filters[f.matchMode](node.data[field], f.value));
                        expect(shape(filtered(nodes, mode, { global: f }, ['name', 'size']))).toEqual(oracle(nodes, mode, matches));
                        return true;
                    })
                );
            });

            it(`leaves the application's tree as it was after a ${mode} filter`, async () => {
                await holds(
                    fc.property(tree, filter, (nodes, f) => {
                        const before = shape(nodes);
                        filtered(nodes, mode, { name: f });
                        expect(shape(nodes)).toEqual(before);
                        return true;
                    })
                );
            });
        }
    });

    describe('multiple sort', () => {
        /** The values one column holds: one type per column, plus empty cells. Dates are fresh objects, so equal days are different objects. */
        const empty = fc.constantFrom(null, undefined);
        const columns: { name: string; value: fc.Arbitrary<unknown> }[] = [
            { name: 'numbers', value: fc.oneof(fc.integer({ min: -3, max: 3 }), empty) },
            { name: 'strings', value: fc.oneof(fc.constantFrom('a', 'B', 'c', 'item 2', 'item 10', 'null', 'zeta', '\u00c5ngstr\u00f6m'), empty) },
            { name: 'dates', value: fc.oneof(fc.integer({ min: 0, max: 3 }).map((d) => new Date(2026, 0, 1 + d)), empty) },
            { name: 'booleans', value: fc.oneof(fc.boolean(), empty) }
        ];
        const order = fc.constantFrom(1, -1);
        const node = (value: unknown, second: unknown = 0, id = 0): TreeNode => ({ data: { id, value, second } });

        /** The table's comparator for multiple sort, over one column, or two when `then` is given. */
        function compare(a: TreeNode, b: TreeNode, o: number, then?: number): number {
            const meta = [{ field: 'value', order: o }, ...(then ? [{ field: 'second', order: then }] : [])];
            treetable.multiSortMeta = meta;
            return treetable.multisortField(a, b, meta, 0);
        }

        for (const column of columns) {
            describe(`over a column of ${column.name}`, () => {
                it('gives opposite answers when the two rows swap places', async () => {
                    await holds(fc.property(column.value, column.value, order, (x, y, o) => sign(compare(node(x), node(y), o)) === -sign(compare(node(y), node(x), o))));
                });

                it('is transitive', async () => {
                    await holds(
                        fc.property(column.value, column.value, column.value, order, (x, y, z, o) => {
                            const [a, b, c] = [node(x), node(y), node(z)];
                            return !(compare(a, b, o) <= 0 && compare(b, c, o) <= 0) || compare(a, c, o) <= 0;
                        })
                    );
                });

                it('orders rows the same way single sort does, for one column', async () => {
                    await holds(
                        fc.property(fc.array(column.value, { maxLength: 8 }), order, (values, o) => {
                            const single = values.map((v, i) => node(v, 0, i));
                            const multiple = values.map((v, i) => node(v, 0, i));
                            treetable.sortField = 'value';
                            treetable.sortOrder = o;
                            treetable.sortNodes(single);
                            treetable.multiSortMeta = [{ field: 'value', order: o }];
                            treetable.sortMultipleNodes(multiple);
                            return JSON.stringify(single.map((n) => n.data.id)) === JSON.stringify(multiple.map((n) => n.data.id));
                        })
                    );
                });

                it('breaks a tie on the first column with the second', async () => {
                    await holds(
                        fc.property(column.value, fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 }), (x, s1, s2) => {
                            const twin = x instanceof Date ? new Date(x.getTime()) : x;
                            return sign(compare(node(x, s1), node(twin, s2), 1, 1)) === sign(s1 - s2);
                        })
                    );
                });
            });
        }
    });
});
