import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputGroupAddonModule } from '@anguless/angulux/inputgroupaddon';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inputgroupaddon-control-doc',
    imports: [ButtonModule, CheckboxModule, FormsModule, InputGroupModule, InputGroupAddonModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-inputgroup>
                <agl-inputgroup-addon><agl-checkbox [(ngModel)]="limited" [binary]="true" ariaLabel="Use a limit" /></agl-inputgroup-addon>
                <input type="text" inputmode="numeric" aglInputText aria-label="Limit" value="500" [disabled]="!limited()" />
            </agl-inputgroup>
            <agl-inputgroup>
                <input [type]="shown() ? 'text' : 'password'" aglInputText aria-label="Key" value="a8f3-22c1" readonly />
                <agl-inputgroup-addon><agl-button [icon]="shown() ? 'pi pi-eye-slash' : 'pi pi-eye'" [ariaLabel]="shown() ? 'Hide the key' : 'Show the key'" severity="secondary" [text]="true" (onClick)="shown.set(!shown())" /></agl-inputgroup-addon>
            </agl-inputgroup>
        </div>
    `
})
export class ControlDoc {
    limited = signal(true);
    shown = signal(false);
}
