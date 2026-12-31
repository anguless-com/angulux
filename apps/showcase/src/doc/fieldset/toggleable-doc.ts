import { Component } from '@angular/core';
import { FieldsetModule } from '@anguless/angulux/fieldset';

@Component({
    selector: 'agl-fieldset-toggleable-doc',
    imports: [FieldsetModule],
    template: `
        <div class="card card-block">
            <agl-fieldset legend="Conditions" [toggleable]="true" [(collapsed)]="collapsed">
                <p>An order can be changed until it is packed. Somebody will call when a part of it is missing.</p>
            </agl-fieldset>
        </div>
    `
})
export class ToggleableDoc {
    collapsed = false;
}
