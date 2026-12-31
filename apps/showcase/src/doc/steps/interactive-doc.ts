import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { StepsModule } from '@anguless/angulux/steps';

@Component({
    selector: 'agl-steps-interactive-doc',
    imports: [StepsModule],
    template: `
        <div class="card card-block">
            <agl-steps ariaLabel="Order, step by step" [model]="steps" [readonly]="false" [(activeIndex)]="active" />
            <p>{{ steps[active].label }}</p>
        </div>
    `
})
export class InteractiveDoc {
    active = 0;
    steps: MenuItem[] = [{ label: 'Address' }, { label: 'Payment' }, { label: 'Check' }];
}
