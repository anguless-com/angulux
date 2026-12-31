import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputMaskModule } from '@anguless/angulux/inputmask';

@Component({
    selector: 'agl-inputmask-basic-doc',
    imports: [FormsModule, InputMaskModule],
    template: `
        <div class="card">
            <label for="inputmask-phone">Phone</label>
            <agl-inputmask inputId="inputmask-phone" [(ngModel)]="phone" mask="(999) 999-9999" placeholder="(000) 000-0000" />
        </div>
    `
})
export class BasicDoc {
    phone = '';
}
