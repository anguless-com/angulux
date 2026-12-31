import { Component, signal } from '@angular/core';
import { BlockUIModule } from '@anguless/angulux/blockui';
import { ButtonModule } from '@anguless/angulux/button';
import { ProgressSpinnerModule } from '@anguless/angulux/progressspinner';

@Component({
    selector: 'agl-blockui-page-doc',
    imports: [BlockUIModule, ButtonModule, ProgressSpinnerModule],
    template: `
        <div class="card">
            <agl-button label="Block the page for two seconds" severity="secondary" (onClick)="block()" />
            <agl-blockui [blocked]="blocked()">
                <agl-progressspinner ariaLabel="Please wait" />
            </agl-blockui>
        </div>
    `
})
export class PageDoc {
    blocked = signal(false);

    block() {
        this.blocked.set(true);
        setTimeout(() => this.blocked.set(false), 2000);
    }
}
