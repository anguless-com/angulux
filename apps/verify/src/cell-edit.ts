import { JsonPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { ColorPickerModule } from '@anguless/angulux/colorpicker';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { TreeTableModule } from '@anguless/angulux/treetable';

interface Row {
    id: string;
    name: string;
    price: number | null;
    maker: { country: string };
    category: { name: string } | null;
    tags: string[];
    due: Date[] | null;
    colour: string;
}

const CATEGORIES = [{ name: 'Tools' }, { name: 'Garden' }];

/** Two rows share a price, so a cell bound to its value cannot tell its row by the value alone. */
const rows = (): Row[] => [
    { id: 'a', name: 'Lamp', price: 10, maker: { country: 'Japan' }, category: CATEGORIES[0], tags: ['new'], due: null, colour: '#2563eb' },
    { id: 'b', name: 'Chair', price: 10, maker: { country: 'Italy' }, category: CATEGORIES[1], tags: [], due: null, colour: '#16a34a' },
    { id: 'c', name: 'Desk', price: 25, maker: { country: 'Spain' }, category: null, tags: [], due: null, colour: '#dc2626' }
];

const nodes = (): TreeNode[] => rows().map((data) => ({ key: data.id, data }));

/**
 * Cell editing in Table and TreeTable, for e2e/probe-cell-edit-escape.spec.ts. A cell is bound to its
 * row (`[aglEditableColumn]="row"`) or to its value (`="row.price"`); both are in use, and the
 * page has one table of each, with the editors that write their value at different moments: a text
 * input as the user types, InputNumber when focus leaves it, a panel at each pick.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [JsonPipe, FormsModule, ColorPickerModule, DatePickerModule, InputNumberModule, MultiSelectModule, SelectModule, TableModule, TreeTableModule],
    template: `
        <h1>angulux — a cell, edited and cancelled</h1>
        <p>
            <button type="button" id="set-price" (click)="setPrice()">Set a price from the page</button>
        </p>

        <agl-table id="by-row" [value]="byRow" dataKey="id" (onEditInit)="log('init', $event)" (onEditComplete)="log('complete', $event)" (onEditCancel)="log('cancel', $event)">
            <ng-template #body let-row>
                <tr [attr.data-id]="row.id">
                    <td [aglEditableColumn]="row" aglEditableColumnField="name" data-col="name">
                        <agl-cellEditor>
                            <ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template>
                            <ng-template #output>{{ row.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="price" data-col="price">
                        <agl-cellEditor>
                            <ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template>
                            <ng-template #output>{{ row.price }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="maker.country" data-col="country">
                        <agl-cellEditor>
                            <ng-template #input><input aria-label="Country" [(ngModel)]="row.maker.country" /></ng-template>
                            <ng-template #output>{{ row.maker.country }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="category" data-col="category">
                        <agl-cellEditor>
                            <ng-template #input><agl-select ariaLabel="Category" appendTo="body" [options]="categories" optionLabel="name" [(ngModel)]="row.category" /></ng-template>
                            <ng-template #output>{{ row.category?.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="tags" data-col="tags">
                        <agl-cellEditor>
                            <ng-template #input><agl-multiselect ariaLabel="Tags" appendTo="body" [options]="tags" [(ngModel)]="row.tags" /></ng-template>
                            <ng-template #output>{{ row.tags.join(' ') }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="due" data-col="due">
                        <agl-cellEditor>
                            <ng-template #input><agl-datepicker ariaLabel="Due" appendTo="body" selectionMode="multiple" [(ngModel)]="row.due" /></ng-template>
                            <ng-template #output>{{ row.due?.length }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="colour" data-col="colour">
                        <agl-cellEditor>
                            <ng-template #input><agl-colorpicker appendTo="body" [(ngModel)]="row.colour" /></ng-template>
                            <ng-template #output>{{ row.colour }}</ng-template>
                        </agl-cellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-table>

        <agl-table id="by-value" [value]="byValue" dataKey="id" (onEditInit)="log('init', $event)" (onEditComplete)="log('complete', $event)" (onEditCancel)="log('cancel', $event)">
            <ng-template #body let-row>
                <tr [attr.data-id]="row.id">
                    <td [aglEditableColumn]="row.name" aglEditableColumnField="name" data-col="name">
                        <agl-cellEditor>
                            <ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template>
                            <ng-template #output>{{ row.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="row.price" aglEditableColumnField="price" data-col="price">
                        <agl-cellEditor>
                            <ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template>
                            <ng-template #output>{{ row.price }}</ng-template>
                        </agl-cellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-table>

        <agl-treetable id="tree-by-row" [value]="treeByRow" dataKey="key" (onEditInit)="log('init', $event)" (onEditComplete)="log('complete', $event)" (onEditCancel)="log('cancel', $event)">
            <ng-template #body let-rowNode let-row="rowData">
                <tr [ttRow]="rowNode" [attr.data-id]="row.id">
                    <td [ttEditableColumn]="row" ttEditableColumnField="name" data-col="name">
                        <agl-treeTableCellEditor>
                            <ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template>
                            <ng-template #output>{{ row.name }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="price" data-col="price">
                        <agl-treeTableCellEditor>
                            <ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template>
                            <ng-template #output>{{ row.price }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="due" data-col="due">
                        <agl-treeTableCellEditor>
                            <ng-template #input><agl-datepicker ariaLabel="Due" appendTo="body" selectionMode="multiple" [(ngModel)]="row.due" /></ng-template>
                            <ng-template #output>{{ row.due?.length }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="tags" data-col="tags">
                        <agl-treeTableCellEditor>
                            <ng-template #input><agl-multiselect ariaLabel="Tags" appendTo="body" [options]="tags" [(ngModel)]="row.tags" /></ng-template>
                            <ng-template #output>{{ row.tags.join(' ') }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-treetable>

        <!-- No listener on it, as in the showcase: nothing but the component asks for a refresh when the edit ends. -->
        <agl-treetable id="tree-quiet" [value]="treeQuiet" dataKey="key">
            <ng-template #body let-rowNode let-row="rowData">
                <tr [ttRow]="rowNode" [attr.data-id]="row.id">
                    <td [ttEditableColumn]="row" ttEditableColumnField="name" data-col="name">
                        <agl-treeTableCellEditor>
                            <ng-template #input><input aria-label="Name" [(ngModel)]="row.name" /></ng-template>
                            <ng-template #output>{{ row.name }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-treetable>

        <agl-treetable id="tree-by-value" [value]="treeByValue" dataKey="key" (onEditInit)="log('init', $event)" (onEditComplete)="log('complete', $event)" (onEditCancel)="log('cancel', $event)">
            <ng-template #body let-rowNode let-row="rowData">
                <tr [ttRow]="rowNode" [attr.data-id]="row.id">
                    <td [ttEditableColumn]="row.name" ttEditableColumnField="name" data-col="name">
                        <agl-treeTableCellEditor>
                            <ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template>
                            <ng-template #output>{{ row.name }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                    <td [ttEditableColumn]="row.price" ttEditableColumnField="price" data-col="price">
                        <agl-treeTableCellEditor>
                            <ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template>
                            <ng-template #output>{{ row.price }}</ng-template>
                        </agl-treeTableCellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-treetable>

        <pre id="events">{{ events() | json }}</pre>
    `
})
export class CellEdit {
    readonly categories = CATEGORIES;
    readonly tags = ['new', 'sale', 'last'];
    readonly byRow = rows();
    readonly byValue = rows();
    readonly treeByRow = nodes();
    readonly treeByValue = nodes();
    readonly treeQuiet = nodes();
    private readonly entries = signal<string[]>([]);
    readonly events = computed(() => this.entries());

    constructor() {
        // The rows as they are now, for the test to compare with the rows as they were.
        (window as unknown as { __aglRows: (id: string) => string }).__aglRows = (id) =>
            JSON.stringify({ 'by-row': this.byRow, 'by-value': this.byValue, 'tree-by-row': this.treeByRow.map((n) => n.data), 'tree-by-value': this.treeByValue.map((n) => n.data), 'tree-quiet': this.treeQuiet.map((n) => n.data) }[id]);
    }

    setPrice(): void {
        this.byValue[2].price = 99;
    }

    /** Each event, with what the row holds in that field while the page is being told. */
    log(kind: string, event: { field?: string; data?: unknown }): void {
        const data = event.data as Partial<Record<string, unknown>> | null;
        const seen = data && typeof data === 'object' && 'id' in data ? `row with ${JSON.stringify(data[event.field ?? ''])}` : JSON.stringify(data);
        this.entries.update((list) => [...list, `${kind} ${event.field}: ${seen}`]);
    }
}
