import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { ColorPickerModule } from '@anguless/angulux/colorpicker';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { DrawerModule } from '@anguless/angulux/drawer';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { PopoverModule } from '@anguless/angulux/popover';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';
import { SelectModule } from '@anguless/angulux/select';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';

/**
 * Where focus goes when a dialog, a drawer and a popover open, and where Tab takes it from there, for
 * e2e/probe-layer-focus.spec.ts. The three hold the same form, and `#named` says which part of it they
 * are told to focus. The others have no control, or lose the one they had while they save.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [
        ButtonModule,
        CheckboxModule,
        ColorPickerModule,
        DatePickerModule,
        DialogModule,
        DrawerModule,
        FormsModule,
        InputNumberModule,
        MultiSelectModule,
        NgTemplateOutlet,
        PasswordModule,
        PopoverModule,
        RadioButtonModule,
        SelectButtonModule,
        SelectModule,
        SplitButtonModule,
        ToggleButtonModule,
        ToggleSwitchModule
    ],
    template: `
        <h1>Layers and focus</h1>
        <p><input id="named" aria-label="Focus on" #named (input)="focus.set(named.value)" /></p>
        <p>
            <button type="button" id="dialog" (click)="open.set('dialog')">Dialog</button>
            <button type="button" id="drawer" (click)="open.set('drawer')">Drawer</button>
            <button type="button" id="popover" (click)="pop.toggle($event)">Popover</button>
            @for (layer of layers; track layer) {
                <button type="button" [id]="layer" (click)="open.set(layer)">{{ layer }}</button>
            }
        </p>

        <ng-template #form>
            <div style="display: grid; gap: 0.25rem">
                <input id="first" aria-label="First" />
                <agl-select id="select" [options]="options" ariaLabel="Select" />
                <agl-select id="editable" [options]="options" [editable]="true" ariaLabel="Editable select" />
                <agl-multiSelect id="multiselect" [options]="options" ariaLabel="Several" />
                <agl-datePicker id="datepicker" ariaLabel="Date" />
                <agl-inputNumber id="inputnumber" ariaLabel="Number" />
                <agl-password id="password" [feedback]="false" ariaLabel="Password" />
                <agl-checkbox id="checkbox" [binary]="true" ariaLabel="Check" />
                <agl-radioButton id="radiobutton" name="radio" value="a" ariaLabel="Radio" />
                <agl-toggleSwitch id="toggleswitch" ariaLabel="Switch" />
                <agl-toggleButton id="togglebutton" onLabel="On" offLabel="Off" />
                <agl-selectButton id="selectbutton" [options]="options" [(ngModel)]="choice" />
                <agl-colorPicker id="colorpicker" />
                <agl-splitButton id="splitbutton" label="Split" [model]="[{ label: 'Item' }]" />
                <agl-button id="button" label="Button" />
                <fieldset id="group">
                    <legend>Group</legend>
                    <input aria-label="In the group" />
                </fieldset>
                <h2 id="heading" tabindex="-1">Heading</h2>
                <p id="text">Text alone</p>
                <agl-select id="disabled" [options]="options" [disabled]="true" ariaLabel="Disabled" />
            </div>
        </ng-template>

        <agl-dialog header="The dialog" [modal]="true" [initialFocus]="focus()" [visible]="open() === 'dialog'" (visibleChange)="open.set($event ? 'dialog' : '')"><ng-container [ngTemplateOutlet]="form" /></agl-dialog>
        <agl-drawer header="The drawer" [initialFocus]="focus()" [visible]="open() === 'drawer'" (visibleChange)="open.set($event ? 'drawer' : '')"><ng-container [ngTemplateOutlet]="form" /></agl-drawer>
        <agl-popover #pop [initialFocus]="focus()"><ng-container [ngTemplateOutlet]="form" /></agl-popover>

        <agl-drawer header="Saving" [closable]="false" [visible]="open() === 'text-drawer'"><p>Please wait.</p></agl-drawer>
        <agl-drawer ariaLabel="Saving" [visible]="open() === 'headless-drawer'">
            <ng-template #headless><p>Please wait.</p></ng-template>
        </agl-drawer>
        <agl-dialog ariaLabel="Saving" [modal]="true" [visible]="open() === 'headless-dialog'">
            <ng-template #headless><p>Please wait.</p></ng-template>
        </agl-dialog>
        <agl-dialog header="Edit" [modal]="true" [closable]="false" [visible]="open() === 'busy-dialog'">
            <p>One moment.</p>
            <button type="button" [disabled]="busy()" (click)="busy.set(true)">Save</button>
        </agl-dialog>
        <agl-drawer header="Edit" [closable]="false" [visible]="open() === 'busy-drawer'">
            <p>One moment.</p>
            <button type="button" [disabled]="busy()" (click)="busy.set(true)">Save</button>
        </agl-drawer>
        <p><input id="after" aria-label="After" /></p>
    `
})
export class LayerFocus {
    protected readonly layers = ['text-drawer', 'headless-drawer', 'headless-dialog', 'busy-dialog', 'busy-drawer'];
    protected readonly focus = signal('');
    protected readonly open = signal('');
    protected readonly busy = signal(false);
    protected readonly options = ['One', 'Two', 'Three'];
    protected choice = 'Two';
}
