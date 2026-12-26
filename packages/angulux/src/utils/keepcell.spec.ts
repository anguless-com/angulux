import { ɵkeepCell } from './objectutils';

/** What Escape in a cell editor of Table and TreeTable puts back, and what it leaves alone. */
describe('ɵkeepCell', () => {
    it('puts back the field of the row a cell is bound to', () => {
        const row = { name: 'Lamp', price: 10 };
        const kept = ɵkeepCell(row, 'name', [row]);
        expect(kept.edited()).toEqual([]);

        row.name = 'Typed';
        kept.follow(row);
        expect(kept.edited()).toEqual([row]);
        kept.restore();
        expect(row).toEqual({ name: 'Lamp', price: 10 });
        expect(kept.edited()).toEqual([]);
    });

    it('puts back a field inside an object of the row', () => {
        const row = { maker: { country: 'Japan' } };
        const kept = ɵkeepCell(row, 'maker.country', [row]);
        row.maker.country = 'Peru';
        kept.restore();
        expect(row).toEqual({ maker: { country: 'Japan' } });
    });

    it('finds the row of a cell bound to its value, among rows that hold the same one', () => {
        const rows = [{ price: 10 }, { price: 10 }, { price: 25 }];
        const kept = ɵkeepCell(rows[1].price, 'price', rows);
        rows[1].price = 25;
        kept.follow(25);
        kept.restore();
        expect(rows).toEqual([{ price: 10 }, { price: 10 }, { price: 25 }]);
    });

    it('puts back a value written since the cell was last checked, as focus leaves the editor or by the last key', () => {
        for (const byValue of [true, false]) {
            const rows = [{ price: 10 }, { price: 10 }];
            const kept = ɵkeepCell(byValue ? rows[0].price : rows[0], 'price', rows);
            rows[0].price = 2;
            kept.follow(byValue ? 2 : rows[0]);
            rows[0].price = 25;
            kept.restore();
            expect(rows)
                .withContext(byValue ? 'bound to the value' : 'bound to the row')
                .toEqual([{ price: 10 }, { price: 10 }]);
        }
    });

    it('leaves another row that the page changed in the meantime', () => {
        const rows = [{ price: 10 }, { price: 10 }];
        const kept = ɵkeepCell(rows[0].price, 'price', rows);
        rows[1].price = 12;
        kept.follow(10);
        kept.restore();
        expect(rows).withContext('nothing typed').toEqual([{ price: 10 }, { price: 12 }]);

        rows[0].price = 25;
        kept.follow(25);
        kept.restore();
        expect(rows).withContext('typed').toEqual([{ price: 10 }, { price: 12 }]);
    });

    it('does not write to a row that took the place of the one that was opened', () => {
        for (const byValue of [true, false]) {
            const opened = { id: 1, price: 10 };
            const kept = ɵkeepCell(byValue ? opened.price : opened, 'price', [opened]);
            const other = { id: 2, price: 30 };
            kept.follow(byValue ? other.price : other);
            other.price = 31;
            kept.restore();
            expect([opened, other])
                .withContext(byValue ? 'bound to the value' : 'bound to the row')
                .toEqual([
                    { id: 1, price: 10 },
                    { id: 2, price: 31 }
                ]);
        }
    });

    it('leaves a field it cannot write, without an error', () => {
        const computed = {
            first: 'Ada',
            get full() {
                return this.first;
            }
        };
        const kept = ɵkeepCell(computed, 'full', [computed]);
        computed.first = 'Grace';
        expect(() => kept.restore()).not.toThrow();
        expect(computed.full).toBe('Grace');

        const row: { maker: { country: string } | null } = { maker: { country: 'Japan' } };
        const nested = ɵkeepCell(row, 'maker.country', [row]);
        row.maker = null;
        expect(() => nested.restore()).not.toThrow();
        expect(row.maker).toBeNull();
    });

    it('takes a row that is an array, a list with empty places, a cell with no field and a value no row holds', () => {
        const row = ['Lamp', 10];
        const kept = ɵkeepCell(row, 1, [row]);
        row[1] = 25;
        kept.restore();
        expect(row).toEqual(['Lamp', 10]);

        expect(() => ɵkeepCell(10, 'price', [undefined, null, { price: 10 }]).restore()).not.toThrow();
        expect(ɵkeepCell({ price: 1 }, undefined, []).edited()).toEqual([]);
        expect(ɵkeepCell('Lamp', 'name', []).edited()).toEqual([]);
        expect(ɵkeepCell(null, 'name', []).edited()).toEqual([]);
    });
});
