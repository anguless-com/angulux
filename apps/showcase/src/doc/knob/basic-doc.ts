import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KnobModule } from '@anguless/angulux/knob';

@Component({
    selector: 'agl-knob-basic-doc',
    imports: [FormsModule, KnobModule],
    template: `
        <div class="card">
            <agl-knob ariaLabel="Volume" [(ngModel)]="volume" />
        </div>
    `
})
export class BasicDoc {
    volume = 40;
}
