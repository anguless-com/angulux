import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { DrawerModule } from '@anguless/angulux/drawer';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-drawer-focus-doc',
    imports: [ButtonModule, DrawerModule, InputTextModule],
    template: `
        <div class="card">
            <agl-button label="Filters" (onClick)="visible.set(true)" />
            <agl-drawer
                ariaLabel="Filters"
                [modal]="false"
                [focusOnShow]="true"
                [focusTrap]="false"
                initialFocus="#drawer-city"
                [visible]="visible()"
                (visibleChange)="visible.set($event)"
            >
                <div style="display: grid; gap: 0.5rem">
                    <label for="drawer-name">Name</label>
                    <input aglInputText id="drawer-name" />
                    <label for="drawer-city">City</label>
                    <input aglInputText id="drawer-city" />
                </div>
            </agl-drawer>
        </div>
    `
})
export class FocusDoc {
    readonly visible = signal(false);
}
