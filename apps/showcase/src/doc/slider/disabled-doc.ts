import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

@Component({
    selector: 'agl-slider-disabled-doc',
    imports: [FormsModule, SliderModule],
    template: `
        <div class="card">
            <agl-slider [(ngModel)]="volume" [disabled]="true" ariaLabel="Volume" style="width: 14rem" />
        </div>
    `
})
export class DisabledDoc {
    volume = 40;
}
