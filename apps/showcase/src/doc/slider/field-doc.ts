import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-field-doc',
    imports: [FormsModule, InputNumberModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="amount" ariaLabel="Amount" style="width: 14rem" />
            <agl-inputnumber [(ngModel)]="amount" [min]="0" [max]="100" inputStyleClass="w-20" ariaLabel="Amount" />
        </div>
    `
})
export class FieldDoc {
    amount = 25;
}
