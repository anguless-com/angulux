import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';
import { SelectModule } from '@anguless/angulux/select';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';

/**
 * Controls that are disabled, beside one that is not: a field, a select, a checkbox, a radio button,
 * and a switch that is off and one that is on. e2e/invariants-lux-states.spec.ts reads their fills,
 * in the light scheme and the dark one.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, CheckboxModule, InputTextModule, RadioButtonModule, SelectModule, ToggleSwitchModule],
    styles: `
        main {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            align-items: center;
            width: 560px;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
        }
    `,
    template: `
        <main>
            <input id="on-text" aglInputText value="Enabled" aria-label="Enabled field" />
            <input id="off-text" aglInputText value="Disabled" disabled aria-label="Disabled field" />
            <agl-select id="off-select" [disabled]="true" placeholder="City" ariaLabel="City" />
            <agl-checkbox id="off-check" [ngModel]="true" [disabled]="true" [binary]="true" ariaLabel="Disabled checkbox" />
            <agl-radiobutton id="off-radio" [ngModel]="'x'" [disabled]="true" value="x" name="off" ariaLabel="Disabled radio button" />
            <agl-toggleswitch id="switch-off" [ngModel]="false" [disabled]="true" ariaLabel="Disabled switch, off" />
            <agl-toggleswitch id="switch-on" [ngModel]="true" [disabled]="true" ariaLabel="Disabled switch, on" />
        </main>
    `
})
export class LuxDisabled {}
