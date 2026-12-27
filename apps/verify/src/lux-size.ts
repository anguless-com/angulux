import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { SelectModule } from '@anguless/angulux/select';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';

/**
 * One row of controls per size, as a form or a toolbar sets them side by side, with the list of a
 * multi-select, and a dialog wider than a phone.
 * e2e/invariants-lux-size.spec.ts measures them.
 *
 * A browser gives a field and a button a line height of their own, and every reset takes it away: the page
 * has that much of one, and its styles reach into the components for it.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, DatePickerModule, DialogModule, FormsModule, InputNumberModule, InputTextModule, MultiSelectModule, PasswordModule, SelectModule, SelectButtonModule, SplitButtonModule, ToggleButtonModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        main :where(input, button) {
            font: inherit;
        }
        main {
            display: grid;
            gap: 20px;
            padding: 20px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
        .row {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            gap: 8px;
        }
        main .row input {
            width: 7rem;
        }
    `,
    template: `
        <main>
            @for (size of sizes; track size) {
                <div class="row" [id]="size ?? 'default'">
                    <input class="field" aglInputText [aglSize]="size" [(ngModel)]="name" aria-label="Name" />
                    <agl-select [size]="size" [options]="cities" [(ngModel)]="city" ariaLabel="City" />
                    <agl-multiSelect [size]="size" [options]="cities" [(ngModel)]="chosen" ariaLabel="Cities" />
                    <agl-datePicker [size]="size" [(ngModel)]="day" ariaLabel="Day" />
                    <agl-inputNumber [size]="size" [(ngModel)]="total" ariaLabel="Total" />
                    <agl-password [size]="size" [(ngModel)]="name" [feedback]="false" ariaLabel="Password" />
                    <agl-button [size]="size" label="Save" />
                    <agl-splitButton [size]="size" label="Send" [model]="[{ label: 'Later' }]" />
                    <agl-button class="square" [size]="size" icon="pi pi-pencil" ariaLabel="Edit" severity="secondary" [outlined]="true" />
                    <agl-button class="square" [size]="size" icon="pi pi-times" ariaLabel="Close" severity="secondary" [rounded]="true" />
                    <agl-toggleButton [size]="size!" [(ngModel)]="pinned" onLabel="Pinned" offLabel="Pin" />
                    <agl-selectButton [size]="size" [options]="views" [(ngModel)]="view" aria-label="View" />
                </div>
            }

            <div class="row">
                <agl-button id="open" label="Report" (onClick)="dialogShown = true" />
            </div>
            <agl-dialog header="Report" [(visible)]="dialogShown" [modal]="true" [maximizable]="true" [style]="{ width: '40rem' }">All orders of this week.</agl-dialog>
        </main>
    `
})
export class LuxSize {
    protected readonly sizes = ['small', undefined, 'large'] as const;
    protected readonly cities = ['Hanoi', 'Da Nang', 'Hue'];
    protected readonly views = ['Day', 'Week'];
    protected name = 'Amy Elsner';
    protected city = 'Hanoi';
    protected chosen = ['Hue'];
    protected day = new Date(2026, 11, 28);
    protected total = 42;
    protected pinned = false;
    protected view = 'Day';
    protected dialogShown = false;
}
