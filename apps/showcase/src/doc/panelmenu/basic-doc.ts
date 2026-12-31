import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { PanelMenuModule } from '@anguless/angulux/panelmenu';

@Component({
    selector: 'agl-panelmenu-basic-doc',
    imports: [PanelMenuModule],
    template: `
        <div class="card">
            <agl-panelmenu [model]="items" [multiple]="true" [style]="{ width: '18rem' }" />
        </div>
    `
})
export class BasicDoc {
    items: MenuItem[] = [
        {
            label: 'Mail',
            icon: 'pi pi-envelope',
            expanded: true,
            items: [{ label: 'Inbox', badge: '12' }, { label: 'Folders', items: [{ label: 'Work' }, { label: 'Travel' }] }]
        },
        { label: 'Settings', icon: 'pi pi-cog', items: [{ label: 'Profile' }, { label: 'Security' }] }
    ];
}
