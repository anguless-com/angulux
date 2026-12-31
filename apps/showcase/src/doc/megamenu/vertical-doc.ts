import { Component } from '@angular/core';
import { MegaMenuItem } from '@anguless/angulux/api';
import { MegaMenuModule } from '@anguless/angulux/megamenu';

@Component({
    selector: 'agl-megamenu-vertical-doc',
    imports: [MegaMenuModule],
    template: `
        <div class="card card-block">
            <agl-megamenu ariaLabel="Shelves" orientation="vertical" [model]="shelves" />
        </div>
    `
})
export class VerticalDoc {
    shelves: MegaMenuItem[] = [
        { label: 'Books', items: [[{ label: 'Stories', items: [{ label: 'Short' }, { label: 'Long' }] }]] },
        { label: 'Music', items: [[{ label: 'Records', items: [{ label: 'New' }, { label: 'Used' }] }]] }
    ];
}
