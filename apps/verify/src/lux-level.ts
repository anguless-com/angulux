import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService, TreeNode } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { MessageModule } from '@anguless/angulux/message';
import { TableModule } from '@anguless/angulux/table';
import { TimelineModule } from '@anguless/angulux/timeline';
import { ToastModule } from '@anguless/angulux/toast';
import { TreeTableModule } from '@anguless/angulux/treetable';

/**
 * What stands beside a line of words, and should be level with it or start where it does: the close button
 * of a message, the marker of a timeline, the icon of a toast, the box of a table, and the caption and the
 * summary of a table. e2e/invariants-lux-level.spec.ts measures them.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, CheckboxModule, FormsModule, MessageModule, TableModule, TimelineModule, ToastModule, TreeTableModule],
    providers: [MessageService],
    styles: `
        main {
            display: grid;
            grid-template-columns: 400px 400px;
            gap: 28px 24px;
            align-items: start;
            padding: 20px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
        .own {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .messages {
            display: grid;
            gap: 8px;
        }
    `,
    template: `
        <main>
            <section id="messages" class="messages">
                @for (size of sizes; track size) {
                    <agl-message severity="info" [size]="size" [class]="'plain ' + (size ?? 'default')">Your trial ends on Friday</agl-message>
                    <agl-message severity="info" [size]="size" [closable]="true" [class]="'closable ' + (size ?? 'default')">Your trial ends on Friday</agl-message>
                }
                @for (size of sizes; track size) {
                    <agl-message severity="info" variant="simple" [size]="size" [class]="'words-only ' + (size ?? 'default')">Your trial ends on Friday</agl-message>
                    <agl-message severity="info" variant="simple" [size]="size" [closable]="true" [class]="'simple-closable ' + (size ?? 'default')">Your trial ends on Friday</agl-message>
                }
            </section>

            <section>
                <agl-timeline id="vertical" [value]="events">
                    <ng-template #content let-event>{{ event }}</ng-template>
                </agl-timeline>
                <agl-timeline id="horizontal" layout="horizontal" [value]="events">
                    <ng-template #content let-event>{{ event }}</ng-template>
                </agl-timeline>
            </section>

            <agl-table id="checkboxes" [value]="people" dataKey="id" [(selection)]="chosen">
                <ng-template #caption>People</ng-template>
                <ng-template #header>
                    <tr>
                        <th><agl-tableHeaderCheckbox /></th>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-person>
                    <tr>
                        <td><agl-tableCheckbox [value]="person" /></td>
                        <td>{{ person.name }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary>Two people</ng-template>
            </agl-table>

            <agl-table id="radios" [value]="people" dataKey="id" [(selection)]="one">
                <ng-template #caption>People</ng-template>
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>One</th>
                        <th>Paid</th>
                    </tr>
                </ng-template>
                <ng-template #body let-person>
                    <tr>
                        <td>{{ person.name }}</td>
                        <td><agl-tableRadioButton [value]="person" /></td>
                        <td>
                            <span class="own"><agl-checkbox [binary]="true" [(ngModel)]="paid" [inputId]="'paid-' + person.id" /><label [for]="'paid-' + person.id">Yes</label></span>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #summary>Two people</ng-template>
            </agl-table>

            <agl-treeTable id="tree" [value]="files">
                <ng-template #caption>Files</ng-template>
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                    </tr>
                </ng-template>
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td>{{ rowData.name }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary>One file</ng-template>
            </agl-treeTable>

            <agl-treeTable id="marks" [value]="folders" dataKey="key" selectionMode="checkbox" [(selectionKeys)]="ticked">
                <ng-template #header>
                    <tr>
                        <th><agl-treeTableHeaderCheckbox /></th>
                        <th>Size</th>
                    </tr>
                </ng-template>
                <ng-template #body let-rowNode let-rowData="rowData">
                    <tr [ttRow]="rowNode">
                        <td>
                            <agl-treeTableToggler [rowNode]="rowNode" />
                            <agl-treeTableCheckbox [value]="rowNode" />
                            <span>{{ rowData.name }}</span>
                        </td>
                        <td><agl-treeTableCheckbox [value]="rowNode" /> {{ rowData.size }}</td>
                    </tr>
                </ng-template>
            </agl-treeTable>

            <agl-button id="notify" label="Notify" (onClick)="notify()" />
            <agl-toast />
        </main>
    `
})
export class LuxLevel {
    private readonly messages = inject(MessageService);

    protected readonly sizes = [undefined, 'small', 'large'] as const;
    protected readonly events = ['Ordered', 'Processing', 'Shipped', 'Delivered'];
    protected readonly people = [
        { id: 1, name: 'Amy Elsner' },
        { id: 2, name: 'Ben Long' }
    ];
    protected readonly files: TreeNode[] = [{ key: '0', data: { name: 'Reports' } }];
    protected readonly folders: TreeNode[] = [
        { key: '0', data: { name: 'Reports', size: '75kb' }, expanded: true, children: [{ key: '0-0', data: { name: 'Sales', size: '40kb' } }] },
        { key: '1', data: { name: 'Pictures', size: '150kb' } }
    ];
    protected ticked = {};
    protected chosen = [this.people[0]];
    protected one = this.people[0];
    protected paid = true;

    protected notify(): void {
        this.messages.add({ severity: 'success', summary: 'Saved', detail: 'Your changes were saved.', sticky: true });
    }
}
