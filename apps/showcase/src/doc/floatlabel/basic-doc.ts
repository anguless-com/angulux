import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-floatlabel-basic-doc',
    imports: [FloatLabelModule, FormsModule, InputTextModule],
    template: `
        <div class="card">
            <agl-floatlabel>
                <input aglInputText id="floatlabel-name" [(ngModel)]="name" autocomplete="off" />
                <label for="floatlabel-name">Name</label>
            </agl-floatlabel>
        </div>
    `
})
export class BasicDoc {
    name = '';
}
