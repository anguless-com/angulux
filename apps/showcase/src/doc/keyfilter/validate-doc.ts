import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { KeyFilterModule } from '@anguless/angulux/keyfilter';

@Component({
    selector: 'agl-keyfilter-validate-doc',
    imports: [FormsModule, InputTextModule, KeyFilterModule],
    template: `
        <div class="card">
            <input aglInputText aglKeyFilter="alphanum" [aglValidateOnly]="true" [(ngModel)]="code" #field="ngModel" [invalid]="!!field.invalid" aria-label="Code" aria-describedby="keyfilter-code-help" />
            <span id="keyfilter-code-help">{{ field.invalid ? 'Letters and digits only.' : 'Fits.' }}</span>
        </div>
    `
})
export class ValidateDoc {
    code = 'A-1';
}
