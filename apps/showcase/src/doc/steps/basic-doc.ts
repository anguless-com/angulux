import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { StepsModule } from '@anguless/angulux/steps';

@Component({
    selector: 'agl-steps-basic-doc',
    imports: [StepsModule],
    template: `
        <div class="card card-block">
            <agl-steps ariaLabel="Your order" [model]="steps" [activeIndex]="1" />
        </div>
    `
})
export class BasicDoc {
    steps: MenuItem[] = [{ label: 'Address' }, { label: 'Payment' }, { label: 'Check' }];
}
