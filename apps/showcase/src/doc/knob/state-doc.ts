import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KnobModule } from '@anguless/angulux/knob';

@Component({
    selector: 'agl-knob-state-doc',
    imports: [FormsModule, KnobModule],
    template: `
        <div class="card">
            <agl-knob ariaLabel="Battery" [ngModel]="80" [readonly]="true" valueTemplate="{value}%" />
            <agl-knob ariaLabel="Bass" [ngModel]="30" [disabled]="true" />
        </div>
    `
})
export class StateDoc {}
