import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { MegaMenuItem, MenuItem } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { CarouselModule } from '@anguless/angulux/carousel';
import { ContextMenuModule } from '@anguless/angulux/contextmenu';
import { DialogModule } from '@anguless/angulux/dialog';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MegaMenuModule } from '@anguless/angulux/megamenu';
import { MenubarModule } from '@anguless/angulux/menubar';
import { PanelMenuModule } from '@anguless/angulux/panelmenu';
import { TableModule } from '@anguless/angulux/table';
import { CarouselResponsiveOptions } from '@anguless/angulux/types/carousel';

/**
 * The menus of an application and a carousel, the way applications write them: a bar over the page, panels at its side,
 * a menu of columns, one that opens at the pointer, over rows of a table and in a dialog.
 * e2e/invariants-menus.spec.ts uses it the way a person does. `#model` says what happened.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts). `?dir=rtl` turns the page round.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, CarouselModule, ContextMenuModule, DialogModule, InputTextModule, MegaMenuModule, MenubarModule, PanelMenuModule, TableModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
            max-width: 960px;
            min-height: 1500px;
            align-content: start;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main h1,
        main p {
            margin: 0;
        }
        main h1 {
            font-size: 20px;
        }
        main .card {
            display: grid;
            place-items: center;
            height: 110px;
            margin: 0 4px;
            border: 1px solid var(--p-content-border-color);
            border-radius: 8px;
        }
        main .sides {
            display: flex;
            flex-wrap: wrap;
            gap: 24px;
            align-items: start;
        }
        main .sides > * {
            flex: 1 1 260px;
            min-width: 0;
        }
        main .area {
            display: grid;
            place-items: center;
            height: 120px;
            border: 1px dashed var(--p-content-border-color);
            border-radius: 8px;
        }
        @media (max-width: 600px) {
            main {
                padding: 12px;
            }
        }
    `,
    template: `
        <main [attr.dir]="dir">
            <h1>Menus and a carousel</h1>
            <agl-menubar id="bar" ariaLabel="Main" [model]="bar" breakpoint="600px">
                <ng-template #start><strong style="padding: 0 8px">Shop</strong></ng-template>
                <ng-template #end><input aglInputText aria-label="Search" placeholder="Search" style="width: 120px" /></ng-template>
            </agl-menubar>
            <agl-megamenu id="mega" ariaLabel="Departments" [model]="mega" breakpoint="600px" />
            <div class="sides">
                <agl-panelmenu id="panels" [model]="panels" />
                <div style="display: grid; gap: 24px">
                    <div id="area" class="area" #area role="group" aria-label="Picture" tabindex="0">Right click here</div>
                    <agl-contextmenu [target]="area" [model]="actions" ariaLabel="Picture" breakpoint="600px" />
                    <agl-table id="orders" [value]="orders" dataKey="id" [contextMenu]="rowMenu" [(contextMenuSelection)]="order">
                        <ng-template #header
                            ><tr>
                                <th>Order</th>
                                <th>From</th>
                            </tr></ng-template
                        >
                        <ng-template #body let-row
                            ><tr [aglContextMenuRow]="row">
                                <td>{{ row.id }}</td>
                                <td>{{ row.from }}</td>
                            </tr></ng-template
                        >
                    </agl-table>
                    <agl-contextmenu #rowMenu [model]="rows" ariaLabel="Order" />
                </div>
            </div>
            <div id="nested"><agl-button label="Files" severity="secondary" (onClick)="files.set(true)" /></div>
            <agl-dialog header="Files" [visible]="files()" (visibleChange)="files.set($event)" [modal]="true" [style]="{ width: '320px' }">
                <div id="file" #file class="area" style="height: 80px">report.pdf</div>
                <agl-contextmenu [target]="file" [model]="actions" ariaLabel="File" />
            </agl-dialog>
            <agl-carousel id="products" aria-label="Products" [value]="products" [numVisible]="3" [numScroll]="3" [responsiveOptions]="sizes" (onPage)="note('page ' + $event.page)">
                <ng-template #item let-product
                    ><div class="card">
                        <a [href]="'#' + product">{{ product }}</a>
                    </div></ng-template
                >
            </agl-carousel>
            <div class="sides">
                <agl-carousel id="round" aria-label="Offers" [value]="products" [circular]="true" [numVisible]="1" [numScroll]="1">
                    <ng-template #item let-product
                        ><div class="card">{{ product }}</div></ng-template
                    >
                </agl-carousel>
                <agl-carousel id="down" aria-label="News" [value]="products" orientation="vertical" verticalViewPortHeight="240px" [numVisible]="2" [numScroll]="1">
                    <ng-template #item let-product
                        ><div class="card">{{ product }}</div></ng-template
                    >
                </agl-carousel>
            </div>
            <pre id="model">{{ model() }}</pre>
        </main>
    `
})
export class LuxMenus {
    readonly dir = new URLSearchParams(location.search).get('dir') === 'rtl' ? 'rtl' : 'ltr';

    readonly events = signal<string[]>([]);

    readonly files = signal(false);

    readonly model = computed(() => JSON.stringify({ files: this.files(), events: this.events() }));

    note(event: string): void {
        this.events.update((events) => [...events, event]);
    }

    private item(label: string, rest: MenuItem = {}): MenuItem {
        return { label, command: () => this.note(label), ...rest };
    }

    readonly bar: MenuItem[] = [
        this.item('Home', { icon: 'pi pi-home' }),
        {
            label: 'Products',
            icon: 'pi pi-box',
            items: [this.item('New', { icon: 'pi pi-plus', badge: '3' }), { separator: true }, { label: 'Export', items: [this.item('Spreadsheet'), { label: 'Document', items: [this.item('With pictures'), this.item('Text only')] }] }, this.item('Archive', { disabled: true })]
        },
        { label: 'People', items: [this.item('Customers'), this.item('Suppliers')] },
        this.item('Help', { url: '#help' })
    ];

    readonly mega: MegaMenuItem[] = [
        {
            label: 'Garden',
            icon: 'pi pi-sun',
            items: [
                [
                    { label: 'Tools', items: [this.item('Rake'), this.item('Spade')] },
                    { label: 'Pots', items: [this.item('Clay')] }
                ],
                [{ label: 'Seeds', items: [this.item('Peas'), this.item('Beans'), this.item('Carrots')] }]
            ]
        },
        { label: 'Kitchen', items: [[{ label: 'Pans', items: [this.item('Wok'), this.item('Grill')] }]] },
        { label: 'Contact', command: () => this.note('Contact') }
    ];

    readonly panels: MenuItem[] = [
        this.item('Overview', { icon: 'pi pi-chart-bar', url: '#overview' }),
        {
            label: 'Mail',
            icon: 'pi pi-envelope',
            expanded: true,
            items: [this.item('Inbox', { badge: '12' }), { label: 'Folders', items: [this.item('Work'), this.item('Travel')] }, { separator: true }, this.item('Trash', { disabled: true }), this.item('Sent')]
        },
        { label: 'Settings', icon: 'pi pi-cog', items: [this.item('Profile'), this.item('Security')] },
        { label: 'Billing', icon: 'pi pi-credit-card', disabled: true, items: [this.item('Invoices')] }
    ];

    readonly actions: MenuItem[] = [this.item('Copy', { icon: 'pi pi-copy' }), this.item('Rename', { icon: 'pi pi-pencil', disabled: true }), { separator: true }, { label: 'Share', icon: 'pi pi-share-alt', items: [this.item('By mail'), this.item('As a link')] }];

    readonly orders = [
        { id: 'A-1', from: 'An' },
        { id: 'A-2', from: 'Binh' },
        { id: 'A-3', from: 'Chi' }
    ];

    order: { id: string } | null = null;

    readonly rows: MenuItem[] = [{ label: 'Open', command: () => this.note(`open ${this.order?.id}`) }, { label: 'Delete', command: () => this.note(`delete ${this.order?.id}`) }];

    readonly products = ['Apple', 'Bread', 'Cheese', 'Dates', 'Eggs', 'Flour', 'Grapes', 'Honey'];

    readonly sizes: CarouselResponsiveOptions[] = [
        { breakpoint: '800px', numVisible: 2, numScroll: 2 },
        { breakpoint: '500px', numVisible: 1, numScroll: 1 }
    ];
}
