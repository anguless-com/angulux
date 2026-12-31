import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputOtpModule } from '@anguless/angulux/inputotp';

@Component({
    selector: 'agl-inputotp-mask-doc',
    imports: [FormsModule, InputOtpModule],
    template: `
        <div class="card">
            <agl-inputotp aria-label="PIN" [(ngModel)]="pin" [mask]="true" [integerOnly]="true" />
        </div>
    `
})
export class MaskDoc {
    pin = '1234';
}
