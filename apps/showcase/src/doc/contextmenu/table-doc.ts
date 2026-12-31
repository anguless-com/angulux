import { Component, signal } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { ContextMenuModule } from '@anguless/angulux/contextmenu';
import { TableModule } from '@anguless/angulux/table';

@Component({
    selector: 'agl-contextmenu-table-doc',
    imports: [ContextMenuModule, TableModule],
    template: `
        <div class="card card-block">
            <agl-table [value]="orders" [contextMenu]="menu" [(contextMenuSelection)]="order">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>From</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr [aglContextMenuRow]="row">
                        <td>{{ row.id }}</td>
                        <td>{{ row.from }}</td>
                    </tr>
                </ng-template>
            </agl-table>
            <agl-contextmenu #menu ariaLabel="Order" [model]="actions" />
            <p role="status">{{ last() }}</p>
        </div>
    `
})
export class TableDoc {
    orders = [
        { id: 'A-1', from: 'An' },
        { id: 'A-2', from: 'Binh' }
    ];
    order: { id: string } | null = null;
    last = signal('');
    actions: MenuItem[] = [
        { label: 'Open', command: () => this.last.set(`Opened ${this.order?.id}.`) },
        { label: 'Print', command: () => this.last.set(`Printed ${this.order?.id}.`) }
    ];
}
