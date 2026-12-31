import { Component, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { DrawerModule } from '@anguless/angulux/drawer';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { InputMaskModule } from '@anguless/angulux/inputmask';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputOtpModule } from '@anguless/angulux/inputotp';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { TieredMenuModule } from '@anguless/angulux/tieredmenu';
import { TreeTableModule } from '@anguless/angulux/treetable';

/**
 * Fifth upstream probe page: the changelog entries of PrimeNG 22.1.7 (2026-12-29) that name a
 * module angulux shipped before 2026-12-31.
 *
 * Same rules as upstream-22-1-6.ts. Each scene is written from OUR source and measured in the
 * browser; the only thing taken from upstream is the published sentence that a defect exists.
 * One scene per `?case=`, `?v=` for a variant.
 */
const PARAMS = new URLSearchParams(location.search);
const CASE = PARAMS.get('case') ?? '';
const VARIANT = PARAMS.get('v') ?? '';

const HALF = new Date(2027, 2, 10, 8, 30);
const FULL = new Date(2027, 2, 12, 9, 0);
const SEVERAL: Record<string, Date[] | null> = { none: null, empty: [], one: [HALF], half: [HALF, null as unknown as Date], both: [HALF, FULL] };

const COLUMNS = ['code', 'name', 'city', 'year', 'state'] as const;

@Component({
    selector: 'agl-verify-root',
    encapsulation: ViewEncapsulation.None,
    imports: [
        FormsModule,
        AutoCompleteModule,
        DatePickerModule,
        DialogModule,
        DrawerModule,
        FloatLabelModule,
        InputMaskModule,
        InputNumberModule,
        InputOtpModule,
        MultiSelectModule,
        SelectModule,
        TableModule,
        TieredMenuModule,
        TreeTableModule
    ],
    styles: [
        `
            .slow .p-dialog-enter-active {
                animation-duration: 700ms !important;
            }
            .narrow {
                width: 420px;
            }
            .narrow th,
            .narrow td {
                min-width: 150px;
            }
        `
    ],
    template: `
        <main [id]="'sec-' + kase" [class.slow]="kase === 'dialog'" style="padding: 3rem">
            @switch (kase) {
                @case ('time') {
                    <agl-datepicker #picker [inline]="true" [showTime]="true" selectionMode="range" [(ngModel)]="range" ariaLabel="Range" id="range" />
                    <agl-datepicker [inline]="true" [showTime]="true" selectionMode="multiple" [(ngModel)]="several" ariaLabel="Several" id="several" />
                    <output id="range-value">{{ told(range()) }}</output>
                    <output id="several-value">{{ told(several()) }}</output>
                }
                @case ('day') {
                    <agl-datepicker [inline]="true" [showTime]="true" [defaultDate]="day" [minDate]="min" [maxDate]="max" [(ngModel)]="single" id="single" />
                    <output id="single-value">{{ told(single()) }}</output>
                }
                @case ('mask') {
                    <agl-datepicker aglInputMask="99/99/9999" dateFormat="dd/mm/yy" [(ngModel)]="masked" inputId="masked" />
                    <agl-datepicker dateFormat="dd/mm/yy" [(ngModel)]="plain" inputId="plain" />
                    <button id="after">After</button>
                    <output id="masked-value">{{ told(masked()) }}</output>
                    <output id="plain-value">{{ told(plain()) }}</output>
                }
                @case ('dialog') {
                    <button id="open" (click)="shown.set(true)">Open</button>
                    <input id="beside" aria-label="Beside" />
                    <agl-dialog header="Order" [modal]="variant !== 'beside'" [visible]="shown()" (visibleChange)="shown.set($event)" position="bottomright">
                        <input id="first" aria-label="First" />
                        <input id="second" aria-label="Second" />
                    </agl-dialog>
                }
                @case ('drawer') {
                    <button id="open" (click)="openFor(+variant)">Open</button>
                    <button id="behind" (click)="pressed.set(pressed() + 1)">{{ pressed() }}</button>
                    @if (there()) {
                        <agl-drawer header="Order" [visible]="shown()" (visibleChange)="shown.set($event)" [blockScroll]="true"><input aria-label="First" /></agl-drawer>
                    }
                }
                @case ('paste') {
                    <agl-inputnumber [ngModel]="1" ariaLabel="Number" />
                    <agl-inputotp ariaLabel="Code" />
                    <agl-inputmask mask="99/99" ariaLabel="Mask" />
                    <agl-autocomplete [multiple]="true" [typeahead]="false" ariaLabel="Tags" />
                    <agl-datepicker ariaLabel="Day" />
                }
                @case ('float') {
                    <agl-floatlabel id="number"><agl-inputnumber inputId="n" [(ngModel)]="amount" /><label for="n">Amount</label></agl-floatlabel>
                    <br />
                    <agl-floatlabel id="currency"><agl-inputnumber inputId="c" mode="currency" currency="EUR" [showClear]="true" [(ngModel)]="price" /><label for="c">Price</label></agl-floatlabel>
                    <br />
                    <agl-floatlabel id="select"><agl-select inputId="s" [options]="cities" [showClear]="true" [(ngModel)]="city" /><label for="s">City</label></agl-floatlabel>
                    <br />
                    <agl-floatlabel id="multiselect"><agl-multiselect inputId="m" [options]="cities" [showClear]="true" [(ngModel)]="picked" /><label for="m">Cities</label></agl-floatlabel>
                    <button id="after">After</button>
                }
                @case ('frozen') {
                    <button id="hide" (click)="columns.set(['code', 'city', 'year', 'state'])">Hide</button>
                    <button id="all" (click)="columns.set(all)">All</button>
                    <button id="swap" (click)="columns.set(['name', 'code', 'city', 'year', 'state'])">Swap</button>
                    <div class="narrow">
                        <agl-table [value]="longer" [scrollable]="true" [tableStyle]="{ 'min-width': '60rem' }">
                            <ng-template #header>
                                <tr>
                                    @for (column of columns(); track column) {
                                        <th aglFrozenColumn [frozen]="froze(column)" [alignFrozen]="column === 'year' ? 'right' : 'left'" [attr.data-of]="column" [style.width.px]="column === 'name' ? 210 : 150">{{ column }}</th>
                                    }
                                </tr>
                            </ng-template>
                            <ng-template #body let-row>
                                <tr>
                                    @for (column of columns(); track column) {
                                        <td aglFrozenColumn [frozen]="froze(column)" [alignFrozen]="column === 'year' ? 'right' : 'left'" [attr.data-of]="column">{{ row[column] }}</td>
                                    }
                                </tr>
                            </ng-template>
                        </agl-table>
                    </div>
                }
                @case ('sort') {
                    <agl-table [value]="rows" sortMode="multiple">
                        <ng-template #header>
                            <tr>
                                <th aglSortableColumn="city">City <agl-sortIcon field="city" /></th>
                                <th aglSortableColumn="year">Year <agl-sortIcon field="year" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-row>
                            <tr>
                                <td>{{ row.city }}</td>
                                <td>{{ row.year }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                }
                @case ('sort-tree') {
                    <agl-treetable [value]="nodes" sortMode="multiple">
                        <ng-template #header>
                            <tr>
                                <th ttSortableColumn="city">City <agl-treetable-sort-icon field="city" /></th>
                                <th ttSortableColumn="year">Year <agl-treetable-sort-icon field="year" /><input aria-label="Find" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-rowData="rowData">
                            <tr>
                                <td>{{ rowData.city }}</td>
                                <td>{{ rowData.year }}</td>
                            </tr>
                        </ng-template>
                    </agl-treetable>
                }
                @case ('filter') {
                    <button id="dialog" (click)="shown.set(true)">Dialog</button>
                    <agl-table [value]="rows">
                        <ng-template #header>
                            @if (variant) {
                                <tr>
                                    <th><agl-columnFilter type="text" field="city" display="row" /></th>
                                    <th><agl-columnFilter type="date" field="day" display="row" [showMenu]="variant === 'row-menu'" /></th>
                                </tr>
                            } @else {
                                <tr>
                                    <th>City <agl-columnFilter type="text" field="city" display="menu" /></th>
                                    <th>Day <agl-columnFilter type="date" field="day" display="menu" /></th>
                                </tr>
                            }
                        </ng-template>
                        <ng-template #body let-row>
                            <tr>
                                <td>{{ row.city }}</td>
                                <td>{{ row.day.toDateString() }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                    <p id="outside">Outside</p>
                    <agl-dialog header="Beside" [modal]="false" [visible]="shown()" (visibleChange)="shown.set($event)" position="bottomright" [focusOnShow]="false"><p id="in-dialog">In the dialog</p></agl-dialog>
                }
                @case ('pointer') {
                    <agl-select inputId="one" [options]="many" [(ngModel)]="number" [filter]="false" />
                    <agl-multiselect inputId="more" [options]="many" [(ngModel)]="numbers" [filter]="false" [showHeader]="false" />
                    <agl-autocomplete inputId="suggest" [suggestions]="found()" (completeMethod)="found.set([...many])" [dropdown]="true" />
                    <button id="menu" (click)="menu.toggle($event)">Menu</button>
                    <agl-tieredmenu #menu [popup]="true" [model]="items" />
                    <output id="pressed">{{ said() }}</output>
                }
            }
        </main>
    `
})
export class Upstream2217 {
    readonly kase = CASE;
    readonly variant = VARIANT;

    readonly range = signal<Date[] | null>(SEVERAL[VARIANT] ?? null);
    readonly several = signal<Date[] | null>(SEVERAL[VARIANT] ?? null);
    readonly single = signal<Date | null>(null);
    readonly day = VARIANT === 'none' || VARIANT === 'min' ? null : new Date(2030, 2, 10, 8, 0);
    readonly min = VARIANT === 'min' ? new Date(2031, 4, 5, 10, 15) : null;
    readonly max = null;
    readonly masked = signal<Date | null>(null);
    readonly plain = signal<Date | null>(null);

    readonly shown = signal(false);
    readonly there = signal(true);
    readonly pressed = signal(0);

    readonly amount = signal<number | null>(1234);
    readonly price = signal<number | null>(1234);
    readonly cities = ['Hanoi', 'Hue', 'Dalat'];
    readonly city = signal<string | null>('Hue');
    readonly picked = signal<string[] | null>(['Hue']);

    /** With `?v=<n>`, that many options, to time them. */
    readonly many = Array.from({ length: CASE === 'pointer' && VARIANT ? +VARIANT : 40 }, (_, at) => `Option ${at}`);
    readonly number = signal('Option 3');
    readonly found = signal<string[]>([]);
    readonly numbers = signal(['Option 3']);
    readonly said = signal('');
    readonly items = [{ label: 'Export', items: ['PDF', 'Word', 'Excel', 'Text'].map((label) => ({ label, command: () => this.said.set(label) })) }, { label: 'Print' }];

    readonly all = [...COLUMNS];
    readonly columns = signal<readonly string[]>(this.all);
    readonly rows = [
        { code: 'A1', name: 'An', city: 'Hue', year: 2025, state: 'New', day: new Date(2027, 0, 5) },
        { code: 'A2', name: 'Binh', city: 'Hanoi', year: 2026, state: 'New', day: new Date(2027, 0, 6) },
        { code: 'A3', name: 'Chi', city: 'Hue', year: 2024, state: 'Old', day: new Date(2027, 0, 5) },
        { code: 'A4', name: 'Dung', city: 'Hanoi', year: 2023, state: 'Old', day: new Date(2027, 0, 7) }
    ];
    /** With `?v=<n>`, that many rows, to time them. */
    readonly longer = CASE === 'frozen' && VARIANT ? Array.from({ length: +VARIANT }, (_, at) => this.rows[at % 4]) : this.rows;
    readonly nodes = this.rows.map((data) => ({ data }));

    /** The day and the time of each date, short enough to compare in a test. */
    told(value: Date | Date[] | null): string {
        const one = (date: Date | null) => (date ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}` : 'null');

        return Array.isArray(value) ? `[${value.map(one).join(', ')}]` : one(value);
    }

    froze(column: string): boolean {
        return column === 'code' || column === 'city' || column === 'year';
    }

    /** Opens the drawer and closes it from code after so many milliseconds; under zero it is taken out of the page instead. */
    openFor(time: number): void {
        this.shown.set(true);
        setTimeout(() => (time < 0 ? this.there.set(false) : this.shown.set(false)), Math.abs(time));
    }
}
