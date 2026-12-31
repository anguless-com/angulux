import { Component } from '@angular/core';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputGroupAddonModule } from '@anguless/angulux/inputgroupaddon';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inputgroupaddon-basic-doc',
    imports: [InputGroupModule, InputGroupAddonModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-inputgroup>
                <agl-inputgroup-addon><i class="pi pi-user"></i></agl-inputgroup-addon>
                <input type="text" aglInputText aria-label="User name" placeholder="User name" />
            </agl-inputgroup>
            <agl-inputgroup>
                <input type="text" inputmode="numeric" aglInputText aria-label="Weight in kilograms" value="12" />
                <agl-inputgroup-addon>kg</agl-inputgroup-addon>
            </agl-inputgroup>
        </div>
    `
})
export class BasicDoc {}
