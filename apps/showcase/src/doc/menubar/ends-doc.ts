import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MenubarModule } from '@anguless/angulux/menubar';

@Component({
    selector: 'agl-menubar-ends-doc',
    imports: [InputTextModule, MenubarModule],
    template: `
        <div class="card card-block">
            <agl-menubar ariaLabel="Library" [model]="items">
                <ng-template #start><b style="padding: 0 0.5rem">Library</b></ng-template>
                <ng-template #end><input aglInputText type="search" aria-label="Search" placeholder="Search" style="width: 8rem" /></ng-template>
            </agl-menubar>
        </div>
    `
})
export class EndsDoc {
    items: MenuItem[] = [{ label: 'Books' }, { label: 'Readers', items: [{ label: 'New readers' }, { label: 'All readers' }] }];
}
