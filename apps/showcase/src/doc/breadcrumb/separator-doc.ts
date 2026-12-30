import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { BreadcrumbModule } from '@anguless/angulux/breadcrumb';

@Component({
    selector: 'agl-breadcrumb-separator-doc',
    imports: [BreadcrumbModule],
    template: `
        <div class="card card-block">
            <agl-breadcrumb [home]="home" [model]="items">
                <ng-template #separator>/</ng-template>
            </agl-breadcrumb>
        </div>
    `
})
export class SeparatorDoc {
    home: MenuItem = { routerLink: '/' };
    items: MenuItem[] = [{ label: 'Theming', routerLink: '/theming' }, { label: 'Colors' }];
}
