import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { StyleClassModule } from '@anguless/angulux/styleclass';

@Component({
    selector: 'agl-styleclass-menu-doc',
    imports: [ButtonModule, InputTextModule, StyleClassModule],
    template: `
        <div class="card" style="position: relative">
            <agl-button label="Filter" severity="secondary" aglStyleClass="@next" enterFromClass="hidden" leaveToClass="hidden" [hideOnOutsideClick]="true" [hideOnEscape]="true" />
            <div class="hidden" style="position: absolute; top: 100%; z-index: 1; padding: 1rem; background: var(--p-content-background); border: 1px solid var(--p-content-border-color)">
                <input aglInputText aria-label="Name" placeholder="Name" />
            </div>
        </div>
    `
})
export class MenuDoc {}
