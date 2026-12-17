import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as fc from 'fast-check';
import { DatePicker } from './datepicker';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
function holds<T>(property: fc.IProperty<T>, params?: fc.Parameters<T>): void {
    const details = fc.check(property, params);
    expect(details.failed).withContext(fc.defaultReportMessage(details) ?? '').toBeFalse();
}

/**
 * The text DatePicker writes into its input must read back as the date it holds.
 *
 * The input shows `formatDateTime(value)`; whatever the user leaves in it is read back with
 * `parseValueFromString`. If the two disagree for a format the component accepts, a value the
 * user did not change comes back as another date, or as an error, when the field is edited.
 */
describe('DatePicker properties', () => {
    let component: DatePicker;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [DatePicker], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(DatePicker);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    /** Formats built from every token parseDate reads: numbers, names, day of year, literals, the epoch. */
    const FORMATS = ['mm/dd/yy', 'dd/mm/yy', 'yy-mm-dd', 'dd.mm.yy', 'd/m/yy', 'd M yy', 'M d, yy', 'MM d, yy', 'D, d M yy', 'DD, MM dd, yy', "'day' d 'of' MM yy", "d 'o''clock' MM yy", 'yy-oo', 'o/yy', '@', '!', 'mm/dd/y'];

    /**
     * Dates a picker shows: four-digit years, and for the two-digit-year format the century window
     * `shortYearCutoff` reads it back into. The epoch formats get the same years: `@` was drawn from
     * 1970 to 5138 only, because it read 14 unsigned digits, until negative and 15-digit
     * milliseconds were read too.
     */
    const dateFor = (format: string) => {
        const thisYear = new Date().getFullYear();
        const [min, max] = format.endsWith('/y') ? [new Date(thisYear - 89, 0, 1), new Date(thisYear + 9, 11, 31)] : [new Date(1000, 0, 1), new Date(9999, 11, 31)];
        return fc.date({ min, max, noInvalidDate: true });
    };

    const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

    it('reads back the day it displays, in every format', () => {
        holds(
            fc.property(
                fc.constantFrom(...FORMATS).chain((format) => fc.tuple(fc.constant(format), dateFor(format))),
                ([format, date]) => {
                    component.dateFormat = format;
                    const shown = component.formatDateTime(date);
                    const read = component.parseValueFromString(shown) as Date;
                    return sameDay(read, date);
                }
            ),
            { numRuns: 200 }
        );
    });

    it('reads back the time it displays, with a 12- or 24-hour clock, with or without seconds', () => {
        holds(
            fc.property(
                fc.constantFrom(...FORMATS.filter((f) => f !== '@' && f !== '!')).chain((format) => fc.tuple(fc.constant(format), dateFor(format))),
                fc.constantFrom<'12' | '24'>('12', '24'),
                fc.boolean(),
                ([format, date], hourFormat, showSeconds) => {
                    component.dateFormat = format;
                    component.showTime = true;
                    component.hourFormat = hourFormat;
                    component.showSeconds = showSeconds;
                    const shown = component.formatDateTime(date);
                    const read = component.parseValueFromString(shown) as Date;
                    return sameDay(read, date) && read.getHours() === date.getHours() && read.getMinutes() === date.getMinutes() && (!showSeconds || read.getSeconds() === date.getSeconds());
                }
            ),
            { numRuns: 200 }
        );
    });
});
