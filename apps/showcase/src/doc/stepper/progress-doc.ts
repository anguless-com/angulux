import { Component } from '@angular/core';
import { StepperModule } from '@anguless/angulux/stepper';

@Component({
    selector: 'agl-stepper-progress-doc',
    imports: [StepperModule],
    template: `
        <div class="card card-block">
            <agl-stepper [value]="2" [linear]="true" aria-label="Order 1042">
                <agl-step-list>
                    <agl-step [value]="1">Ordered</agl-step>
                    <agl-step [value]="2">On its way</agl-step>
                    <agl-step [value]="3">Delivered</agl-step>
                </agl-step-list>
            </agl-stepper>
        </div>
    `
})
export class ProgressDoc {}
