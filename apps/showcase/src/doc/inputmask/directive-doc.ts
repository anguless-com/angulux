import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputMaskModule } from '@anguless/angulux/inputmask';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inputmask-directive-doc',
    imports: [FormsModule, InputMaskModule, InputTextModule],
    template: `
        <div class="card">
            <label for="inputmask-date">Date</label>
            <input id="inputmask-date" aglInputText aglInputMask="99/99/9999" slotChar="dd/mm/yyyy" [(ngModel)]="date" />
        </div>
    `
})
export class DirectiveDoc {
    date = '';
}
