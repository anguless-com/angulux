import { Component } from '@angular/core';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { KeyFilterModule } from '@anguless/angulux/keyfilter';

@Component({
    selector: 'agl-keyfilter-names-doc',
    imports: [InputTextModule, KeyFilterModule],
    template: `
        <div class="card">
            <input aglInputText aglKeyFilter="int" aria-label="Whole number" placeholder="Whole number" />
            <input aglInputText aglKeyFilter="money" aria-label="Amount" placeholder="Amount" />
            <input aglInputText aglKeyFilter="alphanum" aria-label="Letters and digits" placeholder="Letters and digits" />
        </div>
    `
})
export class NamesDoc {}
