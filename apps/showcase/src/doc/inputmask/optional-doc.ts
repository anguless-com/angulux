import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputMaskModule } from '@anguless/angulux/inputmask';

@Component({
    selector: 'agl-inputmask-optional-doc',
    imports: [FormsModule, InputMaskModule],
    template: `
        <div class="card">
            <label for="inputmask-extension">Phone with an extension</label>
            <agl-inputmask inputId="inputmask-extension" [(ngModel)]="phone" mask="999-9999? x999" slotChar="·" />
        </div>
    `
})
export class OptionalDoc {
    phone = '';
}
