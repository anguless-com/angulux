import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { OverlayBadgeModule } from '@anguless/angulux/overlaybadge';

@Component({
    selector: 'agl-overlaybadge-button-doc',
    imports: [ButtonModule, OverlayBadgeModule],
    template: `
        <div class="card">
            <agl-overlaybadge value="4" severity="danger" badgeSize="small" [badgeDisabled]="read">
                <agl-button icon="pi pi-bell" severity="secondary" [ariaLabel]="read ? 'Messages' : 'Messages, 4 new'" (onClick)="read = true" />
            </agl-overlaybadge>
        </div>
    `
})
export class ButtonDoc {
    read = false;
}
