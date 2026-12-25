import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from '@anguless/angulux/checkbox';

@Component({
    selector: 'agl-checkbox-disabled-doc',
    imports: [FormsModule, CheckboxModule],
    template: `
        <div class="card">
            <agl-checkbox [(ngModel)]="unchecked" [binary]="true" [disabled]="true" inputId="disabled-unchecked" />
            <label for="disabled-unchecked">Unchecked</label>
            <agl-checkbox [(ngModel)]="checked" [binary]="true" [disabled]="true" inputId="disabled-checked" />
            <label for="disabled-checked">Checked</label>
        </div>
    `
})
export class DisabledDoc {
    unchecked = false;

    checked = true;
}
