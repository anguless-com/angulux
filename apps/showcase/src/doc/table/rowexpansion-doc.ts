import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { TableModule } from '@anguless/angulux/table';

type Order = { id: string; customer: string; total: string; items: { name: string; quantity: number }[] };

@Component({
    selector: 'agl-table-rowexpansion-doc',
    imports: [ButtonModule, TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="orders" dataKey="id" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #header>
                        <tr>
                            <th style="width: 4rem"><span class="sr-only">Details</span></th>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Total</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-order let-expanded="expanded">
                        <tr>
                            <td>
                                <agl-button [aglRowToggler]="order" [text]="true" [rounded]="true" severity="secondary" [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" [ariaLabel]="'Items of order ' + order.id" />
                            </td>
                            <td>{{ order.id }}</td>
                            <td>{{ order.customer }}</td>
                            <td>{{ order.total }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #expandedrow let-order>
                        <tr>
                            <td colspan="4">
                                <ul class="m-0 ps-12">
                                    @for (item of order.items; track item.name) {
                                        <li>{{ item.quantity }} × {{ item.name }}</li>
                                    }
                                </ul>
                            </td>
                        </tr>
                    </ng-template>
                </agl-table>
            </div>
        </div>
    `
})
export class RowExpansionDoc {
    orders: Order[] = [
        { id: '1001', customer: 'Amy Elsner', total: '$120', items: [{ name: 'Bamboo Watch', quantity: 1 }, { name: 'Blue Band', quantity: 2 }] },
        { id: '1002', customer: 'Bernardo Dominic', total: '$65', items: [{ name: 'Black Watch', quantity: 1 }] },
        { id: '1003', customer: 'Ioni Bowcher', total: '$210', items: [{ name: 'Bracelet', quantity: 3 }, { name: 'Blue T-Shirt', quantity: 1 }] }
    ];
}
