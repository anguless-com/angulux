import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KnobModule } from '@anguless/angulux/knob';

@Component({
    selector: 'agl-knob-range-doc',
    imports: [FormsModule, KnobModule],
    template: `
        <div class="card">
            <agl-knob ariaLabel="Temperature" [(ngModel)]="temperature" [min]="-20" [max]="40" [step]="5" valueTemplate="{value}°" />
            <agl-knob ariaLabel="Share" [(ngModel)]="share" [min]="0" [max]="1" [step]="0.1" [size]="140" [strokeWidth]="8" />
        </div>
    `
})
export class RangeDoc {
    temperature = 15;
    share = 0.4;
}
