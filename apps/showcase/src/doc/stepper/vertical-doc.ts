import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { StepperModule } from '@anguless/angulux/stepper';

@Component({
    selector: 'agl-stepper-vertical-doc',
    imports: [ButtonModule, StepperModule],
    template: `
        <div class="card card-block">
            <agl-stepper [value]="1">
                <agl-step-item [value]="1">
                    <agl-step>Company</agl-step>
                    <agl-step-panel>
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>The name on the invoices.</p>
                            <agl-button label="Next" (onClick)="activateCallback(2)" />
                        </ng-template>
                    </agl-step-panel>
                </agl-step-item>
                <agl-step-item [value]="2">
                    <agl-step>People</agl-step>
                    <agl-step-panel>
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>Who works with you here.</p>
                            <agl-button label="Back" severity="secondary" (onClick)="activateCallback(1)" />
                            <agl-button label="Next" (onClick)="activateCallback(3)" />
                        </ng-template>
                    </agl-step-panel>
                </agl-step-item>
                <agl-step-item [value]="3">
                    <agl-step>Rights</agl-step>
                    <agl-step-panel>
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>What each of them may see and change.</p>
                            <agl-button label="Back" severity="secondary" (onClick)="activateCallback(2)" />
                        </ng-template>
                    </agl-step-panel>
                </agl-step-item>
            </agl-stepper>
        </div>
    `
})
export class VerticalDoc {}
