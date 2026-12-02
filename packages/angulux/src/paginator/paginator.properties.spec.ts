import { provideZonelessChangeDetection, SimpleChange } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as fc from 'fast-check';
import { Paginator } from './paginator';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
function holds<T>(property: fc.IProperty<T>): void {
    const details = fc.check(property, { numRuns: 200 });
    expect(details.failed).withContext(fc.defaultReportMessage(details) ?? '').toBeFalse();
}

/** The asynchronous form of `holds`, for properties that wait for a microtask. */
async function holdsAsync<T>(property: fc.IAsyncProperty<T>): Promise<void> {
    const details = await fc.check(property, { numRuns: 200 });
    expect(details.failed).withContext(fc.defaultReportMessage(details) ?? '').toBeFalse();
}

/**
 * Properties of the paginator's page arithmetic, checked against generated record counts, page
 * sizes and positions.
 *
 * `paginator.spec.ts` pins single cases. These state what a reader of the paginator relies on for
 * EVERY count: the page links are a run of real pages around the current one, the report never
 * names rows that are not there, and the current page is a page that exists.
 */
describe('Paginator properties', () => {
    let paginator: Paginator;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        paginator = TestBed.createComponent(Paginator).componentInstance;
    });

    /** Sets the inputs the way Angular does: the fields, then one `onChanges` call naming them. */
    function set(inputs: { totalRecords?: number; rows?: number; first?: number; pageLinkSize?: number }): void {
        const changes: Record<string, SimpleChange> = {};
        for (const [name, value] of Object.entries(inputs)) {
            const previous = (paginator as unknown as Record<string, unknown>)[name];
            (paginator as unknown as Record<string, unknown>)[name] = value;
            changes[name] = new SimpleChange(previous, value, false);
        }
        paginator.onChanges(changes);
    }

    /**
     * A page size, a record count and a page inside the range they make. The page count is drawn
     * first: drawn from the record count, it is nearly always 1, since fast-check favours small
     * numbers and large page sizes.
     */
    const position = fc
        .record({ rows: fc.integer({ min: 1, max: 100 }), pageCount: fc.integer({ min: 1, max: 60 }), pageLinkSize: fc.integer({ min: 1, max: 12 }) })
        .chain(({ rows, pageCount, pageLinkSize }) =>
            fc.record({
                rows: fc.constant(rows),
                pageLinkSize: fc.constant(pageLinkSize),
                totalRecords: fc.integer({ min: (pageCount - 1) * rows + 1, max: pageCount * rows }),
                page: fc.integer({ min: 0, max: pageCount - 1 })
            })
        );

    it('shows a run of page links, as many as fit, that holds the current page', () => {
        holds(
            fc.property(position, ({ totalRecords, rows, pageLinkSize, page }) => {
                set({ totalRecords, rows, pageLinkSize, first: page * rows });
                const links = paginator.pageLinks as number[];
                const pageCount = Math.ceil(totalRecords / rows);
                const contiguous = links.every((link, i) => i === 0 || link === links[i - 1] + 1);
                return links.length === Math.min(pageLinkSize, pageCount) && contiguous && links.includes(page + 1) && links[0] >= 1 && links[links.length - 1] <= pageCount;
            })
        );
    });

    it('reports the rows the page shows: first to last, as many as the page holds', () => {
        holds(
            fc.property(position, ({ totalRecords, rows, page }) => {
                paginator.currentPageReportTemplate = '{first}|{last}|{currentPage}|{totalPages}|{totalRecords}';
                set({ totalRecords, rows, first: page * rows });
                const [first, last, current, total, records] = paginator.currentPageReport.split('|').map(Number);
                return first === page * rows + 1 && last - first + 1 === Math.min(rows, totalRecords - page * rows) && current === page + 1 && total === Math.ceil(totalRecords / rows) && records === totalRecords;
            })
        );
    });

    it('moves to a page that exists when the rows of the current page go away', async () => {
        // The record count drops, but no further than the end of the page before the current one.
        const drop = position.chain((p) => fc.tuple(fc.constant(p), fc.integer({ min: Math.max(0, (p.page - 1) * p.rows + 1), max: p.totalRecords })));
        await holdsAsync(
            fc.asyncProperty(drop, async ([{ totalRecords, rows, page }, fewer]) => {
                set({ totalRecords, rows, first: page * rows });
                set({ totalRecords: fewer });
                await Promise.resolve();
                await Promise.resolve();
                return fewer === 0 || paginator.first < fewer;
            })
        );
    });

    it('writes page numbers in the digits of its locale', () => {
        const locales = ['en-US', 'de-DE', 'ar-EG', 'fa-IR', 'bn-BD', 'hi-IN-u-nu-deva', 'th-TH-u-nu-thai', 'mr-IN', 'ne-NP', 'my-MM', 'zh-CN-u-nu-hanidec', 'ja-JP'];
        holds(
            fc.property(fc.constantFrom(...locales), fc.integer({ min: 0, max: 1_000_000 }), (locale, n) => {
                paginator.locale = locale;
                return paginator.getLocalization(n) === new Intl.NumberFormat(locale, { useGrouping: false }).format(n);
            })
        );
    });
});
