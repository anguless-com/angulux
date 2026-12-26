import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { DatePicker } from '@anguless/angulux/datepicker';
import { InputNumber } from '@anguless/angulux/inputnumber';
import { MultiSelect } from '@anguless/angulux/multiselect';
import { TableModule } from '@anguless/angulux/table';
import { TreeTableModule } from '@anguless/angulux/treetable';

interface Row {
    name: string;
    price: number;
    due: Date[] | null;
    tags: string[];
}

const rows = (): Row[] => [
    { name: 'Lamp', price: 10, due: null, tags: [] },
    { name: 'Chair', price: 10, due: null, tags: [] }
];

// Nothing here listens to onEditComplete or onEditCancel: what the screen shows is the library's own doing.
@Component({
    selector: 'app-root',
    imports: [DatePicker, FormsModule, InputNumber, MultiSelect, TableModule, TreeTableModule],
    template: `
        <h1>Prices</h1>
        <button type="button" id="set" (click)="byValue[1].price = 99">Set a price</button>
        <agl-table id="row" [value]="byRow">
            <ng-template #body let-row>
                <tr>
                    <td [aglEditableColumn]="row" aglEditableColumnField="name"><agl-cellEditor><ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template><ng-template #output>{{ row.name }}</ng-template></agl-cellEditor></td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="price"><agl-cellEditor><ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template><ng-template #output>{{ row.price }}</ng-template></agl-cellEditor></td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="due"><agl-cellEditor><ng-template #input><agl-datepicker ariaLabel="Due" appendTo="body" selectionMode="multiple" [(ngModel)]="row.due" /></ng-template><ng-template #output>{{ row.due?.length ?? 0 }}</ng-template></agl-cellEditor></td>
                    <td [aglEditableColumn]="row" aglEditableColumnField="tags"><agl-cellEditor><ng-template #input><agl-multiselect ariaLabel="Tags" appendTo="body" [options]="tags" [(ngModel)]="row.tags" /></ng-template><ng-template #output>{{ row.tags.length }}</ng-template></agl-cellEditor></td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-table id="value" [value]="byValue">
            <ng-template #body let-row>
                <tr>
                    <td [aglEditableColumn]="row.name" aglEditableColumnField="name"><agl-cellEditor><ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template><ng-template #output>{{ row.name }}</ng-template></agl-cellEditor></td>
                    <td [aglEditableColumn]="row.price" aglEditableColumnField="price"><agl-cellEditor><ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template><ng-template #output>{{ row.price }}</ng-template></agl-cellEditor></td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-treetable id="tree" [value]="nodes">
            <ng-template #body let-node let-row="rowData">
                <tr [ttRow]="node">
                    <td [ttEditableColumn]="row" ttEditableColumnField="name"><agl-treeTableCellEditor><ng-template #input><input required aria-label="Name" [(ngModel)]="row.name" /></ng-template><ng-template #output>{{ row.name }}</ng-template></agl-treeTableCellEditor></td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="price"><agl-treeTableCellEditor><ng-template #input><agl-inputNumber ariaLabel="Price" [(ngModel)]="row.price" /></ng-template><ng-template #output>{{ row.price }}</ng-template></agl-treeTableCellEditor></td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="due"><agl-treeTableCellEditor><ng-template #input><agl-datepicker ariaLabel="Due" appendTo="body" selectionMode="multiple" [(ngModel)]="row.due" /></ng-template><ng-template #output>{{ row.due?.length ?? 0 }}</ng-template></agl-treeTableCellEditor></td>
                    <td [ttEditableColumn]="row" ttEditableColumnField="tags"><agl-treeTableCellEditor><ng-template #input><agl-multiselect ariaLabel="Tags" appendTo="body" [options]="tags" [(ngModel)]="row.tags" /></ng-template><ng-template #output>{{ row.tags.length }}</ng-template></agl-treeTableCellEditor></td>
                </tr>
            </ng-template>
        </agl-treetable>
    `
})
export class App {
    protected readonly tags = ['new', 'sale', 'last'];
    protected readonly byRow = rows();
    protected readonly byValue = rows();
    protected readonly nodes: TreeNode<Row>[] = rows().map((data) => ({ data }));
}
