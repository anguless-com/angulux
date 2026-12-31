import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-floatlabel-variants-doc',
    imports: [FloatLabelModule, FormsModule, InputTextModule],
    template: `
        <div class="card">
            <agl-floatlabel variant="over">
                <input aglInputText id="floatlabel-over" [(ngModel)]="over" autocomplete="off" />
                <label for="floatlabel-over">Over</label>
            </agl-floatlabel>
            <agl-floatlabel variant="in">
                <input aglInputText id="floatlabel-in" [(ngModel)]="inside" autocomplete="off" />
                <label for="floatlabel-in">In</label>
            </agl-floatlabel>
            <agl-floatlabel variant="on">
                <input aglInputText id="floatlabel-on" [(ngModel)]="on" autocomplete="off" />
                <label for="floatlabel-on">On</label>
            </agl-floatlabel>
        </div>
    `
})
export class VariantsDoc {
    over = 'Lan Tran';
    inside = 'Lan Tran';
    on = 'Lan Tran';
}
