import { Component, computed, inject, signal, ViewEncapsulation } from '@angular/core';
import { ConfirmationService, MenuItem, TreeNode } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { ConfirmPopupModule } from '@anguless/angulux/confirmpopup';
import { DataViewModule } from '@anguless/angulux/dataview';
import { DialogModule } from '@anguless/angulux/dialog';
import { DockModule } from '@anguless/angulux/dock';
import { DragDropModule } from '@anguless/angulux/dragdrop';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from '@anguless/angulux/dynamicdialog';
import { ImageModule } from '@anguless/angulux/image';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { OrganizationChartModule } from '@anguless/angulux/organizationchart';
import { SpeedDialModule } from '@anguless/angulux/speeddial';
import { StepsModule } from '@anguless/angulux/steps';

const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="#0f766e"/><circle cx="290" cy="90" r="40" fill="#fde68a"/><path d="M0 300 130 140 240 260 300 200 400 300z" fill="#134e4a"/></svg>')}`;

@Component({
    selector: 'agl-verify-address',
    imports: [ButtonModule, InputTextModule],
    template: `
        <div style="display: grid; gap: 12px">
            <input aglInputText aria-label="Street" [value]="config.data.street" #street />
            <agl-button label="Save" (onClick)="ref.close(street.value)" />
        </div>
    `
})
class Address {
    readonly ref = inject(DynamicDialogRef);
    readonly config = inject(DynamicDialogConfig);
}

/**
 * What asks, opens and draws records, the way applications write it: a question at a button, a component in a dialog,
 * an image over the page, a button with actions around it, a dock, steps, a chart of people, a list of records with pages
 * and something to drag. e2e/invariants-ask.spec.ts uses it the way a person does. `#model` says what happened.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, ConfirmPopupModule, DataViewModule, DialogModule, DockModule, DragDropModule, ImageModule, OrganizationChartModule, SpeedDialModule, StepsModule],
    providers: [ConfirmationService, DialogService],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
            max-width: 720px;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main .line {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }
        main .area {
            position: relative;
            height: 260px;
            border: 1px dashed var(--p-content-border-color);
        }
        main .box {
            padding: 12px 20px;
            border: 1px solid var(--p-content-border-color);
        }
        main .box.p-draggable-enter {
            background: var(--p-highlight-background);
        }
        main .record {
            padding: 8px 16px;
        }
        main .cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
        }
        main > output {
            font-family: monospace;
            overflow-wrap: anywhere;
        }
    `,
    template: `
        <main>
            <div class="line">
                <agl-button id="ask" label="Delete" severity="danger" (onClick)="ask($event)" />
                <agl-button id="dialog" label="Address" severity="secondary" (onClick)="edit()" />
                <agl-button id="nested" label="In a dialog" severity="secondary" (onClick)="nested.set(true)" />
                <agl-button id="edge" label="At the edge" severity="secondary" (onClick)="ask($event)" />
            </div>
            <agl-confirmpopup />
            <agl-dialog header="Files" [modal]="true" [(visible)]="nested">
                <agl-button id="ask-inside" label="Delete a file" (onClick)="ask($event)" />
            </agl-dialog>

            <agl-steps id="steps" ariaLabel="Order" [model]="steps" [readonly]="false" [(activeIndex)]="step" />
            <agl-steps ariaLabel="Only to be read" [model]="steps" [activeIndex]="2" />

            <div class="line">
                <agl-image id="image" [src]="picture" alt="Mountains" width="200" [preview]="true" />
                <div class="box" id="file" aglDraggable="files" dragEffect="move">A file</div>
                <div class="box" id="folder" aglDroppable="files" dropEffect="move" (onDrop)="log('dropped')">Folder</div>
                <div class="box" id="bin" aglDroppable="nothing" (onDrop)="log('wrong')">Not here</div>
            </div>

            <div class="area">
                <agl-speeddial id="dial" ariaLabel="Actions" [model]="actions" [style]="{ position: 'absolute', right: '16px', bottom: '16px' }" [tooltipOptions]="{ tooltipPosition: 'left' }" />
                <agl-speeddial id="circle" ariaLabel="Around" type="circle" [radius]="80" [visible]="true" [hideOnClickOutside]="false" [model]="around" [style]="{ position: 'absolute', left: 'calc(50% - 20px)', top: '110px' }" />
                <agl-speeddial id="quarter" ariaLabel="Quarter" type="quarter-circle" direction="down-right" [radius]="110" [visible]="true" [hideOnClickOutside]="false" [model]="actions" [style]="{ position: 'absolute', left: '16px', top: '16px' }" />
            </div>

            <div class="area">
                <agl-dock id="dock" ariaLabel="Programs" [model]="programs" />
                <agl-dock ariaLabel="Places" position="left" [model]="programs" />
            </div>

            <agl-organizationchart id="chart" ariaLabel="People" [value]="people" [collapsible]="true" selectionMode="single" (selectionChange)="log('person ' + ($event?.label ?? 'none'))" />

            <agl-dataview id="records" [value]="records" [paginator]="true" [rows]="3" sortField="name" [layout]="layout()">
                <ng-template #header>
                    <div class="line"><b>Records</b><agl-button size="small" severity="secondary" [label]="layout() === 'list' ? 'Grid' : 'List'" (onClick)="layout.set(layout() === 'list' ? 'grid' : 'list')" /></div>
                </ng-template>
                <ng-template #list let-items>
                    @for (item of items; track item.name) {
                        <div class="record">{{ item.name }}</div>
                    }
                </ng-template>
                <ng-template #grid let-items>
                    <div class="cards">
                        @for (item of items; track item.name) {
                            <div class="record">{{ item.name }}</div>
                        }
                    </div>
                </ng-template>
            </agl-dataview>

            <output id="model">{{ model() }}</output>
        </main>
    `
})
export class LuxAsk {
    private readonly questions = inject(ConfirmationService);

    private readonly dialogs = inject(DialogService);

    protected readonly picture = PICTURE;
    protected readonly nested = signal(false);
    protected readonly step = signal(1);
    protected readonly layout = signal<'list' | 'grid'>('list');
    protected readonly events = signal<string[]>([]);
    protected readonly model = computed(() => JSON.stringify({ step: this.step(), events: this.events() }));

    protected readonly steps: MenuItem[] = [{ label: 'Address' }, { label: 'Payment' }, { label: 'Check' }, { label: 'Done', disabled: true }];
    protected readonly actions: MenuItem[] = [
        { label: 'Add', icon: 'pi pi-plus', command: () => this.log('add') },
        { label: 'Change', icon: 'pi pi-pencil', command: () => this.log('change') },
        { label: 'Delete', icon: 'pi pi-trash', command: () => this.log('delete') }
    ];
    protected readonly around: MenuItem[] = ['pi pi-plus', 'pi pi-pencil', 'pi pi-trash', 'pi pi-upload', 'pi pi-search', 'pi pi-refresh'].map((icon, index) => ({ label: `Action ${index + 1}`, icon }));
    protected readonly programs: MenuItem[] = [
        { label: 'Files', icon: 'pi pi-folder', badge: '2', command: () => this.log('files') },
        { label: 'Mail', icon: 'pi pi-envelope', command: () => this.log('mail'), tooltipOptions: { tooltipLabel: 'Mail', tooltipPosition: 'top' } },
        { label: 'Photos', icon: 'pi pi-image', command: () => this.log('photos') },
        { label: 'Off', icon: 'pi pi-ban', disabled: true }
    ];
    protected readonly people: TreeNode[] = [
        {
            label: 'Lan',
            expanded: true,
            children: [
                { label: 'Minh', expanded: true, children: [{ label: 'An' }, { label: 'Hoa' }] },
                { label: 'Nam', expanded: true, children: [{ label: 'Tu' }] },
                { label: 'Vy', children: [{ label: 'Khoa' }] }
            ]
        }
    ];
    protected readonly records = ['Chair', 'Bag', 'Desk', 'Apple', 'Flower', 'Egg', 'Glass'].map((name) => ({ name }));

    protected log(event: string): void {
        this.events.update((events) => [...events, event]);
    }

    protected ask(event: Event): void {
        this.questions.confirm({ target: event.target as EventTarget, message: 'Delete this order?', icon: 'pi pi-exclamation-triangle', accept: () => this.log('yes'), reject: () => this.log('no') });
    }

    protected edit(): void {
        this.dialogs.open(Address, { header: 'Address', closable: true, width: '320px', data: { street: 'Main Street' } })?.onClose.subscribe((street) => this.log('street ' + street));
    }
}
