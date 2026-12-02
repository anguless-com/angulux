import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { TableModule } from '@anguless/angulux/table';

/**
 * Scenes for defects the property tests found (`packages/angulux/src/**\/*.properties.spec.ts`),
 * one per `?case=`. Each is driven by its own `e2e/invariants-<case>.spec.ts`, which arrives with
 * the fix and measures, in Chrome, the user-visible side of the invariant that failed.
 *
 * - `inputnumber-currency`: currency fields whose own text must read back as their value — one
 *   with a `prefix` and a three-letter symbol, one in de-CH, which writes a negative amount
 *   as `CHF-5.00`.
 * - `inputnumber-rtl`: negative numbers in two right-to-left locales, where Intl writes a bidi mark
 *   before the minus sign.
 * - `inputnumber-digits`: numbers with the digit one in two locales that write their own digits.
 * - `datepicker-day-of-year`: a picker in the day-of-year format `yy-oo`.
 * - `filter-date-after`: a table of visits with times of day, filtered with `dateAfter`.
 * - `filter-number`: a table of numeric part codes, filtered with a number through `startsWith`
 *   and `endsWith`.
 * - `filter-accents`: a table of names with Vietnamese letters, a decomposed accent and a comma,
 *   searched with plain ASCII.
 */
const CASE = new URLSearchParams(location.search).get('case') ?? '';

interface Visit {
    id: string;
    when: Date;
}

interface Part {
    code: number;
    name: string;
}

interface Person {
    id: string;
    name: string;
}

@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, DatePickerModule, InputNumberModule, TableModule],
    template: `
        <h1>angulux — invariants</h1>
        @switch (kase) {
            @case ('inputnumber-currency') {
                <section id="sec-inputnumber-currency">
                    <label for="inc-prefixed">Total in Swiss francs</label>
                    <agl-inputnumber inputId="inc-prefixed" mode="currency" currency="CHF" locale="en-US" prefix="Total: " [(ngModel)]="prefixed" />
                    <output id="inc-prefixed-value">{{ prefixed }}</output>

                    <label for="inc-swiss">Balance</label>
                    <agl-inputnumber inputId="inc-swiss" mode="currency" currency="CHF" locale="de-CH" [(ngModel)]="swiss" />
                    <output id="inc-swiss-value">{{ swiss }}</output>
                </section>
            }
            @case ('inputnumber-rtl') {
                <section id="sec-inputnumber-rtl">
                    <label for="inr-arabic">Change, Arabic (Egypt)</label>
                    <agl-inputnumber inputId="inr-arabic" locale="ar-EG" [(ngModel)]="arabic" />
                    <output id="inr-arabic-value">{{ arabic }}</output>

                    <label for="inr-hebrew">Change, Hebrew</label>
                    <agl-inputnumber inputId="inr-hebrew" mode="currency" currency="ILS" locale="he-IL" [(ngModel)]="hebrew" />
                    <output id="inr-hebrew-value">{{ hebrew }}</output>
                </section>
            }
            @case ('inputnumber-digits') {
                <section id="sec-inputnumber-digits">
                    <label for="ind-arabic">Count, Arabic (Egypt)</label>
                    <agl-inputnumber inputId="ind-arabic" locale="ar-EG" [(ngModel)]="arabicCount" />
                    <output id="ind-arabic-value">{{ arabicCount }}</output>

                    <label for="ind-bengali">Count, Bengali</label>
                    <agl-inputnumber inputId="ind-bengali" locale="bn-BD" [(ngModel)]="bengaliCount" />
                    <output id="ind-bengali-value">{{ bengaliCount }}</output>
                </section>
            }
            @case ('datepicker-day-of-year') {
                <section id="sec-datepicker-day-of-year">
                    <label for="ddy-input">Day of the year</label>
                    <agl-datepicker inputId="ddy-input" dateFormat="yy-oo" [(ngModel)]="dayOfYear" />
                    <output id="ddy-value">{{ dayOfYear?.toDateString() }}</output>
                </section>
            }
            @case ('filter-date-after') {
                <section id="sec-filter-date-after">
                    <button id="fda-after" type="button" (click)="visitTable.filter(tenth, 'when', 'dateAfter')">after January 10</button>
                    <button id="fda-clear" type="button" (click)="visitTable.clear()">clear the filter</button>
                    <agl-table #visitTable [value]="visits" dataKey="id">
                        <ng-template #header>
                            <tr>
                                <th>Visit</th>
                                <th>Time</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-visit>
                            <tr [attr.data-visit]="visit.id">
                                <td>{{ visit.id }}</td>
                                <td class="time">{{ time(visit.when) }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                </section>
            }
            @case ('filter-number') {
                <section id="sec-filter-number">
                    <button id="fnu-starts" type="button" (click)="partTable.filter(12, 'code', 'startsWith')">codes that start with 12</button>
                    <button id="fnu-ends" type="button" (click)="partTable.filter(7, 'code', 'endsWith')">codes that end with 7</button>
                    <agl-table #partTable [value]="parts" dataKey="code">
                        <ng-template #header>
                            <tr>
                                <th>Code</th>
                                <th>Part</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-part>
                            <tr [attr.data-part]="part.code">
                                <td>{{ part.code }}</td>
                                <td>{{ part.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                </section>
            }
            @case ('filter-accents') {
                <section id="sec-filter-accents">
                    <label for="fac-search">Search people</label>
                    <input id="fac-search" type="text" (input)="personTable.filterGlobal(query($event), 'contains')" />
                    <agl-table #personTable [value]="people" dataKey="id" [globalFilterFields]="['name']" [filterDelay]="0">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-person>
                            <tr [attr.data-person]="person.id">
                                <td>{{ person.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                </section>
            }
        }
    `
})
export class Invariants {
    readonly kase = CASE;

    prefixed: number | null = 1234.5;
    swiss: number | null = -5;

    arabic: number | null = -5;
    hebrew: number | null = -5;

    arabicCount: number | null = 10;
    bengaliCount: number | null = 15;

    dayOfYear: Date | null = null;

    readonly tenth = new Date(2026, 0, 10);
    readonly visits: Visit[] = [
        { id: 'v1', when: new Date(2026, 0, 9, 15, 30) },
        { id: 'v2', when: new Date(2026, 0, 11, 15, 30) },
        { id: 'v3', when: new Date(2026, 0, 12, 9, 5) }
    ];

    readonly parts: Part[] = [
        { code: 1207, name: 'hinge' },
        { code: 1250, name: 'bracket' },
        { code: 3127, name: 'gasket' },
        { code: 9912, name: 'washer' }
    ];

    /** Escaped so the source stays ASCII: Nguyen Van An, Tran Thi Binh, Ngo Quyen with their Vietnamese letters, Jose Garcia with a decomposed acute. */
    readonly people: Person[] = [
        { id: 'an', name: 'Nguy\u1ec5n V\u0103n An' },
        { id: 'binh', name: 'Tr\u1ea7n Th\u1ecb B\u00ecnh' },
        { id: 'quyen', name: 'Ng\u00f4 Quy\u1ec1n' },
        { id: 'jose', name: 'Jose\u0301 Garci\u0301a' },
        { id: 'hans', name: 'M\u00fcller, Hans' }
    ];

    time(when: Date): string {
        return `${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
    }

    query(event: Event): string {
        return (event.target as HTMLInputElement).value;
    }
}
