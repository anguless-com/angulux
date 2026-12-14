import { Component } from '@angular/core';
import { TableModule } from '@anguless/angulux/table';

type Product = { code: string; name: string; category: string; quantity: number };

@Component({
    selector: 'agl-table-columnfilter-doc',
    imports: [TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="products" dataKey="code" [tableStyle]="{ 'min-width': '32rem' }">
                    <ng-template #header>
                        <tr>
                            <th>
                                <div class="flex items-center gap-2">
                                    Name
                                    <agl-columnFilter type="text" field="name" display="menu" ariaLabel="Name" />
                                </div>
                            </th>
                            <th>Category</th>
                            <th>
                                <div class="flex items-center gap-2">
                                    Quantity
                                    <agl-columnFilter type="numeric" field="quantity" display="menu" ariaLabel="Quantity" />
                                </div>
                            </th>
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
export class ColumnFilterDoc {
    products: Product[] = [
        { code: 'f230fh0g3', name: 'Bamboo Watch', category: 'Accessories', quantity: 24 },
        { code: 'nvklal433', name: 'Black Watch', category: 'Accessories', quantity: 61 },
        { code: 'zz21cz3c1', name: 'Blue Band', category: 'Fitness', quantity: 2 },
        { code: '244wgerg2', name: 'Blue T-Shirt', category: 'Clothing', quantity: 25 },
        { code: 'h456wer53', name: 'Bracelet', category: 'Accessories', quantity: 73 }
    ];
}
