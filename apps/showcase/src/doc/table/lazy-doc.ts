import { Component, signal } from '@angular/core';
import { TableLazyLoadEvent, TableModule } from '@anguless/angulux/table';

type Customer = { id: number; name: string; country: string };

const COUNTRIES = ['Brazil', 'Canada', 'Egypt', 'France', 'Japan', 'Kenya', 'Mexico', 'Norway', 'Peru', 'Vietnam'];

/** Stands in for a server: 23 customers, served a page at a time after a short wait. */
const ALL: Customer[] = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, name: `Customer ${i + 1}`, country: COUNTRIES[i % COUNTRIES.length] }));

@Component({
    selector: 'agl-table-lazy-doc',
    imports: [TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="customers()" [lazy]="true" (onLazyLoad)="load($event)" [loading]="loading()" [paginator]="true" [rows]="5" [totalRecords]="total" dataKey="id" [tableStyle]="{ 'min-width': '24rem' }">
                    <ng-template #header>
                        <tr>
                            <th>Id</th>
                            <th>Name</th>
                            <th>Country</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-customer>
                        <tr>
                            <td>{{ customer.id }}</td>
                            <td>{{ customer.name }}</td>
                            <td>{{ customer.country }}</td>
                        </tr>
                    </ng-template>
                </agl-table>
            </div>
        </div>
    `
})
export class LazyDoc {
    readonly total = ALL.length;

    customers = signal<Customer[]>([]);

    loading = signal(true);

    load(event: TableLazyLoadEvent) {
        const first = event.first ?? 0;
        const rows = event.rows ?? 5;
        this.loading.set(true);
        setTimeout(() => {
            this.customers.set(ALL.slice(first, first + rows));
            this.loading.set(false);
        }, 300);
    }
}
