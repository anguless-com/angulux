import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { StepperModule } from '@anguless/angulux/stepper';

@Component({
    selector: 'agl-stepper-template-doc',
    imports: [ButtonModule, StepperModule],
    template: `
        <div class="card card-block">
            <agl-stepper [value]="1">
                <agl-step-list>
                    @for (step of steps; track step.label) {
                        <agl-step [value]="$index + 1">
                            <ng-template #content let-activateCallback="activateCallback" let-active="active" let-disabled="disabled">
                                <agl-button [icon]="step.icon" [label]="step.label" [rounded]="true" [outlined]="!active" [disabled]="disabled" (onClick)="activateCallback()" />
                            </ng-template>
                        </agl-step>
                    }
                </agl-step-list>
                <agl-step-panels>
                    <agl-step-panel [value]="1">What is in your cart.</agl-step-panel>
                    <agl-step-panel [value]="2">Wrapped, with a card.</agl-step-panel>
                </agl-step-panels>
            </agl-stepper>
        </div>
    `
})
export class TemplateDoc {
    steps = [
        { label: 'Cart', icon: 'pi pi-shopping-cart' },
        { label: 'Gift', icon: 'pi pi-gift' }
    ];
}
