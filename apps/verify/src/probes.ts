import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';

/**
 * Scenes for defects a browser probe of a fresh consumer app found in a published version, one
 * per `?case=`. Each is driven by its own `e2e/probe-<case>.spec.ts`, which arrives with the fix.
 *
 * - `datepicker-keyboard`: a date picker inside a modal dialog at the top of the page, whose
 *   content is too short for the calendar, and one inside a box that scrolls, low in the box. Both
 *   calendars open below the edge of their box, which scrolls when focus moves into the calendar.
 */
const CASE = new URLSearchParams(location.search).get('case') ?? '';

@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, DatePickerModule, DialogModule],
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
        }
    `
})
export class Probes {
    readonly kase = CASE;

    readonly dialog = signal(false);
    due: Date | null = null;
    start: Date | null = null;
}
