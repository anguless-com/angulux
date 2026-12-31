import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { PanelModule } from '@anguless/angulux/panel';

@Component({
    selector: 'agl-panel-template-doc',
    imports: [ButtonModule, PanelModule],
    template: `
        <div class="card card-block">
            <agl-panel [toggleable]="true">
                <ng-template #header>
                    <h3>Invoice 1042</h3>
                </ng-template>
                Three items, 128.00 in all. Due in 14 days.
                <ng-template #footer>
                    <agl-button label="Download" icon="pi pi-download" severity="secondary" />
                </ng-template>
            </agl-panel>
        </div>
    `
})
export class TemplateDoc {}
