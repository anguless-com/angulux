import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { ButtonGroupModule } from '@anguless/angulux/buttongroup';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';

@Component({
    selector: 'agl-buttongroup-split-doc',
    imports: [ButtonGroupModule, ButtonModule, SplitButtonModule],
    template: `
        <div class="card">
            <agl-buttongroup aria-label="Text">
                <agl-button label="Left" severity="secondary" [outlined]="true" />
                <agl-button label="Center" severity="secondary" [outlined]="true" />
                <button aglButton type="button" severity="secondary" [outlined]="true">Right</button>
            </agl-buttongroup>
            <agl-buttongroup aria-label="Order">
                <agl-button label="Print" severity="secondary" />
                <agl-splitbutton label="Save" severity="secondary" [model]="items" />
            </agl-buttongroup>
        </div>
    `
})
export class SplitDoc {
    items = [{ label: 'Save as' }, { label: 'Export' }];
}
