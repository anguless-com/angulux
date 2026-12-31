import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { StepperModule } from '@anguless/angulux/stepper';

@Component({
    selector: 'agl-stepper-basic-doc',
    imports: [ButtonModule, StepperModule],
    template: `
        <div class="card card-block">
            <agl-stepper [value]="1">
                <agl-step-list>
                    <agl-step [value]="1">Your details</agl-step>
                    <agl-step [value]="2">Delivery</agl-step>
                    <agl-step [value]="3">Payment</agl-step>
                </agl-step-list>
                <agl-step-panels>
                    <agl-step-panel [value]="1">
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>Your name, and where we can reach you.</p>
                            <agl-button label="Next" (onClick)="activateCallback(2)" />
                        </ng-template>
                    </agl-step-panel>
                    <agl-step-panel [value]="2">
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>The address the order goes to.</p>
                            <agl-button label="Back" severity="secondary" (onClick)="activateCallback(1)" />
                            <agl-button label="Next" (onClick)="activateCallback(3)" />
                        </ng-template>
                    </agl-step-panel>
                    <agl-step-panel [value]="3">
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>By card, or when the order arrives.</p>
                            <agl-button label="Back" severity="secondary" (onClick)="activateCallback(2)" />
                        </ng-template>
                    </agl-step-panel>
                </agl-step-panels>
            </agl-stepper>
        </div>
    `
})
export class BasicDoc {}
