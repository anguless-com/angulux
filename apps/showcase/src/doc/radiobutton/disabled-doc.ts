import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';

@Component({
    selector: 'agl-radiobutton-disabled-doc',
    imports: [FormsModule, RadioButtonModule],
    template: `
        <div class="card">
            @for (plan of plans; track plan) {
                <agl-radioButton [(ngModel)]="selected" [value]="plan" [inputId]="'plan-' + plan" name="plan" [disabled]="true" />
                <label [for]="'plan-' + plan">{{ plan }}</label>
            }
        </div>
    `
})
export class DisabledDoc {
    plans = ['Monthly', 'Yearly'];

    selected = 'Yearly';
}
