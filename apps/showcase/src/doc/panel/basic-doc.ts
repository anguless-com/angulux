import { Component } from '@angular/core';
import { PanelModule } from '@anguless/angulux/panel';

@Component({
    selector: 'agl-panel-basic-doc',
    imports: [PanelModule],
    template: `
        <div class="card card-block">
            <agl-panel header="Delivery">Orders placed before 3 pm leave the same day. You get a message when the parcel is on its way.</agl-panel>
        </div>
    `
})
export class BasicDoc {}
