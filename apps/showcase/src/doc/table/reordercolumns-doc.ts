import { Component } from '@angular/core';
import { TableColumnReorderEvent, TableModule } from '@anguless/angulux/table';

type Product = { code: string; name: string; category: string; quantity: number };
type Column = { field: keyof Product; header: string };

@Component({
    selector: 'agl-table-reordercolumns-doc',
    imports: [TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="products" [columns]="columns" [reorderableColumns]="true" dataKey="code" (onColReorder)="reordered($event)" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #header let-columns>
                        <tr>
                            @for (column of columns; track column.field) {
                                <th aglReorderableColumn>{{ column.header }}</th>
                            }
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-columns="columns">
                        <tr>
                            @for (column of columns; track column.field) {
                                <td>{{ product[column.field] }}</td>
                            }
                        </tr>
                    </ng-template>
                </agl-table>
                <p class="mt-4">Columns: {{ order }}</p>
            </div>
        </div>
    `
})
export class ReorderColumnsDoc {
    products: Product[] = [
        { code: 'f230fh0g3', name: 'Bamboo Watch', category: 'Accessories', quantity: 24 },
        { code: 'nvklal433', name: 'Black Watch', category: 'Accessories', quantity: 61 },
        { code: 'zz21cz3c1', name: 'Blue Band', category: 'Fitness', quantity: 2 }
    ];

    columns: Column[] = [
        { field: 'name', header: 'Name' },
        { field: 'category', header: 'Category' },
        { field: 'quantity', header: 'Quantity' }
    ];

    order = this.columns.map((column) => column.header).join(', ');

    reordered(event: TableColumnReorderEvent) {
        this.order = (event.columns as Column[]).map((column) => column.header).join(', ');
    }
}
