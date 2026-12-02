import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { FilterService } from './filterservice';

/**
 * The first specs this service has ever had.
 *
 * It arrived with the fork and shipped in every release since, and the defect below survived
 * all of them: `notEquals` treated an absent filter as "exclude everything" while the other
 * fifteen guarded matchers treated it as "filter is off". A "Not equals" column filter left
 * empty blanked the table.
 *
 * The single-case test is the smaller half. The invariant test underneath it is the point: the
 * defect was a lone outlier in a family of sixteen, which is exactly the shape that a
 * per-matcher test suite written one matcher at a time would have reproduced rather than
 * caught. So the family is asserted as a family.
 */
describe('FilterService', () => {
    let service: FilterService;

    /** Every matcher that guards an absent filter, which is every matcher this service has. */
    const ALL_MATCHERS = [
        'startsWith',
        'contains',
        'notContains',
        'endsWith',
        'equals',
        'notEquals',
        'in',
        'between',
        'lt',
        'lte',
        'gt',
        'gte',
        'is',
        'isNot',
        'before',
        'after',
        'dateIs',
        'dateIsNot',
        'dateBefore',
        'dateAfter'
    ];

    /** The subset that also treats an empty STRING as absent. Numeric and date matchers do not. */
    const STRING_MATCHERS = ['startsWith', 'contains', 'notContains', 'endsWith', 'equals', 'notEquals'];

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), FilterService] });
        service = TestBed.inject(FilterService);
    });

    describe('an absent filter means the filter is off', () => {
        it('holds for every matcher, for null and undefined alike', () => {
            for (const name of ALL_MATCHERS) {
                for (const absent of [null, undefined]) {
                    expect(service.filters[name]('anything', absent))
                        .withContext(`${name} with ${String(absent)} must let the row through`)
                        .toBeTrue();
                }
            }
        });

        it('holds for the string matchers when the filter is blank or whitespace', () => {
            for (const name of STRING_MATCHERS) {
                for (const blank of ['', '   ']) {
                    expect(service.filters[name]('anything', blank))
                        .withContext(`${name} with ${JSON.stringify(blank)} must let the row through`)
                        .toBeTrue();
                }
            }
        });
    });

    describe('notEquals', () => {
        it('lets every row through when the filter is empty', () => {
            // The regression. This returned false, and `filter()` below returned zero rows.
            expect(service.filters.notEquals('alpha', null)).toBeTrue();
            expect(service.filters.notEquals('alpha', undefined)).toBeTrue();
            expect(service.filters.notEquals('alpha', '')).toBeTrue();
        });

        it('still excludes the rows that match, which is what it is for', () => {
            expect(service.filters.notEquals('alpha', 'alpha')).toBeFalse();
            expect(service.filters.notEquals('alpha', 'beta')).toBeTrue();
        });

        it('compares dates by instant, not by identity', () => {
            const at = new Date(2026, 0, 2, 3, 4, 5);
            expect(service.filters.notEquals(new Date(at.getTime()), at)).toBeFalse();
            expect(service.filters.notEquals(new Date(at.getTime() + 1000), at)).toBeTrue();
        });
    });

    describe('the two matchers that delegate to notEquals, and the one that does not', () => {
        it('isNot delegates, so it was affected and is fixed by the same line', () => {
            expect(service.filters.isNot('alpha', null)).toBeTrue();
            expect(service.filters.isNot('alpha', '')).toBeTrue();
            expect(service.filters.isNot('alpha', 'alpha')).toBeFalse();
        });

        it('dateIsNot carries its own guard and was never affected', () => {
            // Worth pinning: the first triage of this defect recorded that dateIsNot inherited
            // it. Reading the code showed it does not — it guards an absent filter itself and
            // only reaches notEquals for a filter that is present.
            const at = new Date(2026, 0, 2);
            expect(service.filters.dateIsNot(at, null)).toBeTrue();
            expect(service.filters.dateIsNot(at, new Date(2026, 0, 2))).toBeFalse();
            expect(service.filters.dateIsNot(at, new Date(2026, 0, 3))).toBeTrue();
        });
    });

    describe('filter() over a row set', () => {
        const rows = [{ name: 'alpha' }, { name: 'beta' }, { name: 'gamma' }];

        it('returns every row for an empty notEquals, and none of them before the fix', () => {
            for (const absent of [null, undefined, '']) {
                expect(service.filter(rows, ['name'], absent, 'notEquals').length)
                    .withContext(`notEquals with ${JSON.stringify(absent)}`)
                    .toBe(3);
            }
        });

        it('agrees with equals on an empty filter, which it did not before', () => {
            // The asymmetry was the whole tell: same row set, same empty filter, 0 rows versus 3.
            expect(service.filter(rows, ['name'], null, 'notEquals').length).toBe(service.filter(rows, ['name'], null, 'equals').length);
        });

        it('still filters when a filter is actually given', () => {
            expect(service.filter(rows, ['name'], 'alpha', 'notEquals').map((r) => r.name)).toEqual(['beta', 'gamma']);
        });
    });
    describe('accents', () => {
        // Escaped so the source stays ASCII: Nguyen, Tran Thi Binh with their Vietnamese letters,
        // Jose with an acute typed as a combining mark, and Muller with an umlaut.
        const NGUYEN = 'Nguy\u1ec5n V\u0103n An';
        const BINH = 'Tr\u1ea7n Th\u1ecb B\u00ecnh';
        const JOSE = 'Jose\u0301 Garci\u0301a';
        const MULLER = 'M\u00fcller, Hans';

        it('are ignored on Vietnamese letters and on accents typed as combining marks', () => {
            expect(service.filters.contains(NGUYEN, 'nguyen')).toBeTrue();
            expect(service.filters.startsWith(BINH, 'tran thi')).toBeTrue();
            expect(service.filters.contains(JOSE, 'jose garcia')).toBeTrue();
            expect(service.filters.equals('Ng\u00f4 Quy\u1ec1n', 'ngo quyen')).toBeTrue();
        });

        it('leave a comma a comma in text that has an accent', () => {
            // The accent table mapped "," to "k" in any text with an accent.
            expect(service.filters.contains(MULLER, ', h')).toBeTrue();
            expect(service.filters.contains(MULLER, 'k h')).toBeFalse();
        });

        it('are still kept apart from letters of other scripts', () => {
            // Only Latin letters lose their marks: a Cyrillic short i is not an i.
            expect(service.filters.equals('\u0439', '\u0438')).toBeFalse();
        });
    });
    describe('dateAfter', () => {
        it('compares days without writing to the date of the row', () => {
            // It set the hours of the row's own Date to 00:00:00.000, so a filtered table changed
            // the application's data, and the change outlived the filter.
            const when = new Date(2026, 0, 11, 15, 30);
            expect(service.filters.dateAfter(when, new Date(2026, 0, 10))).toBeTrue();
            expect(when.getHours()).toBe(15);
            expect(when.getMinutes()).toBe(30);
        });

        it('still compares by day: a time later on the filter day is not after it', () => {
            expect(service.filters.dateAfter(new Date(2026, 0, 10, 23, 59), new Date(2026, 0, 10))).toBeFalse();
            expect(service.filters.dateAfter(new Date(2026, 0, 11, 0, 0), new Date(2026, 0, 10))).toBeTrue();
        });
    });
    describe('startsWith and endsWith with a numeric filter value', () => {
        it('match it as text instead of throwing, as contains does', () => {
            // `filter.trim()` threw "filter.trim is not a function" for a number.
            expect(service.filters.startsWith(1207, 12)).toBeTrue();
            expect(service.filters.startsWith(3127, 12)).toBeFalse();
            expect(service.filters.endsWith(3127, 7)).toBeTrue();
            expect(service.filters.endsWith(1250, 7)).toBeFalse();
            expect(service.filters.contains(3127, 12)).toBeTrue();
        });

        it('filter rows by it', () => {
            const parts = [{ code: 1207 }, { code: 1250 }, { code: 3127 }, { code: 9912 }];
            expect(service.filter(parts, ['code'], 12, 'startsWith').map((p) => p.code)).toEqual([1207, 1250]);
            expect(service.filter(parts, ['code'], 7, 'endsWith').map((p) => p.code)).toEqual([1207, 3127]);
        });
    });
});
