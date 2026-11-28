import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { TableModule } from '@anguless/angulux/table';

interface Product {
    code: string;
    name: string;
    note: string;
}

@Component({
    selector: 'agl-table-rowfields-doc',
    imports: [FormsModule, ButtonModule, InputTextModule, TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="products" [(selection)]="selected" dataKey="code" selectionMode="multiple" [tableStyle]="{ 'min-width': '36rem' }">
                    <ng-template #header>
                        <tr>
                            <th>Name</th>
                            <th>Note</th>
                            <th>Action</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-rowIndex="rowIndex">
                        <tr [aglSelectableRow]="product" [aglSelectableRowIndex]="rowIndex">
                            <td>{{ product.name }}</td>
                            <td><input aglInputText type="text" [(ngModel)]="product.note" [attr.aria-label]="'Note on ' + product.name" /></td>
                            <td><agl-button label="Clear" [text]="true" size="small" [ariaLabel]="'Clear the note on ' + product.name" (onClick)="product.note = ''" /></td>
                        </tr>
                    </ng-template>
                </agl-table>
                <p>Selected: {{ selectedNames() }}</p>
            </div>
        </div>
    `
})
export class RowFieldsDoc {
    products: Product[] = [
        { code: 'f230fh0g3', name: 'Bamboo Watch', note: '' },
        { code: 'nvklal433', name: 'Black Watch', note: '' },
        { code: 'zz21cz3c1', name: 'Blue Band', note: '' }
    ];

    selected: Product[] | null = null;

    selectedNames(): string {
        return this.selected?.length ? this.selected.map((product) => product.name).join(', ') : 'none';
    }
}
