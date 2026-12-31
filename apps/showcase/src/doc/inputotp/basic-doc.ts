import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputOtpModule } from '@anguless/angulux/inputotp';

@Component({
    selector: 'agl-inputotp-basic-doc',
    imports: [FormsModule, InputOtpModule],
    template: `
        <div class="card">
            <agl-inputotp aria-label="Code from the message" [(ngModel)]="code" [length]="6" [integerOnly]="true" />
        </div>
    `
})
export class BasicDoc {
    code = '';
}
