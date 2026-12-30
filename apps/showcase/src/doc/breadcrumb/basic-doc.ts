import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { BreadcrumbModule } from '@anguless/angulux/breadcrumb';

@Component({
    selector: 'agl-breadcrumb-basic-doc',
    imports: [BreadcrumbModule],
    template: `
        <div class="card card-block">
            <agl-breadcrumb [home]="home" [model]="items" />
        </div>
    `
})
export class BasicDoc {
    home: MenuItem = { routerLink: '/' };
    items: MenuItem[] = [{ label: 'Getting started', routerLink: '/getting-started' }, { label: 'Theming', routerLink: '/theming' }, { label: 'Breadcrumb' }];
}
