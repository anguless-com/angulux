import { Component } from '@angular/core';
import { FieldsetModule } from '@anguless/angulux/fieldset';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-fieldset-basic-doc',
    imports: [FieldsetModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-fieldset legend="Delivery address">
                <input aglInputText aria-label="Street" placeholder="Street" />
                <input aglInputText aria-label="City" placeholder="City" />
            </agl-fieldset>
        </div>
    `
})
export class BasicDoc {}
