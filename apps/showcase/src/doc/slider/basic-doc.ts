import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-basic-doc',
    imports: [FormsModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="volume" ariaLabel="Volume" style="width: 14rem" />
            <span>{{ volume }}</span>
        </div>
    `
})
export class BasicDoc {
    volume = 40;
}
