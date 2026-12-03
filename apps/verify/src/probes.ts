import { Component, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { PasswordModule } from '@anguless/angulux/password';
import { DrawerModule } from '@anguless/angulux/drawer';
import { MenuModule } from '@anguless/angulux/menu';

/**
 * Scenes for defects a browser probe of a fresh consumer app found in a published version, one
 * per `?case=`. Each is driven by its own `e2e/probe-<case>.spec.ts`, which arrives with the fix.
 *
 * - `datepicker-keyboard`: a date picker inside a modal dialog at the top of the page, whose
 *   content is too short for the calendar, and one inside a box that scrolls, low in the box. Both
 *   calendars open below the edge of their box, which scrolls when focus moves into the calendar.
 * - `clear-icons`: fields with `showClear` and a value: a number that is disabled, one that is
 *   read-only, a password that is disabled, a number bound to a form control the page disables,
 *   and a number the user can change.
 * - `drawer-escape`: a drawer holding a button that opens a popup menu, and a password with its
 *   strength meter. Each answers Escape itself while it is open.
 */
const CASE = new URLSearchParams(location.search).get('case') ?? '';

@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ReactiveFormsModule, DatePickerModule, DialogModule, InputNumberModule, PasswordModule, DrawerModule, MenuModule],
    template: `
        <h1>angulux — probe findings</h1>
        @switch (kase) {
            @case ('datepicker-keyboard') {
                <section id="sec-datepicker-keyboard">
                    <button id="dk-open" type="button" (click)="dialog.set(true)">Open the dialog</button>
                    <agl-dialog header="Pick a due date" [modal]="true" position="top" [contentStyle]="{ height: '120px' }" [visible]="dialog()" (visibleChange)="dialog.set($event)">
                        <label for="dk-dialog">Due</label>
                        <agl-datepicker inputId="dk-dialog" [(ngModel)]="due" />
                    </agl-dialog>

                    <div id="dk-box" style="height: 160px; overflow: auto; border: 1px solid">
                        <div style="height: 100px"></div>
                        <label for="dk-boxed">Start</label>
                        <agl-datepicker inputId="dk-boxed" [(ngModel)]="start" />
                        <div style="height: 400px"></div>
                    </div>
                </section>
            }
            @case ('clear-icons') {
                <section id="sec-clear-icons">
                    <label for="ci-number">Quantity</label>
                    <agl-inputnumber id="ci-number-field" inputId="ci-number" [showClear]="true" [(ngModel)]="quantity" />
                    <output id="ci-number-value">{{ quantity ?? 'null' }}</output>

                    <label for="ci-number-disabled">Quantity, disabled</label>
                    <agl-inputnumber id="ci-number-disabled-field" inputId="ci-number-disabled" [showClear]="true" [disabled]="true" [(ngModel)]="locked" />

                    <label for="ci-number-readonly">Quantity, read-only</label>
                    <agl-inputnumber id="ci-number-readonly-field" inputId="ci-number-readonly" [showClear]="true" [readonly]="true" [(ngModel)]="shown" />

                    <label for="ci-password-disabled">Password, disabled</label>
                    <agl-password id="ci-password-disabled-field" inputId="ci-password-disabled" [showClear]="true" [feedback]="false" [disabled]="true" [(ngModel)]="secret" />

                    <label for="ci-form">Amount, in a form</label>
                    <agl-inputnumber id="ci-form-field" inputId="ci-form" [showClear]="true" [formControl]="amount" />
                    <output id="ci-form-value">{{ amountValue() }}</output>
                    <button id="ci-form-toggle" type="button" (click)="amount.disable()">Disable the form</button>
                </section>
            }
            @case ('drawer-escape') {
                <section id="sec-drawer-escape">
                    <button id="de-open" type="button" (click)="drawer.set(true)">Open the drawer</button>
                    <agl-drawer header="Filters" [visible]="drawer()" (visibleChange)="drawer.set($event)">
                        <button id="de-menu-button" type="button" (click)="actions.toggle($event)">Actions</button>
                        <agl-menu #actions [model]="actionItems" [popup]="true" />
                        <label for="de-password">Password</label>
                        <agl-password inputId="de-password" [(ngModel)]="drawerPassword" />
                    </agl-drawer>
                </section>
            }
        }
    `
})
export class Probes {
    readonly kase = CASE;

    readonly dialog = signal(false);
    due: Date | null = null;
    start: Date | null = null;

    quantity: number | null = 5;
    locked: number | null = 42;
    shown: number | null = 7;
    secret: string | null = 'secret';
    readonly amount = new FormControl<number | null>(12);
    readonly amountValue = signal<number | null>(12);

    readonly drawer = signal(false);
    readonly actionItems = [{ label: 'Export' }, { label: 'Archive' }];
    drawerPassword: string | null = null;

    constructor() {
        this.amount.valueChanges.subscribe((value) => this.amountValue.set(value));
    }
}
