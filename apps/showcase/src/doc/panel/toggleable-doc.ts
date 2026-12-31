import { Component, signal } from '@angular/core';
import { PanelModule } from '@anguless/angulux/panel';

@Component({
    selector: 'agl-panel-toggleable-doc',
    imports: [PanelModule],
    template: `
        <div class="card card-block">
            <div style="display: grid; gap: 1rem">
                <agl-panel header="Shipping address" [toggleable]="true">12 Market Street, Springfield.</agl-panel>
                <agl-panel header="Billing address" [toggleable]="true" [collapsed]="closed()" (collapsedChange)="closed.set(!!$event)">The same as the shipping address.</agl-panel>
            </div>
        </div>
    `
})
export class ToggleableDoc {
    closed = signal(true);
}
