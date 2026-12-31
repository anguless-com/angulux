import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { StyleClassModule } from '@anguless/angulux/styleclass';

@Component({
    selector: 'agl-styleclass-toggle-doc',
    imports: [ButtonModule, StyleClassModule],
    template: `
        <div class="card">
            <agl-button label="Line through" severity="secondary" aglStyleClass="@next" toggleClass="line-through" />
            <span>Milk, bread, apples</span>
        </div>
    `
})
export class ToggleDoc {}
