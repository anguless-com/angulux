import { Component } from '@angular/core';
import { TreeNode } from '@anguless/angulux/api';
import { TreeTableModule } from '@anguless/angulux/treetable';

type CheckState = { checked?: boolean; partialChecked?: boolean };

@Component({
    selector: 'agl-treetable-checkboxselection-doc',
    imports: [TreeTableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-treeTable [value]="nodes" dataKey="key" selectionMode="checkbox" [(selectionKeys)]="selectionKeys" [tableStyle]="{ 'min-width': '30rem' }">
                    <ng-template #header>
                        <tr>
                            <th>Name</th>
                            <th>Contents</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-rowNode let-rowData="rowData">
                        <tr [ttRow]="rowNode" [ttSelectableRow]="rowNode">
                            <td>
                                <agl-treeTableToggler [rowNode]="rowNode" />
                                <agl-treeTableCheckbox [value]="rowNode" />
                                {{ rowData.name }}
                            </td>
                            <td>{{ rowData.contents }}</td>
                        </tr>
                    </ng-template>
                </agl-treeTable>
                <p>Checked: {{ checkedNames() }}</p>
            </div>
        </div>
    `
})
export class CheckboxSelectionDoc {
    nodes: TreeNode[] = [
        {
            key: 'reports',
            data: { name: 'Reports', contents: 'Two pages' },
            expanded: true,
            children: [
                { key: 'reports-sales', data: { name: 'Sales', contents: 'Totals by month' } },
                { key: 'reports-stock', data: { name: 'Stock', contents: 'Items on hand' } }
            ]
        },
        {
            key: 'settings',
            data: { name: 'Settings', contents: 'Two pages' },
            children: [
                { key: 'settings-users', data: { name: 'Users', contents: 'Accounts and roles' } },
                { key: 'settings-billing', data: { name: 'Billing', contents: 'Invoices and plans' } }
            ]
        }
    ];

    selectionKeys: Record<string, CheckState> = {};

    checkedNames(): string {
        const names: string[] = [];
        const visit = (nodes: TreeNode[]) => {
            for (const node of nodes) {
                if (this.selectionKeys[node.key!]?.checked) names.push(node.data.name);
                visit(node.children ?? []);
            }
        };
        visit(this.nodes);
        return names.length ? names.join(', ') : 'none';
    }
}
