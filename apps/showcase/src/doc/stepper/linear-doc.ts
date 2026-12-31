import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { StepperModule } from '@anguless/angulux/stepper';

@Component({
    selector: 'agl-stepper-linear-doc',
    imports: [ButtonModule, CheckboxModule, FormsModule, StepperModule],
    template: `
        <div class="card card-block">
            <agl-stepper [value]="1" [linear]="true">
                <agl-step-list>
                    <agl-step [value]="1">Terms</agl-step>
                    <agl-step [value]="2">Account</agl-step>
                    <agl-step [value]="3">Done</agl-step>
                </agl-step-list>
                <agl-step-panels>
                    <agl-step-panel [value]="1">
                        <ng-template #content let-activateCallback="activateCallback">
                            <div>
                                <agl-checkbox inputId="stepper-terms" [binary]="true" [(ngModel)]="agreed" />
                                <label for="stepper-terms"> I agree to the terms</label>
                            </div>
                            <agl-button label="Next" [disabled]="!agreed" (onClick)="activateCallback(2)" />
                        </ng-template>
                    </agl-step-panel>
                    <agl-step-panel [value]="2">
                        <ng-template #content let-activateCallback="activateCallback">
                            <p>The account is made when you go on.</p>
                            <agl-button label="Back" severity="secondary" (onClick)="activateCallback(1)" />
                            <agl-button label="Next" (onClick)="activateCallback(3)" />
                        </ng-template>
                    </agl-step-panel>
                    <agl-step-panel [value]="3">Your account is ready.</agl-step-panel>
                </agl-step-panels>
            </agl-stepper>
        </div>
    `
})
export class LinearDoc {
    agreed = false;
}
