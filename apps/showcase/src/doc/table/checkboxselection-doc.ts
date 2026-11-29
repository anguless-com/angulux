import { Component } from '@angular/core';
import { TableModule } from '@anguless/angulux/table';

type Task = { id: number; title: string; owner: string };

@Component({
    selector: 'agl-table-checkboxselection-doc',
    imports: [TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="tasks" [(selection)]="selected" dataKey="id" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #header>
                        <tr>
                            <th style="width: 4rem"><agl-tableHeaderCheckbox /></th>
                            <th>Task</th>
                            <th>Owner</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-task let-rowIndex="rowIndex">
                        <tr>
                            <td><agl-tableCheckbox [value]="task" [index]="rowIndex" /></td>
                            <td>{{ task.title }}</td>
                            <td>{{ task.owner }}</td>
                        </tr>
                    </ng-template>
                </agl-table>
                <p>Selected: {{ selectedTitles() }}</p>
            </div>
        </div>
    `
})
export class CheckboxSelectionDoc {
    tasks: Task[] = [
        { id: 1, title: 'Write the agenda', owner: 'Ana' },
        { id: 2, title: 'Book the room', owner: 'Ben' },
        { id: 3, title: 'Send the invites', owner: 'Chi' },
        { id: 4, title: 'Order lunch', owner: 'Dev' }
    ];

    selected: Task[] = [];

    selectedTitles(): string {
        const titles = this.tasks.filter((task) => this.selected.some((chosen) => chosen.id === task.id)).map((task) => task.title);
        return titles.length ? titles.join(', ') : 'none';
    }
}
