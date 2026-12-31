import { Component } from '@angular/core';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputGroupAddonModule } from '@anguless/angulux/inputgroupaddon';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inputgroup-basic-doc',
    imports: [InputGroupModule, InputGroupAddonModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-inputgroup>
                <agl-inputgroup-addon>$</agl-inputgroup-addon>
                <input type="text" inputmode="numeric" aglInputText aria-label="Price in whole dollars" value="120" />
                <agl-inputgroup-addon>.00</agl-inputgroup-addon>
            </agl-inputgroup>
            <agl-inputgroup>
                <agl-inputgroup-addon>https://</agl-inputgroup-addon>
                <input type="text" aglInputText aria-label="Address of the site" placeholder="example.com" />
            </agl-inputgroup>
        </div>
    `
})
export class BasicDoc {}
