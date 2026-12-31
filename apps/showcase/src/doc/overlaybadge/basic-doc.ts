import { Component } from '@angular/core';
import { AvatarModule } from '@anguless/angulux/avatar';
import { OverlayBadgeModule } from '@anguless/angulux/overlaybadge';

@Component({
    selector: 'agl-overlaybadge-basic-doc',
    imports: [AvatarModule, OverlayBadgeModule],
    template: `
        <div class="card">
            <agl-overlaybadge value="2">
                <agl-avatar label="L" size="large" />
            </agl-overlaybadge>
            <agl-overlaybadge value="12" severity="danger">
                <agl-avatar label="M" size="large" />
            </agl-overlaybadge>
            <agl-overlaybadge severity="success">
                <agl-avatar label="T" size="large" />
            </agl-overlaybadge>
        </div>
    `
})
export class BasicDoc {}
