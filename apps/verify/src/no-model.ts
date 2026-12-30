import { Component } from '@angular/core';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { ColorPickerModule } from '@anguless/angulux/colorpicker';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';
import { SelectModule } from '@anguless/angulux/select';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';
import { SliderModule } from '@anguless/angulux/slider';
import { TextareaModule } from '@anguless/angulux/textarea';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';

/**
 * One of each form control, bound to no model: no `ngModel`, no form control, no form field. A
 * person who tries a control before wiring a form writes exactly this. e2e/invariants-no-model.spec.ts
 * uses each one and reads what it shows.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [
        CheckboxModule,
        ColorPickerModule,
        DatePickerModule,
        InputNumberModule,
        InputTextModule,
        MultiSelectModule,
        PasswordModule,
        RadioButtonModule,
        SelectModule,
        SelectButtonModule,
        SliderModule,
        TextareaModule,
        ToggleButtonModule,
        ToggleSwitchModule
    ],
    styles: `
        main {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            align-items: center;
            width: 640px;
            padding: 20px;
        }
    `,
    template: `
        <main>
            <input id="text" aglInputText aria-label="Text" />
            <textarea id="area" aglTextarea rows="1" aria-label="Area"></textarea>
            <input id="password" aglPassword type="password" aria-label="Password" />
            <agl-inputnumber id="number" inputId="number-input" ariaLabel="Number" />
            <agl-checkbox id="check" inputId="check-input" [binary]="true" ariaLabel="Binary checkbox" />
            <agl-checkbox id="check-a" inputId="check-a-input" value="a" ariaLabel="Checkbox a" />
            <agl-checkbox id="check-b" inputId="check-b-input" value="b" ariaLabel="Checkbox b" />
            <agl-radiobutton id="radio-a" inputId="radio-a-input" name="plan" value="a" ariaLabel="Radio a" />
            <agl-radiobutton id="radio-b" inputId="radio-b-input" name="plan" value="b" ariaLabel="Radio b" />
            <agl-toggleswitch id="switch" inputId="switch-input" ariaLabel="Switch" />
            <agl-togglebutton id="toggle" onLabel="On" offLabel="Off" />
            <agl-selectbutton id="segments" [options]="sizes" />
            <agl-select id="select" [options]="cities" optionLabel="name" placeholder="City" ariaLabel="City" />
            <agl-multiselect id="multi" [options]="cities" optionLabel="name" placeholder="Cities" ariaLabel="Cities" />
            <agl-datepicker id="date" inputId="date-input" ariaLabel="Date" />
            <agl-colorpicker id="colour" />
            <agl-slider id="slider" ariaLabel="Slider" style="width: 200px" />
            <agl-slider id="slider-range" [range]="true" startAriaLabel="From" endAriaLabel="To" style="width: 200px" />
        </main>
    `
})
export class NoModel {
    sizes = ['Small', 'Large'];
    cities = [{ name: 'Hanoi' }, { name: 'Da Nang' }];
}
