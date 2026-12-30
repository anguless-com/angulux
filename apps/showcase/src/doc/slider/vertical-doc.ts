import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-vertical-doc',
    imports: [FormsModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="level" orientation="vertical" ariaLabel="Level" style="height: 10rem" />
            <agl-slider [(ngModel)]="span" [range]="true" orientation="vertical" startAriaLabel="Lowest level" endAriaLabel="Highest level" style="height: 10rem" />
        </div>
    `
})
export class VerticalDoc {
    level = 60;

    span = [20, 80];
}
