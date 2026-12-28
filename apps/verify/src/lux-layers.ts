import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem, MessageService } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { DrawerModule } from '@anguless/angulux/drawer';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { MenuModule } from '@anguless/angulux/menu';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PopoverModule } from '@anguless/angulux/popover';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { ToastModule } from '@anguless/angulux/toast';
import { TooltipModule } from '@anguless/angulux/tooltip';

/**
 * The layers that float above a page, one per `?view=`, for measuring the shape of a preset where
 * lux-shape.ts cannot: a modal dialog, the list of a select, a popup menu, a popover, a tooltip, a
 * toast, a drawer and the panel of a date picker. e2e/lux-layers.spec.ts opens each one and reads
 * its corners and its shadow.
 *
 * `on-card` and `in-dialog` put the layers where they are hardest to tell from what is under them:
 * over a card full of rows, and over a dialog. In Lux all of these have the same fill, so a shadow
 * and a hairline are what tells them apart (e2e/invariants-lux-states.spec.ts).
 *
 * One layer per page load, because most of them close when another opens. `?preset=` names the
 * preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ButtonModule, DatePickerModule, DialogModule, DrawerModule, InputTextModule, MenuModule, MultiSelectModule, PopoverModule, SelectModule, TableModule, ToastModule, TooltipModule],
    providers: [MessageService],
    styles: `
        main {
            box-sizing: border-box;
            width: 560px;
            min-height: 100vh;
            padding: 20px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
        .field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 16px;
        }
        .field label {
            font-size: 0.875rem;
            font-weight: 500;
        }
        .field input,
        agl-select,
        agl-multiselect {
            width: 100%;
        }
        .sheet {
            padding: 16px;
            border: 1px solid var(--p-content-border-color);
            border-radius: 8px;
            background: var(--p-content-background);
        }
        .tools {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;
        }
        .tools agl-select {
            width: 12rem;
        }
        .row {
            display: grid;
            grid-template-columns: 6rem 1fr auto;
            padding: 10px 0;
            border-top: 1px solid var(--p-content-border-color);
            font-size: 0.875rem;
        }
    `,
    template: `
        <main>
            @switch (view) {
                @case ('dialog') {
                    <agl-dialog header="Delete this account?" [(visible)]="dialogShown" [modal]="true" [style]="{ width: '26rem' }">
                        <p style="margin: 0 0 16px">Invoices and order history are removed with it. This cannot be undone.</p>
                        <div class="field">
                            <label for="confirm">Type the account name to confirm</label>
                            <input id="confirm" aglInputText [(ngModel)]="confirm" />
                        </div>
                        <ng-template #footer>
                            <agl-button label="Cancel" severity="secondary" [outlined]="true" />
                            <agl-button label="Delete" severity="danger" />
                        </ng-template>
                    </agl-dialog>
                }
                @case ('select') {
                    <div class="field">
                        <label for="city">City</label>
                        <agl-select inputId="city" [(ngModel)]="city" [options]="cities" optionLabel="name" placeholder="Select a city" />
                    </div>
                }
                @case ('lists') {
                    <div class="field">
                        <agl-select id="one" ariaLabel="City" [(ngModel)]="city" [options]="cities" optionLabel="name" />
                    </div>
                    <div class="field">
                        <agl-select id="filtered" ariaLabel="City, with a filter" appendTo="body" [filter]="true" filterBy="name" [(ngModel)]="city" [options]="cities" optionLabel="name" />
                    </div>
                    <div class="field">
                        <agl-multiselect id="many" ariaLabel="Cities" appendTo="body" [(ngModel)]="chosen" [options]="cities" optionLabel="name" />
                    </div>
                }
                @case ('filter') {
                    <agl-table [value]="cities">
                        <ng-template #header>
                            <tr>
                                <th>City</th>
                            </tr>
                            <tr>
                                <th><agl-columnFilter field="name" type="text" display="row" ariaLabel="Filter by city" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-city>
                            <tr>
                                <td>{{ city.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                }
                @case ('rules') {
                    <agl-table [value]="cities">
                        <ng-template #header>
                            <tr>
                                <th>City <agl-columnFilter field="name" type="text" display="menu" ariaLabel="Filter by city" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-city>
                            <tr>
                                <td>{{ city.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                }
                @case ('menu') {
                    <agl-button id="open" label="Actions" severity="secondary" (onClick)="menu.toggle($event)" />
                    <agl-menu #menu [model]="items" [popup]="true" />
                }
                @case ('popover') {
                    <agl-button id="open" label="Share" severity="secondary" (onClick)="popover.toggle($event)" />
                    <agl-popover #popover>
                        <div class="field" style="width: 16rem; margin: 0">
                            <label for="link">Anyone with this link can view</label>
                            <input id="link" aglInputText [(ngModel)]="link" />
                        </div>
                    </agl-popover>
                }
                @case ('tooltip') {
                    <agl-button id="open" label="Archive" severity="secondary" aglTooltip="Moves the order out of the list" tooltipPosition="bottom" />
                }
                @case ('toast') {
                    <agl-toast />
                    <agl-button id="open" label="Save" (onClick)="showToasts()" />
                }
                @case ('drawer') {
                    <agl-drawer header="Filters" [visible]="true" [position]="side" [fullScreen]="full">
                        <div class="field">
                            <label for="customer">Customer</label>
                            <input id="customer" aglInputText [(ngModel)]="confirm" />
                        </div>
                        <agl-button label="Apply" />
                    </agl-drawer>
                }
                @case ('datepicker') {
                    <div class="field">
                        <label for="due">Due date</label>
                        <agl-datePicker inputId="due" [(ngModel)]="due" />
                    </div>
                }
                @case ('on-card') {
                    <section class="sheet">
                        <div class="tools">
                            <agl-select ariaLabel="City" [(ngModel)]="city" [options]="cities" optionLabel="name" />
                            <agl-button id="menu-open" label="Actions" severity="secondary" (onClick)="cardMenu.toggle($event)" />
                            <agl-button id="popover-open" label="Share" severity="secondary" (onClick)="cardPopover.toggle($event)" />
                        </div>
                        @for (order of orders; track order.id) {
                            <div class="row">
                                <span>{{ order.id }}</span><span>{{ order.customer }}</span
                                ><span>{{ order.total }}</span>
                            </div>
                        }
                    </section>
                    <agl-menu #cardMenu [model]="items" [popup]="true" />
                    <agl-popover #cardPopover><p style="width: 12rem; margin: 0">Anyone with the link can view this list.</p></agl-popover>
                }
                @case ('in-dialog') {
                    <agl-dialog header="Edit order" [(visible)]="dialogShown" [modal]="true" [style]="{ width: '26rem' }">
                        <div class="field">
                            <label for="ship">Ship to</label>
                            <agl-select inputId="ship" appendTo="body" [(ngModel)]="city" [options]="cities" optionLabel="name" />
                        </div>
                        <div class="field">
                            <label for="by">Deliver by</label>
                            <agl-datePicker inputId="by" appendTo="body" [(ngModel)]="due" />
                        </div>
                        <p style="margin: 0 0 16px">The customer is told by email when the date changes.</p>
                        <p style="margin: 0 0 16px">Invoices already sent keep the old address, and a new one is made for what is left of the order.</p>
                        <ng-template #footer>
                            <agl-button label="Cancel" severity="secondary" [outlined]="true" />
                            <agl-button label="Save" />
                        </ng-template>
                    </agl-dialog>
                }
            }
        </main>
    `
})
export class LuxLayers {
    private readonly messages = inject(MessageService);

    readonly view = new URLSearchParams(location.search).get('view') ?? 'dialog';
    /** Where the drawer comes from: `?side=`, or the whole screen (e2e/invariants-drawer-edges.spec.ts). */
    private readonly asked = new URLSearchParams(location.search).get('side') ?? 'left';
    readonly full = this.asked === 'full';
    readonly side = this.full ? 'left' : (this.asked as 'left' | 'right' | 'top' | 'bottom');
    dialogShown = true;
    confirm = '';
    link = 'https://example.com/orders/A-1042';
    cities = [{ name: 'Hanoi' }, { name: 'Da Nang' }, { name: 'Ho Chi Minh City' }, { name: 'Hai Phong' }, { name: 'Can Tho' }];
    city: { name: string } | undefined = this.cities[1];
    chosen = [this.cities[1]];
    due = new Date(2026, 10, 24);
    orders = ['Ada Quinn', 'Ben Ortiz', 'Cara Moss', 'Dev Patel', 'Elsa Lind', 'Finn Reyes', 'Gia Romano', 'Hugo Blanc'].map((customer, i) => ({ id: `A-${1042 + i}`, customer, total: `$${(i + 3) * 118}.00` }));
    items: MenuItem[] = [
        {
            label: 'Order',
            items: [{ label: 'Duplicate' }, { label: 'Export as PDF' }, { label: 'Send to customer' }]
        },
        {
            label: 'Danger',
            items: [{ label: 'Cancel order' }]
        }
    ];

    showToasts(): void {
        this.messages.add({ severity: 'success', summary: 'Saved', detail: 'Your changes were saved.', sticky: true });
        this.messages.add({ severity: 'error', summary: 'Not sent', detail: 'The customer has no email address.', sticky: true });
    }
}
