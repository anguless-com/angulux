import { Component } from '@angular/core';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { TableModule } from '@anguless/angulux/table';

type Product = { code: string; name: string; category: string; quantity: number };

@Component({
    selector: 'agl-table-globalfilter-doc',
    imports: [InputTextModule, TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table #dt [value]="products" dataKey="code" [globalFilterFields]="['name', 'category']" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #caption>
                        <div class="flex flex-wrap items-center gap-2">
                            <label for="table-globalfilter-search">Search products</label>
                            <input #search aglInputText id="table-globalfilter-search" type="search" (input)="dt.filterGlobal(search.value, 'contains')" />
                        </div>
                    </ng-template>
                    <ng-template #header>
                        <tr>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Quantity</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product>
                        <tr>
                            <td>{{ product.name }}</td>
                            <td>{{ product.category }}</td>
                            <td>{{ product.quantity }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="3">No products found.</td>
                        </tr>
                    </ng-template>
                </agl-table>
            </div>
        </div>
    `
})
export class GlobalFilterDoc {
    products: Product[] = [
        { code: 'f230fh0g3', name: 'Bamboo Watch', category: 'Accessories', quantity: 24 },
        { code: 'nvklal433', name: 'Black Watch', category: 'Accessories', quantity: 61 },
        { code: 'zz21cz3c1', name: 'Blue Band', category: 'Fitness', quantity: 2 },
        { code: '244wgerg2', name: 'Blue T-Shirt', category: 'Clothing', quantity: 25 },
        { code: 'h456wer53', name: 'Bracelet', category: 'Accessories', quantity: 73 }
    ];
}
