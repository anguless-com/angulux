import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-step-doc',
    imports: [FormsModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="rating" [min]="1" [max]="5" [step]="0.5" ariaLabel="Rating" style="width: 14rem" />
            <span>{{ rating }}</span>
        </div>
    `
})
export class StepDoc {
    rating = 3.5;
}
