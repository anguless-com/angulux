import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inputgroup-button-doc',
    imports: [ButtonModule, InputGroupModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-inputgroup>
                <input type="text" aglInputText aria-label="Search the orders" placeholder="Order or customer" />
                <agl-button label="Search" />
            </agl-inputgroup>
            <agl-inputgroup>
                <input type="text" aglInputText aria-label="File" value="report.pdf" />
                <agl-button icon="pi pi-download" ariaLabel="Download" severity="secondary" />
                <agl-button icon="pi pi-trash" ariaLabel="Delete" severity="danger" />
            </agl-inputgroup>
        </div>
    `
})
export class ButtonDoc {}
