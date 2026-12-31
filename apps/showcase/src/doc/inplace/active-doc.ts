import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InplaceModule } from '@anguless/angulux/inplace';

@Component({
    selector: 'agl-inplace-active-doc',
    imports: [ButtonModule, InplaceModule],
    template: `
        <div class="card">
            <agl-button [label]="active ? 'Less' : 'More'" severity="secondary" (onClick)="active = !active" />
            <agl-inplace [(active)]="active">
                <ng-template #display>What is in the box?</ng-template>
                <ng-template #content><p>A lamp, its cable and two screws.</p></ng-template>
            </agl-inplace>
        </div>
    `
})
export class ActiveDoc {
    active = false;
}
