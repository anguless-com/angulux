import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClassNamesModule } from '@anguless/angulux/classnames';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';

@Component({
    selector: 'agl-classnames-basic-doc',
    imports: [ClassNamesModule, FormsModule, ToggleButtonModule],
    template: `
        <div class="card">
            <agl-togglebutton [(ngModel)]="late" onLabel="Late" offLabel="In time" />
            <span [aglClass]="['delivery', { 'delivery-late': late }]" style="padding: 0.5rem 1rem" [style.font-weight]="late ? 700 : 400">Delivery on Friday</span>
        </div>
    `
})
export class BasicDoc {
    late = false;
}
