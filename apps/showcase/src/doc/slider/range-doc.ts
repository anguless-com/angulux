import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-range-doc',
    imports: [FormsModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="price" [range]="true" [max]="500" [step]="10" startAriaLabel="Lowest price" endAriaLabel="Highest price" style="width: 14rem" />
            <span>{{ price[0] }} to {{ price[1] }}</span>
        </div>
    `
})
export class RangeDoc {
    price = [120, 360];
}
