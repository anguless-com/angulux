import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';
import { SelectModule } from '@anguless/angulux/select';
import { TextareaModule } from '@anguless/angulux/textarea';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';

/**
 * One of each control that is marked invalid by the colour of its border, each bound to `[invalid]`,
 * beside a text field that is not. e2e/invariants-invalid-mark.spec.ts holds the pointer over them.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, CheckboxModule, InputTextModule, MultiSelectModule, RadioButtonModule, SelectModule, TextareaModule, ToggleSwitchModule],
    styles: `
        main {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            align-items: center;
            width: 560px;
            padding: 20px;
            color: var(--p-text-color);
        }
    `,
    template: `
        <main>
            <input id="plain" aglInputText placeholder="Plain" />
            <input id="inv-text" aglInputText [invalid]="true" placeholder="Text" />
            <textarea id="inv-area" aglTextarea [invalid]="true" rows="1" placeholder="Area"></textarea>
            <agl-select id="inv-select" [(ngModel)]="city" [invalid]="true" [options]="cities" optionLabel="name" placeholder="City" ariaLabel="City" />
            <agl-multiselect id="inv-multi" [(ngModel)]="chosen" [invalid]="true" [options]="cities" optionLabel="name" placeholder="Cities" ariaLabel="Cities" />
            <agl-checkbox id="inv-check" [(ngModel)]="agreed" [invalid]="true" [binary]="true" ariaLabel="Invalid checkbox" />
            <agl-radioButton id="inv-radio" [(ngModel)]="plan" [invalid]="true" value="x" name="inv" ariaLabel="Invalid radio button" />
            <agl-toggleSwitch id="inv-switch" [(ngModel)]="on" [invalid]="true" ariaLabel="Invalid switch" />
        </main>
    `
})
export class LuxInvalid {
    cities = [{ name: 'Hanoi' }, { name: 'Da Nang' }];
    city: { name: string } | undefined;
    chosen: { name: string }[] = [];
    agreed = false;
    plan: string | undefined;
    on = false;
}
