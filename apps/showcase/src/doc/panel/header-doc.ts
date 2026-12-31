import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { PanelModule } from '@anguless/angulux/panel';

@Component({
    selector: 'agl-panel-header-doc',
    imports: [ButtonModule, PanelModule],
    template: `
        <div class="card card-block">
            <agl-panel header="Notifications" [toggleable]="true" toggler="header">
                <ng-template #icons>
                    <agl-button icon="pi pi-refresh" ariaLabel="Refresh" severity="secondary" [text]="true" [rounded]="true" (onClick)="refreshed.set(refreshed() + 1)" />
                </ng-template>
                Refreshed {{ refreshed() }} times.
            </agl-panel>
        </div>
    `
})
export class HeaderDoc {
    refreshed = signal(0);
}
