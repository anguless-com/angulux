import { Component, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { IconFieldModule } from '@anguless/angulux/iconfield';
import { IftaLabelModule } from '@anguless/angulux/iftalabel';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputGroupAddonModule } from '@anguless/angulux/inputgroupaddon';
import { InputIconModule } from '@anguless/angulux/inputicon';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { SelectModule } from '@anguless/angulux/select';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { TextareaModule } from '@anguless/angulux/textarea';

/**
 * A field joined with each thing that can stand beside it, the way applications write it.
 * e2e/invariants-inputgroup.spec.ts measures the seams, the corners and the heights.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [
        ButtonModule,
        CheckboxModule,
        DatePickerModule,
        FormsModule,
        IconFieldModule,
        IftaLabelModule,
        InputGroupModule,
        InputGroupAddonModule,
        InputIconModule,
        InputNumberModule,
        InputTextModule,
        MultiSelectModule,
        PasswordModule,
        SelectModule,
        SplitButtonModule,
        TextareaModule
    ],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 14px;
            max-width: 420px;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        /* What the reset of most applications does. */
        main :is(input, textarea, button) {
            font: inherit;
        }
        .under {
            position: relative;
            z-index: 3;
            margin: 0;
            background: var(--p-content-hover-background);
        }
        /* An icon of the application, in place of a font of them. */
        .mark::before {
            content: '✻';
        }
    `,
    template: `
        <main>
            <input id="alone" aglInputText aria-label="On its own" value="On its own" />
            <agl-inputgroup id="both">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <input aglInputText aria-label="Price" value="120" />
                <agl-inputgroup-addon>.00</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="icon">
                <agl-inputgroup-addon><i class="mark"></i></agl-inputgroup-addon>
                <input aglInputText aria-label="User" value="an.nguyen" />
            </agl-inputgroup>
            <agl-inputgroup id="after">
                <input aglInputText aria-label="Weight" value="12" />
                <agl-inputgroup-addon>kg</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="two">
                <agl-inputgroup-addon>https://</agl-inputgroup-addon>
                <agl-inputgroup-addon>www.</agl-inputgroup-addon>
                <input aglInputText aria-label="Address" value="example" />
            </agl-inputgroup>

            <!-- First in its parent, as in a toolbar: the rest are not. -->
            <div>
                <agl-inputgroup id="search">
                    <input aglInputText aria-label="Search" value="Invoice" />
                    <agl-button label="Search" />
                </agl-inputgroup>
            </div>
            <agl-inputgroup id="searchicon">
                <input aglInputText aria-label="Search orders" value="Order" />
                <agl-button icon="mark" ariaLabel="Search" severity="secondary" [outlined]="true" />
            </agl-inputgroup>
            <agl-inputgroup id="between">
                <agl-button label="Less" severity="secondary" />
                <input aglInputText aria-label="Count" value="4" />
                <agl-button label="More" severity="secondary" />
            </agl-inputgroup>
            <agl-inputgroup id="buttons">
                <input aglInputText aria-label="File" value="report.pdf" />
                <agl-button label="Open" severity="secondary" />
                <agl-button label="Send" />
            </agl-inputgroup>
            <agl-inputgroup id="native">
                <input aglInputText aria-label="Code" value="SPRING" />
                <button aglButton type="button" label="Apply"></button>
            </agl-inputgroup>
            <agl-inputgroup id="inaddon">
                <input aglInputText aria-label="Key" value="a8f3" />
                <agl-inputgroup-addon><agl-button icon="mark" ariaLabel="Copy" severity="secondary" [text]="true" (onClick)="note('copy')" /></agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="check">
                <agl-inputgroup-addon><agl-checkbox [(ngModel)]="on" [binary]="true" ariaLabel="Use a limit" /></agl-inputgroup-addon>
                <input aglInputText aria-label="Limit" value="500" />
            </agl-inputgroup>

            <agl-inputgroup id="number">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <agl-inputnumber [(ngModel)]="price" ariaLabel="Amount" />
                <agl-inputgroup-addon>per day</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="spin">
                <agl-inputgroup-addon>kg</agl-inputgroup-addon>
                <agl-inputnumber [(ngModel)]="price" [showButtons]="true" ariaLabel="Load" />
            </agl-inputgroup>
            <agl-inputgroup id="steps">
                <agl-inputgroup-addon>Qty</agl-inputgroup-addon>
                <agl-inputnumber [(ngModel)]="price" [showButtons]="true" buttonLayout="horizontal" ariaLabel="Quantity" />
                <agl-inputgroup-addon>pcs</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="split">
                <input aglInputText aria-label="Report" value="December" />
                <agl-splitbutton label="Export" [model]="items" />
            </agl-inputgroup>
            <agl-inputgroup id="select">
                <agl-inputgroup-addon>City</agl-inputgroup-addon>
                <agl-select [options]="cities" [(ngModel)]="city" ariaLabel="City" />
            </agl-inputgroup>
            <agl-inputgroup id="selectfirst">
                <agl-select [options]="cities" [(ngModel)]="city" ariaLabel="Where" />
                <input aglInputText aria-label="Street" value="12 Long Street" />
                <agl-button label="Go" />
            </agl-inputgroup>
            <!-- What the page puts under a group, positioned as a card with a badge is: the list opens above it. -->
            <p class="under">Under the street</p>
            <agl-inputgroup id="multi">
                <agl-inputgroup-addon>To</agl-inputgroup-addon>
                <agl-multiselect [options]="cities" [(ngModel)]="some" ariaLabel="To" />
            </agl-inputgroup>
            <agl-inputgroup id="date">
                <agl-inputgroup-addon>From</agl-inputgroup-addon>
                <agl-datepicker [(ngModel)]="day" [showIcon]="true" ariaLabel="From" />
            </agl-inputgroup>
            <p class="under">Under the date</p>
            <agl-inputgroup id="datemid">
                <agl-datepicker [(ngModel)]="day" [showIcon]="true" ariaLabel="Until" />
                <agl-inputgroup-addon>UTC</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="password">
                <agl-inputgroup-addon><i class="mark"></i></agl-inputgroup-addon>
                <agl-password [(ngModel)]="secret" [toggleMask]="true" [feedback]="false" ariaLabel="Password" />
            </agl-inputgroup>
            <agl-inputgroup id="strength">
                <agl-inputgroup-addon>New</agl-inputgroup-addon>
                <agl-password [(ngModel)]="secret" ariaLabel="New password" />
            </agl-inputgroup>
            <p class="under">Under the password</p>
            <agl-inputgroup id="iconfield">
                <agl-inputgroup-addon>ID</agl-inputgroup-addon>
                <agl-iconfield><agl-inputicon class="mark" /><input aglInputText aria-label="Number" value="1042" /></agl-iconfield>
            </agl-inputgroup>
            <agl-inputgroup id="ifta">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <agl-iftalabel><input id="iftain" aglInputText value="120" /><label for="iftain">Total</label></agl-iftalabel>
            </agl-inputgroup>
            <agl-inputgroup id="iftaselect">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <agl-iftalabel><agl-inputnumber [(ngModel)]="price" inputId="iftanumber" /><label for="iftanumber">Rate</label></agl-iftalabel>
                <agl-iftalabel><agl-select [options]="cities" [(ngModel)]="city" labelId="iftacity" /><label for="iftacity">City</label></agl-iftalabel>
            </agl-inputgroup>
            <agl-inputgroup id="area">
                <agl-inputgroup-addon>Note</agl-inputgroup-addon>
                <textarea aglTextarea rows="2" aria-label="Note">Two lines</textarea>
            </agl-inputgroup>

            <agl-inputgroup id="invalid">
                <agl-inputgroup-addon>&#64;</agl-inputgroup-addon>
                <input aglInputText [invalid]="true" aria-label="Mail" value="no mail" />
                <agl-inputgroup-addon>.com</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="off">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <input aglInputText disabled aria-label="Fixed" value="99" />
                <agl-inputgroup-addon>.00</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup id="small">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <input aglInputText aglSize="small" aria-label="Small" value="120" />
                <agl-button label="Set" size="small" />
            </agl-inputgroup>
            <agl-inputgroup id="large">
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <input aglInputText aglSize="large" aria-label="Large" value="120" />
                <agl-button label="Set" size="large" />
            </agl-inputgroup>
            <agl-inputgroup id="long">
                <agl-inputgroup-addon>https://billing.example.com/customers/</agl-inputgroup-addon>
                <input aglInputText aria-label="Path" value="acme" />
                <agl-button label="Open" severity="secondary" />
            </agl-inputgroup>
            <div dir="rtl">
                <agl-inputgroup id="rtl">
                    <agl-inputgroup-addon>$</agl-inputgroup-addon>
                    <input aglInputText aria-label="Rtl" value="120" />
                    <agl-button label="Go" />
                </agl-inputgroup>
            </div>
            <output id="log">{{ log().join(' ') }}</output>
        </main>
    `
})
export class LuxInputGroup {
    readonly log = signal<string[]>([]);
    cities = ['Hanoi', 'Hue', 'Da Nang'];
    city = 'Hue';
    some = ['Hue', 'Hanoi'];
    day = new Date(2026, 11, 31);
    price = 120;
    secret = 'secret';
    on = true;
    items = [{ label: 'As a table' }];

    note(name: string): void {
        this.log.update((log) => [...log, name]);
    }
}
