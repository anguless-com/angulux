import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';

@Component({
    selector: 'agl-toggleswitch-disabled-doc',
    imports: [FormsModule, ToggleSwitchModule],
    template: `
        <div class="card">
            <agl-toggleSwitch [(ngModel)]="off" [disabled]="true" ariaLabel="Off and disabled" />
            <agl-toggleSwitch [(ngModel)]="on" [disabled]="true" ariaLabel="On and disabled" />
        </div>
    `
})
export class DisabledDoc {
    off = false;

    on = true;
}
