import { Component, inject, signal } from '@angular/core';
import { ConfirmationService, MenuItem } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { ConfirmDialogModule } from '@anguless/angulux/confirmdialog';
import { DialogModule } from '@anguless/angulux/dialog';
import { DrawerModule } from '@anguless/angulux/drawer';
import { MenuModule } from '@anguless/angulux/menu';
import { PopoverModule } from '@anguless/angulux/popover';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { TableModule } from '@anguless/angulux/table';
import { TieredMenuModule } from '@anguless/angulux/tieredmenu';

/**
 * One of each overlay that a button opens, for e2e/probe-opener-focus.spec.ts: closed again, each
 * gives focus back to its button. `#dialog-plain` is opened by a button that is not the library's.
 * `#save` opens a dialog of text alone, which says that it is saving.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, ConfirmDialogModule, DialogModule, DrawerModule, MenuModule, PopoverModule, SplitButtonModule, TableModule, TieredMenuModule],
    providers: [ConfirmationService],
    template: `
        <h1>Openers</h1>
        <p><input id="before" aria-label="Before" /></p>
        <p>
            <button type="button" id="dialog-plain" (click)="dialog.set(true)">Plain button, dialog</button>
            <agl-button id="dialog" label="Dialog" (onClick)="dialog.set(true)" />
            <agl-button id="modeless" label="Dialog without a mask" (onClick)="modeless.set(true)" />
            <button type="button" id="save" (click)="save()">Save, {{ saves() }} times</button>
            <agl-button id="drawer" label="Drawer" (onClick)="drawer.set(true)" />
            <agl-button id="side" label="Drawer without a mask" (onClick)="side.set(true)" />
            <agl-button id="help" label="Drawer beside the page" (onClick)="help.set(true)" />
            <agl-button id="confirm" label="Confirm" (onClick)="ask()" />
            <agl-button id="popover" label="Popover" (onClick)="pop.toggle($event)" />
            <agl-button id="menu" label="Menu" (onClick)="list.toggle($event)" />
            <agl-button id="tiered" label="Tiered menu" (onClick)="tree.toggle($event)" />
            <agl-splitButton id="split" label="Save" [model]="items" />
        </p>
        <agl-table id="filter" [value]="people">
            <ng-template #header>
                <tr>
                    <th>Name <agl-columnFilter type="text" field="name" display="menu" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-person>
                <tr>
                    <td>{{ person.name }}</td>
                </tr>
            </ng-template>
        </agl-table>

        <agl-dialog header="A dialog" [modal]="true" [(visible)]="dialog"><input aria-label="In the dialog" /></agl-dialog>
        <agl-dialog header="No mask" [modal]="false" position="bottomright" [(visible)]="modeless"><input aria-label="In the dialog without a mask" /></agl-dialog>
        <agl-dialog header="Saving" [modal]="true" [closable]="false" [(visible)]="saving">Please wait.</agl-dialog>
        <agl-drawer header="A drawer" [(visible)]="drawer"><input aria-label="In the drawer" /></agl-drawer>
        <agl-drawer ariaLabel="A drawer without a mask" [modal]="false" [focusOnShow]="true" initialFocus="#note" position="right" [(visible)]="side">
            <input aria-label="In the drawer without a mask" />
            <input id="note" aria-label="Note" />
        </agl-drawer>
        <agl-drawer header="Help" [modal]="false" [focusOnShow]="true" [focusTrap]="false" position="right" [(visible)]="help"><input aria-label="Find in the help" /></agl-drawer>
        <p><input id="after" aria-label="After" /></p>
        <agl-confirmDialog />
        <agl-popover #pop><input aria-label="In the popover" /></agl-popover>
        <agl-menu #list [model]="items" [popup]="true" appendTo="body" />
        <agl-tieredMenu #tree [model]="items" [popup]="true" appendTo="body" />
    `
})
export class OpenerFocus {
    private readonly confirmation = inject(ConfirmationService);

    protected readonly dialog = signal(false);
    protected readonly modeless = signal(false);
    protected readonly saving = signal(false);
    protected readonly saves = signal(0);
    protected readonly drawer = signal(false);
    protected readonly side = signal(false);
    protected readonly help = signal(false);
    protected readonly items: MenuItem[] = [{ label: 'Copy' }, { label: 'Move' }];
    protected readonly people = [{ name: 'Ada' }, { name: 'Grace' }];

    protected save(): void {
        this.saves.update((n) => n + 1);
        this.saving.set(true);
    }

    protected ask(): void {
        this.confirmation.confirm({ header: 'Delete it?', message: 'This cannot be undone.' });
    }
}
