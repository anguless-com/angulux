import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { BreadcrumbModule } from '@anguless/angulux/breadcrumb';

@Component({
    selector: 'agl-breadcrumb-icons-doc',
    imports: [BreadcrumbModule],
    template: `
        <div class="card card-block">
            <agl-breadcrumb [home]="home" [model]="items" />
        </div>
    `
})
export class IconsDoc {
    home: MenuItem = { label: 'Start', icon: 'pi pi-compass', routerLink: '/' };
    items: MenuItem[] = [{ label: 'Theming', icon: 'pi pi-palette', routerLink: '/theming' }, { label: 'Colors', icon: 'pi pi-sun' }];
}
