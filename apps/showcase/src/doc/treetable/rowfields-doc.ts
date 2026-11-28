import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { TreeTableModule } from '@anguless/angulux/treetable';

@Component({
    selector: 'agl-treetable-rowfields-doc',
    imports: [FormsModule, ButtonModule, InputTextModule, TreeTableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-treeTable [value]="nodes" [(selection)]="selected" selectionMode="multiple" [tableStyle]="{ 'min-width': '36rem' }">
                    <ng-template #header>
                        <tr>
                            <th>Name</th>
                            <th>Note</th>
                            <th>Action</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-rowNode let-rowData="rowData">
                        <tr [ttRow]="rowNode" [ttSelectableRow]="rowNode">
                            <td>
                                <agl-treeTableToggler [rowNode]="rowNode" />
                                {{ rowData.name }}
                            </td>
                            <td><input aglInputText type="text" [(ngModel)]="rowData.note" [attr.aria-label]="'Note on ' + rowData.name" /></td>
                            <td><agl-button label="Clear" [text]="true" size="small" [ariaLabel]="'Clear the note on ' + rowData.name" (onClick)="rowData.note = ''" /></td>
                        </tr>
                    </ng-template>
                </agl-treeTable>
                <p>Selected: {{ selectedNames() }}</p>
            </div>
        </div>
    `
})
export class RowFieldsDoc {
    nodes: TreeNode[] = [
        {
            data: { name: 'Documents', note: '' },
            children: [
                { data: { name: 'Work', note: '' } },
                { data: { name: 'Home', note: '' } }
            ]
        },
        {
            data: { name: 'Pictures', note: '' },
            children: [{ data: { name: 'barcelona.jpg', note: '' } }]
        }
    ];

    selected: TreeNode[] | null = null;

    selectedNames(): string {
        return this.selected?.length ? this.selected.map((node) => node.data.name).join(', ') : 'none';
    }
}
