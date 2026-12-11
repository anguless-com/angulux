import { uuid } from '@anguless/angulux-utils';
import { UniqueComponentId } from './uniquecomponentid';

/*
 * Two counters handed out `pn_id_` ids: UniqueComponentId had its own, and `uuid('pn_id_')`, which most components use,
 * had another. Each counted from where it was, so the same number came out of both: a Table caption (uuid) and the
 * Table's column filter menu (UniqueComponentId) were both `pn_id_7` on one page.
 */
describe('UniqueComponentId', () => {
    const number = (id: string) => Number(id.slice('pn_id_'.length));

    it('never gives an id that uuid("pn_id_") gives, wherever the two counters stood', () => {
        const fromUuid = new Set<string>();
        const fromHere = new Set<string>();
        let u = number(uuid('pn_id_'));
        let c = number(UniqueComponentId());
        // Walk both past where the other one stood: two separate counters then cover the same numbers.
        const end = Math.max(u, c) + 20;

        while (u < end) {
            const id = uuid('pn_id_');
            fromUuid.add(id);
            u = number(id);
        }
        while (c < end) {
            const id = UniqueComponentId();
            fromHere.add(id);
            c = number(id);
        }

        expect([...fromHere].filter((id) => fromUuid.has(id))).toEqual([]);
    });

    it('keeps its prefix, and gives a new id every call (control)', () => {
        const a = UniqueComponentId();
        const b = UniqueComponentId('x_');
        expect(a).toMatch(/^pn_id_\d+$/);
        expect(b).toMatch(/^x_\d+$/);
        expect(UniqueComponentId()).not.toBe(a);
    });
});
