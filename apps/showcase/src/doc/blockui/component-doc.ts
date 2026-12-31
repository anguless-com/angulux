import { Component, signal } from '@angular/core';
import { BlockUIModule } from '@anguless/angulux/blockui';
import { ButtonModule } from '@anguless/angulux/button';
import { PanelModule } from '@anguless/angulux/panel';

@Component({
    selector: 'agl-blockui-component-doc',
    imports: [BlockUIModule, ButtonModule, PanelModule],
    template: `
        <div class="card card-block">
            <agl-panel #orders header="Orders">
                <p>Three orders are waiting.</p>
                <agl-button label="Send them" (onClick)="send()" />
            </agl-panel>
            <agl-blockui [target]="orders" [blocked]="sending()">Sending</agl-blockui>
        </div>
    `
})
export class ComponentDoc {
    sending = signal(false);

    send() {
        this.sending.set(true);
        setTimeout(() => this.sending.set(false), 2000);
    }
}
