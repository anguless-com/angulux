import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SortMeta, TreeNode } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { TreeTableModule } from '@anguless/angulux/treetable';

interface Order {
    id: string;
    customer: string;
    city: string;
    total: number;
}

/**
 * The parts of a data table that carry something beside words: the icons of a header, a button or a
 * field in a row, the first column of a tree, the paginator and the summary. Table and TreeTable, each
 * part in a table of its own, with a table of words alone (`#words`) to compare with.
 * e2e/invariants-lux-table.spec.ts measures them.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ButtonModule, InputTextModule, SelectModule, TableModule, TreeTableModule],
    styles: `
        main {
            display: grid;
            grid-template-columns: 560px 560px;
            gap: 28px 24px;
            align-items: start;
            padding: 20px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
        .actions {
            display: flex;
            gap: 4px;
        }
    `,
    template: `
        <main>
            <agl-table id="words" [value]="orders">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.customer }}</td>
                        <td>{{ order.total }}</td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="sort" [value]="orders" sortMode="multiple" [multiSortMeta]="sorted">
                <ng-template #header>
                    <tr>
                        <th aglSortableColumn="id">Order <agl-sortIcon field="id" /></th>
                        <th aglSortableColumn="customer">Customer <agl-sortIcon field="customer" /></th>
                        <th aglSortableColumn="total">Total <agl-sortIcon field="total" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.customer }}</td>
                        <td>{{ order.total }}</td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="buttons" [value]="orders" dataKey="id">
                <ng-template #header>
                    <tr>
                        <th style="width: 4rem"></th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th style="width: 7rem"></th>
                    </tr>
                </ng-template>
                <ng-template #body let-order let-expanded="expanded">
                    <tr>
                        <td><agl-button [aglRowToggler]="order" [text]="true" [rounded]="true" severity="secondary" [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" [ariaLabel]="'Items of ' + order.id" /></td>
                        <td>{{ order.customer }}</td>
                        <td>{{ order.total }}</td>
                        <td>
                            <div class="actions">
                                <agl-button [text]="true" severity="secondary" icon="pi pi-pencil" [ariaLabel]="'Edit ' + order.id" />
                                <agl-button [text]="true" severity="danger" icon="pi pi-trash" [ariaLabel]="'Delete ' + order.id" />
                            </div>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #expandedrow let-order>
                    <tr>
                        <td colspan="4" class="details">
                            <p>Delivered to {{ order.city }}.</p>
                            <agl-button label="Track" size="small" />
                        </td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="fields" [value]="orders">
                <ng-template #header>
                    <tr>
                        <th style="width: 3rem"><agl-tableHeaderCheckbox /></th>
                        <th>Customer</th>
                        <th>City</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td><agl-tableCheckbox [value]="order" /></td>
                        <td><input aglInputText [(ngModel)]="order.customer" aria-label="Customer" /></td>
                        <td><agl-select [options]="cities" [(ngModel)]="order.city" ariaLabel="City" /></td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="filter" [value]="orders">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Customer <agl-columnFilter type="text" field="customer" display="menu" ariaLabel="Customer" /></th>
                        <th>
                            <div style="display: flex; align-items: center; gap: 8px">Total <agl-columnFilter type="numeric" field="total" display="menu" ariaLabel="Total" /></div>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.customer }}</td>
                        <td>{{ order.total }}</td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="edit" [value]="orders">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td [aglEditableColumn]="order" aglEditableColumnField="customer">
                            <agl-cellEditor>
                                <ng-template #input><input aglInputText [(ngModel)]="order.customer" aria-label="Customer" /></ng-template>
                                <ng-template #output>{{ order.customer }}</ng-template>
                            </agl-cellEditor>
                        </td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-treeTable id="tree" [value]="files" dataKey="key" selectionMode="checkbox" [(selectionKeys)]="chosen" sortField="size" [sortOrder]="1">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th ttSortableColumn="size">Size <agl-treeTableSortIcon field="size" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td>
                            <agl-treeTableToggler [rowNode]="rowNode" />
                            <agl-treeTableCheckbox [value]="rowNode" />
                            {{ rowData.name }}
                        </td>
                        <td [ttEditableColumn]="rowData" ttEditableColumnField="size">
                            <agl-treeTableCellEditor>
                                <ng-template #input><input aglInputText [(ngModel)]="rowData.size" aria-label="Size" /></ng-template>
                                <ng-template #output>{{ rowData.size }}</ng-template>
                            </agl-treeTableCellEditor>
                        </td>
                    </tr>
                </ng-template>
            </agl-treeTable>

            <agl-table id="paged" [value]="orders" [paginator]="true" paginatorPosition="both" [rows]="2" [rowsPerPageOptions]="[2, 3]">
                <ng-template #caption>Orders of this week</ng-template>
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.customer }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary>3 orders</ng-template>
            </agl-table>

            <agl-table id="stacked" [value]="orders.slice(0, 1)">
                <ng-template #body let-order>
                    <tr>
                        <td>
                            <p>{{ order.customer }}</p>
                            <agl-button label="Call" size="small" />
                        </td>
                        <td>
                            <div>
                                <p>{{ order.city }}</p>
                                <agl-button label="Track" size="small" />
                            </div>
                        </td>
                        <td>{{ order.total }} <agl-button label="Pay" size="small" /></td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="small" [value]="orders.slice(0, 1)" size="small">
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.customer }}</td>
                        <td><agl-button label="Call" size="small" /></td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="groups" [value]="orders" rowGroupMode="subheader" groupRowsBy="city" sortField="city" [sortOrder]="1" [showGridlines]="true" [stripedRows]="true" size="small">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Total</th>
                    </tr>
                </ng-template>
                <ng-template #groupheader let-order>
                    <tr aglRowGroupHeader>
                        <td colspan="2">{{ order.city }}</td>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.total }}</td>
                    </tr>
                </ng-template>
                <ng-template #footer>
                    <tr>
                        <td>Total</td>
                        <td>250</td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-table id="empty" [value]="[]" [loading]="true">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Total</th>
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr>
                        <td colspan="2">No orders.</td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-treeTable id="tree-paged" [value]="files" dataKey="key" [paginator]="true" paginatorPosition="both" [rows]="1">
                <ng-template #caption>Folders</ng-template>
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Size</th>
                    </tr>
                </ng-template>
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td>
                            <agl-treeTableToggler [rowNode]="rowNode" />
                            {{ rowData.name }}
                        </td>
                        <td>{{ rowData.size }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary>2 folders</ng-template>
            </agl-treeTable>

            <agl-table id="grid" [value]="orders" [showGridlines]="true" [paginator]="true" [rows]="2" paginatorStyleClass="mine">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.customer }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary>Total: 250</ng-template>
            </agl-table>

            <agl-treeTable id="tree-edit" [value]="files" dataKey="key">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td [ttEditableColumn]="rowData" ttEditableColumnField="name">
                            <agl-treeTableToggler [rowNode]="rowNode" />
                            <agl-treeTableCellEditor>
                                <ng-template #input><input aglInputText [(ngModel)]="rowData.name" aria-label="Name" /></ng-template>
                                <ng-template #output>{{ rowData.name }}</ng-template>
                            </agl-treeTableCellEditor>
                        </td>
                    </tr>
                </ng-template>
            </agl-treeTable>

            <agl-table id="controls" [value]="orders">
                <ng-template #header>
                    <tr>
                        <th>Customer</th>
                        <th>Total</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td><input aglInputText [(ngModel)]="order.customer" aria-label="Customer" /></td>
                        <td><agl-button label="Pay" size="small" /></td>
                    </tr>
                </ng-template>
            </agl-table>

            <agl-treeTable id="tree-small" class="p-treetable-sm" [value]="files" dataKey="key">
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td><agl-treeTableToggler [rowNode]="rowNode" />{{ rowData.name }}</td>
                        <td><agl-button label="Open" size="small" /></td>
                    </tr>
                </ng-template>
            </agl-treeTable>

            <agl-table id="nested" [value]="orders.slice(0, 1)">
                <ng-template #body>
                    <tr>
                        <td>
                            <agl-table [value]="orders" size="small">
                                <ng-template #body let-order>
                                    <tr>
                                        <td>{{ order.customer }}</td>
                                        <td><agl-button label="Call" size="small" /></td>
                                    </tr>
                                </ng-template>
                            </agl-table>
                        </td>
                    </tr>
                </ng-template>
            </agl-table>
        </main>
    `
})
export class LuxTable {
    protected readonly orders: Order[] = [
        { id: 'A-1', customer: 'Amy Elsner', city: 'Hanoi', total: 120 },
        { id: 'A-2', customer: 'Ben Long', city: 'Hue', total: 65 },
        { id: 'A-3', customer: 'Chi Tran', city: 'Hue', total: 65 }
    ];
    protected readonly cities = ['Hanoi', 'Hue'];
    protected readonly sorted: SortMeta[] = [
        { field: 'total', order: -1 },
        { field: 'customer', order: 1 }
    ];
    protected readonly files: TreeNode[] = [
        { key: '0', data: { name: 'Reports', size: '10kb' }, expanded: true, children: [{ key: '0-0', data: { name: 'Sales', size: '4kb' } }] },
        { key: '1', data: { name: 'Settings', size: '20kb' }, children: [{ key: '1-0', data: { name: 'Users', size: '4kb' } }] }
    ];
    protected chosen: Record<string, { checked?: boolean; partialChecked?: boolean }> = {};
}
