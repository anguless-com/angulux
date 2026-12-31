import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputOtpModule } from '@anguless/angulux/inputotp';

@Component({
    selector: 'agl-inputotp-sizes-doc',
    imports: [FormsModule, InputOtpModule],
    template: `
        <div class="card">
            <agl-inputotp aria-label="Small code" [(ngModel)]="small" size="small" />
            <agl-inputotp aria-label="Code" [(ngModel)]="normal" />
            <agl-inputotp aria-label="Large code" [(ngModel)]="large" size="large" />
        </div>
    `
})
export class SizesDoc {
    small = '12';
    normal = '12';
    large = '12';
}
