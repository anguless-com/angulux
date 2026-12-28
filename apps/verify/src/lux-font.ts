import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { PaginatorModule } from '@anguless/angulux/paginator';
import { PasswordModule } from '@anguless/angulux/password';
import { SelectModule } from '@anguless/angulux/select';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { TextareaModule } from '@anguless/angulux/textarea';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';

/**
 * Every component that writes words in a native button or field, on a page in a font and a size of its own.
 * e2e/invariants-native-font.spec.ts reads them.
 *
 * A browser gives a native button and a native field its own font. Most resets take it away, and this page
 * has none: what is left is what the styles of the components say.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, DatePickerModule, FormsModule, InputNumberModule, InputTextModule, PaginatorModule, PasswordModule, SelectModule, SelectButtonModule, SplitButtonModule, TextareaModule, ToggleButtonModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            justify-items: start;
            gap: 16px;
            padding: 16px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: Georgia, serif;
            font-size: 17px;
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
            align-items: center;
            gap: 8px;
        }
    `,
    template: `
        <main>
            <agl-paginator id="pages" [first]="20" [rows]="10" [totalRecords]="120" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords}" />
            <div class="row">
                <agl-select id="typed" ariaLabel="City" [editable]="true" [(ngModel)]="city" [options]="cities" />
                <agl-select id="chosen" ariaLabel="City, from the list" [(ngModel)]="city" [options]="cities" />
                <input aglInputText aria-label="Name" value="Ada Lovelace" />
                <agl-inputNumber ariaLabel="Seats" [ngModel]="1200" />
                <agl-password ariaLabel="Password" [feedback]="false" [ngModel]="'open sesame'" />
                <textarea aglTextarea aria-label="Note" rows="1">Call back</textarea>
            </div>
            <div class="row">
                <agl-button label="Save" />
                <agl-splitButton label="Export" [model]="[{ label: 'As a spreadsheet' }]" />
                <agl-toggleButton onLabel="On" offLabel="Off" />
                <agl-selectButton aria-label="Period" [options]="['Week', 'Month']" ngModel="Week" />
            </div>
            <agl-datepicker id="calendar" [inline]="true" [ngModel]="day" />
        </main>
    `
})
export class LuxFont {
    readonly cities = ['Berlin', 'Lisbon', 'Hanoi'];
    readonly day = new Date(2026, 11, 28);
    city = 'Lisbon';
}
