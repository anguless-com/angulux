import { Component } from '@angular/core';
import { MegaMenuItem } from '@anguless/angulux/api';
import { MegaMenuModule } from '@anguless/angulux/megamenu';

@Component({
    selector: 'agl-megamenu-basic-doc',
    imports: [MegaMenuModule],
    template: `
        <div class="card card-block">
            <agl-megamenu ariaLabel="Departments" [model]="departments" />
        </div>
    `
})
export class BasicDoc {
    departments: MegaMenuItem[] = [
        {
            label: 'Garden',
            icon: 'pi pi-sun',
            items: [
                [{ label: 'Tools', items: [{ label: 'Rake' }, { label: 'Spade' }] }],
                [{ label: 'Seeds', items: [{ label: 'Peas' }, { label: 'Beans' }] }]
            ]
        },
        { label: 'Kitchen', icon: 'pi pi-home', items: [[{ label: 'Pans', items: [{ label: 'Wok' }, { label: 'Grill' }] }]] }
    ];
}
