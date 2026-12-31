import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { MenubarModule } from '@anguless/angulux/menubar';

@Component({
    selector: 'agl-menubar-basic-doc',
    imports: [MenubarModule],
    template: `
        <div class="card card-block">
            <agl-menubar ariaLabel="Shop" [model]="items" />
        </div>
    `
})
export class BasicDoc {
    items: MenuItem[] = [
        { label: 'Home', icon: 'pi pi-home' },
        {
            label: 'Products',
            icon: 'pi pi-box',
            items: [
                { label: 'New', icon: 'pi pi-plus' },
                { separator: true },
                { label: 'Export', items: [{ label: 'Spreadsheet' }, { label: 'Document' }] }
            ]
        },
        { label: 'Help', icon: 'pi pi-question-circle' }
    ];
}
