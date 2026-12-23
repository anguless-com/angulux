import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import * as fc from 'fast-check';
import { FilterService } from './filterservice';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
async function holds<T>(property: fc.Property<T>): Promise<void> {
    await expectAsync(fc.assert(property, { numRuns: 200 })).toBeResolved();
}

/**
 * Properties of the column-filter matchers, checked against generated input.
 *
 * `filterservice.spec.ts` pins single cases. These state what must hold for EVERY input, the way
 * a user of the table relies on it without reading the code: "not contains" is the opposite of
 * "contains", a value starts with its own prefix, filtering never edits the rows, and so on.
 * fast-check generates the inputs and, on failure, shrinks them to the smallest counterexample.
 */
describe('FilterService properties', () => {
    let service: FilterService;
    let match: (rule: string, value: unknown, filter: unknown) => boolean;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), FilterService] });
        service = TestBed.inject(FilterService);
        match = (rule, value, filter) => service.filters[rule](value, filter, undefined);
    });

    /** Text a user types into a filter: never blank, since a blank filter is an inactive one. */
    const typed = fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== '');
    /** Text in a cell, including the empty string. */
    const cell = fc.string({ maxLength: 16 });
    /** A local calendar day in a plausible range, at a random time of that day. */
    const dateTime = fc.date({ min: new Date(1950, 0, 1), max: new Date(2100, 0, 1), noInvalidDate: true });
    /** What a date picker hands a column filter: a day at local midnight. */
    const day = dateTime.map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    const finite = fc.double({ noNaN: true, noDefaultInfinity: true });

    describe('the text matchers', () => {
        it('"not contains" is the opposite of "contains" for every present value', async () => {
            await holds(fc.property(cell, typed, (value, filter) => match('notContains', value, filter) === !match('contains', value, filter)));
        });

        it('"not equals" is the opposite of "equals" for every present value', async () => {
            await holds(fc.property(cell, typed, (value, filter) => match('notEquals', value, filter) === !match('equals', value, filter)));
        });

        it('a value that starts or ends with the filter also contains it', async () => {
            await holds(
                fc.property(cell, typed, (value, filter) => {
                    const contains = match('contains', value, filter);
                    return (!match('startsWith', value, filter) || contains) && (!match('endsWith', value, filter) || contains);
                })
            );
        });

        it('a value starts with its own beginning, ends with its own end and contains its own middle', async () => {
            await holds(
                fc.property(typed, cell, typed, cell, typed, (head, gap1, middle, gap2, tail) => {
                    const value = head + gap1 + middle + gap2 + tail;
                    return match('startsWith', value, head) && match('contains', value, middle) && match('endsWith', value, tail) && match('equals', value, value);
                })
            );
        });

        it('ignores letter case, as the filter row promises by lower-casing both sides', async () => {
            const letters = fc.string({ unit: fc.constantFrom(...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 '), minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== '');
            await holds(
                fc.property(letters, letters, (value, filter) =>
                    ['startsWith', 'contains', 'notContains', 'endsWith', 'equals', 'notEquals'].every((rule) => match(rule, value.toUpperCase(), filter.toLowerCase()) === match(rule, value.toLowerCase(), filter.toUpperCase()))
                )
            );
        });

        // Every Latin letter that decomposes into a base letter and accents: Latin-1 Supplement,
        // Latin Extended-A and -B, Latin Extended Additional (Vietnamese), and the same accents typed
        // as combining marks. Built from code points so the source stays plain ASCII.
        const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCharCode(from + i));
        const marks = range(0x300, 0x36f);
        const precomposed = [...range(0xc0, 0x24f), ...range(0x1e00, 0x1eff)].filter((c) => /^[A-Za-z][\u0300-\u036f]+$/.test(c.normalize('NFD')));
        const combined = fc.tuple(fc.constantFrom(...'aeiouycnsztdAEIOUYCNSZTD'), fc.constantFrom(...marks)).map(([base, mark]) => base + mark);
        const accented = fc.string({ unit: fc.oneof(fc.constantFrom(...precomposed), combined), minLength: 1, maxLength: 10 });

        it('ignores accents, as it strips them from both sides', async () => {
            const plain = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '');
            await holds(fc.property(accented, (value) => match('equals', value, plain(value)) && match('startsWith', value, plain(value)) && match('contains', plain(value), value)));
        });

        it('leaves punctuation and digits alone in text that has accents', async () => {
            const plainText = fc.string({ unit: fc.constantFrom(...' ,.;:-_/()0123456789abc'), minLength: 1, maxLength: 6 }).filter((s) => s.trim() !== '');
            await holds(fc.property(accented, plainText, accented, (head, middle, tail) => match('contains', head + middle + tail, middle)));
        });
    });

    describe('the number matchers', () => {
        it('"less than" is the opposite of "greater than or equal", and "greater than" of "less than or equal"', async () => {
            await holds(fc.property(finite, finite, (value, filter) => match('lt', value, filter) === !match('gte', value, filter) && match('gt', value, filter) === !match('lte', value, filter)));
        });

        it('"between" holds exactly when the value is at or above the low end and at or below the high end', async () => {
            await holds(
                fc.property(finite, finite, finite, (value, a, b) => {
                    const [low, high] = a <= b ? [a, b] : [b, a];
                    return match('between', value, [low, high]) === (match('gte', value, low) && match('lte', value, high));
                })
            );
        });

        it('"in" holds exactly when the list holds an equal value', async () => {
            await holds(fc.property(fc.integer({ min: 0, max: 9 }), fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 5 }), (value, list) => match('in', value, list) === list.includes(value)));
        });
    });

    describe('the date matchers', () => {
        it('put a date-time on exactly one side of a day: before it, on it, or after it', async () => {
            await holds(
                fc.property(dateTime, day, (value, filter) => {
                    const sides = ['dateBefore', 'dateIs', 'dateAfter'].filter((rule) => match(rule, new Date(value.getTime()), filter));
                    return sides.length === 1;
                })
            );
        });

        it('"date is not" is the opposite of "date is"', async () => {
            await holds(fc.property(dateTime, day, (value, filter) => match('dateIsNot', value, filter) === !match('dateIs', value, filter)));
        });
    });

    describe('every matcher', () => {
        const TEXT_RULES = ['startsWith', 'contains', 'notContains', 'endsWith'];
        const RULES = [...TEXT_RULES, 'equals', 'notEquals', 'in', 'between', 'lt', 'lte', 'gt', 'gte', 'is', 'isNot', 'before', 'after', 'dateIs', 'dateIsNot', 'dateBefore', 'dateAfter'];

        it('leaves the row value and the filter value as they were', async () => {
            // A matcher reads a cell of the application's data. Writing to it would change the
            // data behind the table, and it would still be changed after the filter is cleared.
            await holds(
                fc.property(fc.constantFrom(...RULES), dateTime, day, (rule, value, filter) => {
                    const before = [value.getTime(), filter.getTime()];
                    // Each matcher gets the filter value its column filter sends: text to the text
                    // matchers, a list to "in", a pair to "between", and the date itself otherwise.
                    const filterValue = TEXT_RULES.includes(rule) ? String(filter.getFullYear()) : rule === 'in' ? [filter] : rule === 'between' ? [filter, filter] : filter;
                    match(rule, value, filterValue);
                    return value.getTime() === before[0] && filter.getTime() === before[1];
                })
            );
        });
    });

    describe('a numeric filter value', () => {
        it('is matched as text by the four text matchers, as "contains" already did, never thrown on', async () => {
            // A filter set through the API (`table.filter(12, 'code', 'startsWith')`) or bound to a
            // number input arrives as a number. ("equals" compares with == first, so it is not a
            // pure text match: an empty cell == 0. That is a separate question, not asserted here.)
            await holds(
                fc.property(fc.oneof(cell, fc.integer()), fc.integer({ min: 0 }), (value, filter) =>
                    ['startsWith', 'contains', 'notContains', 'endsWith'].every((rule) => match(rule, value, filter) === match(rule, value, String(filter)))
                )
            );
        });
    });

    describe('filter() over rows', () => {
        const row = fc.record({ name: cell, code: cell });

        it('keeps, in their order, exactly the rows where some field matches', async () => {
            await holds(
                fc.property(fc.array(row, { maxLength: 12 }), typed, fc.constantFrom('startsWith', 'contains', 'notContains', 'endsWith', 'equals', 'notEquals'), (rows, filter, rule) => {
                    const kept = service.filter(rows, ['name', 'code'], filter, rule);
                    const expected = rows.filter((r) => match(rule, r.name, filter) || match(rule, r.code, filter));
                    return kept.length === expected.length && kept.every((r, i) => r === expected[i]);
                })
            );
        });
    });
});
