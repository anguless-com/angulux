import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { BreadcrumbModule } from '@anguless/angulux/breadcrumb';

const HERE = '/lux-breadcrumb';

/**
 * Trails the way applications write them. e2e/invariants-breadcrumb.spec.ts uses them the way a
 * person does. `#address` says where the router is, and `#log` what the application was told.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [BreadcrumbModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
            max-width: 640px;
            padding: 20px;
            background: var(--p-surface-100);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        /* An icon of the application, in place of a font of them. */
        .folder::before {
            content: '▤';
        }
    `,
    template: `
        <main>
            <div style="overflow-wrap: anywhere"><output id="address">{{ address() }}</output> <output id="log">{{ log().join(' ') }}</output></div>

            <agl-breadcrumb id="trail" [home]="home" [model]="trail" homeAriaLabel="Home" />
            <agl-breadcrumb id="urls" [model]="urls" />
            <agl-breadcrumb id="commands" [model]="commands" />
            <agl-breadcrumb id="off" [home]="offHome" [model]="off" homeAriaLabel="Home" />
            <agl-breadcrumb id="hidden" [home]="hiddenHome" [model]="hidden" />
            <agl-breadcrumb id="only" [home]="home" [model]="[]" homeAriaLabel="Home" />
            <agl-breadcrumb id="bare" [home]="{ label: 'Start' }" [model]="[{ label: 'Here' }]" />
            <agl-breadcrumb id="picked" [model]="[{ label: 'All', id: 'all' }, { label: 'Open' }]" (onItemClick)="note('picked', $event.item)" />
            <agl-breadcrumb id="current" [home]="home" [model]="current" homeAriaLabel="Home" />
            <agl-breadcrumb id="parents" [home]="home" [model]="parents" homeAriaLabel="Home" />
            <agl-breadcrumb id="long" [home]="home" [model]="long" homeAriaLabel="Home" />
            <agl-breadcrumb id="slash" [model]="trail">
                <ng-template #separator>/</ng-template>
            </agl-breadcrumb>
            <agl-breadcrumb id="own" [model]="trail">
                <ng-template #item let-item
                    ><b>{{ item.label }}</b></ng-template
                >
            </agl-breadcrumb>
            <div dir="rtl"><agl-breadcrumb id="rtl" [home]="home" [model]="trail" homeAriaLabel="Home" /></div>
        </main>
    `
})
export class LuxBreadcrumb {
    private router = inject(Router);
    address = signal('');
    log = signal<string[]>([]);

    note(name: string, item?: MenuItem) {
        this.log.update((log) => [...log, `${name}:${item?.label}`]);
    }

    home: MenuItem = { routerLink: HERE };
    trail: MenuItem[] = [{ label: 'Orders', routerLink: `${HERE}/orders` }, { label: 'July', icon: 'folder', routerLink: `${HERE}/orders/july`, badge: '3' }, { label: 'Order 1042' }];
    urls: MenuItem[] = [{ label: 'Products', url: `${HERE}#products` }, { label: 'Shoes', url: `${HERE}#shoes` }, { label: 'Runner 4' }];
    commands: MenuItem[] = [{ label: 'Files', command: (e) => this.note('command', e.item) }, { label: 'Photos', command: (e) => this.note('command', e.item) }, { label: '2026' }];
    offHome: MenuItem = { routerLink: `${HERE}/home`, disabled: true, command: () => this.note('off') };
    off: MenuItem[] = [
        { label: 'Closed', routerLink: `${HERE}/closed`, disabled: true, command: () => this.note('off') },
        { label: 'Shut', url: `${HERE}#shut`, disabled: true, command: () => this.note('off') },
        { label: 'Stopped', disabled: true, command: () => this.note('off') },
        { label: 'Here' }
    ];
    hiddenHome: MenuItem = { label: 'Start', visible: false };
    hidden: MenuItem[] = [{ label: 'Unseen', visible: false }, { label: 'First', url: `${HERE}#first` }, { label: 'Unseen', visible: false }, { label: 'Second', url: `${HERE}#second` }, { label: 'Unseen', visible: false }];
    current: MenuItem[] = [{ label: 'Orders', routerLink: `${HERE}/orders` }, { label: 'This page', routerLink: HERE }];
    parents: MenuItem[] = [{ label: 'Orders', routerLink: `${HERE}/orders` }, { label: 'July', routerLink: `${HERE}/orders/july` }];
    long: MenuItem[] = [
        { label: 'Departments of the company', routerLink: `${HERE}/a` },
        { label: 'Customer service', routerLink: `${HERE}/b` },
        { label: 'Contracts and agreements', routerLink: `${HERE}/c` },
        { label: 'Agreement 2026/118 with the supplier of the northern region' }
    ];

    constructor() {
        this.router.events.subscribe(() => this.address.set(this.router.url));
    }
}
