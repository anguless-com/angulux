import { Component, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, readonly } from '@angular/forms/signals';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { DialogModule } from '@anguless/angulux/dialog';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { PasswordModule } from '@anguless/angulux/password';
import { DrawerModule } from '@anguless/angulux/drawer';
import { MenuModule } from '@anguless/angulux/menu';
import { CheckboxModule } from '@anguless/angulux/checkbox';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { SelectModule } from '@anguless/angulux/select';
import { ColorPickerModule } from '@anguless/angulux/colorpicker';
import { RadioButtonModule } from '@anguless/angulux/radiobutton';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';
import { PopoverModule } from '@anguless/angulux/popover';
import { ConfirmDialogModule } from '@anguless/angulux/confirmdialog';
import { TabsModule } from '@anguless/angulux/tabs';
import { ToastModule } from '@anguless/angulux/toast';
import { ChipModule } from '@anguless/angulux/chip';
import { MessageModule } from '@anguless/angulux/message';
import { PaginatorModule } from '@anguless/angulux/paginator';
import { TextareaModule } from '@anguless/angulux/textarea';
import { ScrollerModule } from '@anguless/angulux/scroller';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { AvatarModule } from '@anguless/angulux/avatar';
import { TieredMenuModule } from '@anguless/angulux/tieredmenu';
import { TableModule } from '@anguless/angulux/table';
import { TreeTableModule } from '@anguless/angulux/treetable';
import { FileUploadModule } from '@anguless/angulux/fileupload';
import { ToggleSwitchModule } from '@anguless/angulux/toggleswitch';
import { FocusTrapModule } from '@anguless/angulux/focustrap';
import { TooltipModule } from '@anguless/angulux/tooltip';
import { ProgressBarModule } from '@anguless/angulux/progressbar';
import { TimelineModule } from '@anguless/angulux/timeline';
import { ConfirmationService, MenuItem, MessageService, TreeNode } from '@anguless/angulux/api';

/**
 * Scenes for defects a browser probe of a fresh consumer app found in a published version, one
 * per `?case=`. Each is driven by its own `e2e/probe-<case>.spec.ts`, which arrives with the fix.
 *
 * - `datepicker-keyboard`: a date picker inside a modal dialog at the top of the page, whose
 *   content is too short for the calendar, and one inside a box that scrolls, low in the box. Both
 *   calendars open below the edge of their box, which scrolls when focus moves into the calendar.
 * - `clear-icons`: fields with `showClear` and a value: a number that is disabled, one that is
 *   read-only, a password that is disabled, a number bound to a form control the page disables,
 *   and a number the user can change.
 * - `drawer-escape`: a drawer holding a button that opens a popup menu, and a password with its
 *   strength meter. Each answers Escape itself while it is open.
 * - `readonly-rule`: a Signal Form whose readonly rule a checkbox on the page turns on after the
 *   fields are shown: a Select and a MultiSelect with clear icons and chips, a number with a clear
 *   icon, and a checkbox.
 * - `overlay-keyboard`: a MultiSelect and a Select low in a modal dialog whose content is short,
 *   and a Select low in a box that scrolls. Their panels open below the edge of the box, which
 *   scrolls as the arrow keys bring the next option into view.
 * - `readonly-controls`: a Signal Form whose readonly rule a checkbox on the page turns on, over the
 *   controls that had no readonly input: a date picker with a clear icon and an inline one with a
 *   time and a button bar, a password with its meter, a colour picker and an inline one, a select
 *   button, a toggle button and two radio buttons.
 * - `popover-tab`: a popover appended to the body, as it is by default, opened from a button inside
 *   a modal dialog, with a field after the button in the dialog.
 * - `tabs-confirm-toast`: tabs in a modal dialog, a button that asks for a confirmation with the
 *   default `defaultFocus`, and a button that shows a sticky toast.
 * - `tabs-scroll`: scrollable tabs with navigator buttons, ten tabs in a box too narrow for them.
 * - `chip-message-close`: removable chips in a list the page drops them from, a closable message
 *   the page leaves in place, and messages with a `life` the page drops when they say they closed.
 * - `paginator-jump`: a paginator with both jump-to-page controls and a rows-per-page choice.
 * - `textarea-scroller`: a textarea with `autoResize` whose `onResize` writes a signal the page
 *   shows, and a virtual scroller over ten thousand rows that a button cuts to five.
 * - `menu-split-avatar`: a popup menu kept beside the button that opens it, with a button after it;
 *   a split button with no `expandAriaLabel` whose `onMenuHide` the page counts, with a button after
 *   it; an inline tiered menu; an avatar with an image and no name, and one with a name.
 * - `select-color-tab`: a Select and a MultiSelect with no header, each with a list long enough to
 *   scroll, and a ColorPicker, each named by a label for its inputId with its panel kept beside it
 *   and a button after it; a Password with its strength meter.
 * - `table-tree-date-keys`: a sortable, paged table with single selection and a column filter menu,
 *   between two buttons; a tree table with two open parents and a closed one; an inline DatePicker
 *   with a value and an `ariaLabel`, after a button.
 * - `upload-tabs-keys`: an uploader for several files with custom upload, between two buttons; tabs
 *   whose shown panel holds only text, and whose other panel holds a button, before a button.
 * - `dialogs-toggles-keys`: a maximizable dialog with neither a mask nor a focus trap, before a
 *   button; a button that asks for a confirmation; a SelectButton with a disabled option, between
 *   two buttons; a read-only ToggleSwitch and a read-only Checkbox, both on.
 * - `hidden-wrapper-keys`: a focus-trapped panel whose first and last controls sit inside hidden
 *   wrappers, between two buttons; a Drawer and a Popover whose first control (and, in the Popover,
 *   last control) sit inside hidden wrappers, before a button.
 * - `hidden-wrapper-overlays`: a persistent tooltip whose first and last links sit inside hidden
 *   wrappers, with a hidden control after its target; a DatePicker whose footer holds a hidden
 *   control and then a button; a Select appended to the body and a MultiSelect whose header and
 *   footer templates start and end with hidden controls; a Select whose footer holds only a hidden
 *   control; then a button.
 * - `datepicker-months`: inline DatePickers set to 15 December 2026: one month; two months; two
 *   months with `responsiveOptions` showing one below 1400px.
 * - `datepicker-time`: an inline DatePicker with the time, seconds and a 12-hour clock, set to
 *   15 December 2026, 10:30:00 AM.
 * - `datepicker-month-year`: inline DatePickers in the month view (set to March 2026) and the year
 *   view (set to 2026), each between two buttons.
 * - `tooltip-hover`: a button with a tooltip set as it comes, below it, and a button far from it.
 * - `rtl-arrows`: in a right-to-left section, tabs, an inline tiered menu, a tree table, inline
 *   DatePickers in the day, month and year views, and an inline ColorPicker.
 * - `named-undo-step`: a Drawer and a Dialog with only a header template, a toast whose message
 *   template holds an Undo button that clears it, and an InputNumber with a step of 0.1 set to 0.2.
 * - `names-tab-icons`: a SplitButton, a TreeTable with a header checkbox, a Table with a menu filter
 *   and a row filter that have an ariaLabel, a Select with virtual scrolling before a button, a
 *   Select and a MultiSelect with a filter named only by a label, and a checked Checkbox.
 * - `tiered-inline-focus`: a button that shows an inline TieredMenu, and an inline TieredMenu below
 *   a spacer taller than the window.
 * - `focus-rings`: Tabs whose shown panel holds only text, and a Scroller between two buttons.
 * - `reflow`: an inline DatePicker and a TreeTable wider than their box, a box that is narrow on a
 *   window of 320 px and wide on a desktop window.
 * - `forced-colors`: a checked Checkbox, two RadioButtons with one chosen, a ToggleSwitch on and one off, a ToggleButton
 *   on and one off, a Paginator, an inline DatePicker with a day chosen, a ProgressBar at 60 %, a Timeline, a ColorPicker,
 *   a Select and a MultiSelect, a Menu and a TieredMenu, and a Table and a TreeTable with a row selected.
 * - `keyboard-scroll`: in a box 240 px wide, a TreeTable whose rows are its only tab stops and a Table with a caption
 *   and resizable columns, both wider than the box; below, a Table that fits its box.
 */
const CASE = new URLSearchParams(location.search).get('case') ?? '';

@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ReactiveFormsModule, DatePickerModule, DialogModule, InputNumberModule, PasswordModule, DrawerModule, MenuModule, FormField, CheckboxModule, MultiSelectModule, SelectModule, ColorPickerModule, RadioButtonModule, SelectButtonModule, ToggleButtonModule, PopoverModule, ConfirmDialogModule, TabsModule, ToastModule, ChipModule, MessageModule, PaginatorModule, TextareaModule, ScrollerModule, SplitButtonModule, AvatarModule, TieredMenuModule, TableModule, TreeTableModule, FileUploadModule, ToggleSwitchModule, FocusTrapModule, TooltipModule, ProgressBarModule, TimelineModule],
    providers: [ConfirmationService, MessageService],
    template: `
        <h1>angulux — probe findings</h1>
        @switch (kase) {
            @case ('datepicker-keyboard') {
                <section id="sec-datepicker-keyboard">
                    <button id="dk-open" type="button" (click)="dialog.set(true)">Open the dialog</button>
                    <agl-dialog header="Pick a due date" [modal]="true" position="top" [contentStyle]="{ height: '120px' }" [visible]="dialog()" (visibleChange)="dialog.set($event)">
                        <label for="dk-dialog">Due</label>
                        <agl-datepicker inputId="dk-dialog" [(ngModel)]="due" />
                    </agl-dialog>

                    <div id="dk-box" style="height: 160px; overflow: auto; border: 1px solid">
                        <div style="height: 100px"></div>
                        <label for="dk-boxed">Start</label>
                        <agl-datepicker inputId="dk-boxed" [(ngModel)]="start" />
                        <div style="height: 400px"></div>
                    </div>
                </section>
            }
            @case ('clear-icons') {
                <section id="sec-clear-icons">
                    <label for="ci-number">Quantity</label>
                    <agl-inputnumber id="ci-number-field" inputId="ci-number" [showClear]="true" [(ngModel)]="quantity" />
                    <output id="ci-number-value">{{ quantity ?? 'null' }}</output>

                    <label for="ci-number-disabled">Quantity, disabled</label>
                    <agl-inputnumber id="ci-number-disabled-field" inputId="ci-number-disabled" [showClear]="true" [disabled]="true" [(ngModel)]="locked" />

                    <label for="ci-number-readonly">Quantity, read-only</label>
                    <agl-inputnumber id="ci-number-readonly-field" inputId="ci-number-readonly" [showClear]="true" [readonly]="true" [(ngModel)]="shown" />

                    <label for="ci-password-disabled">Password, disabled</label>
                    <agl-password id="ci-password-disabled-field" inputId="ci-password-disabled" [showClear]="true" [feedback]="false" [disabled]="true" [(ngModel)]="secret" />

                    <label for="ci-form">Amount, in a form</label>
                    <agl-inputnumber id="ci-form-field" inputId="ci-form" [showClear]="true" [formControl]="amount" />
                    <output id="ci-form-value">{{ amountValue() }}</output>
                    <button id="ci-form-toggle" type="button" (click)="amount.disable()">Disable the form</button>
                </section>
            }
            @case ('drawer-escape') {
                <section id="sec-drawer-escape">
                    <button id="de-open" type="button" (click)="drawer.set(true)">Open the drawer</button>
                    <agl-drawer header="Filters" [visible]="drawer()" (visibleChange)="drawer.set($event)">
                        <button id="de-menu-button" type="button" (click)="actions.toggle($event)">Actions</button>
                        <agl-menu #actions [model]="actionItems" [popup]="true" />
                        <label for="de-password">Password</label>
                        <agl-password inputId="de-password" [(ngModel)]="drawerPassword" />
                    </agl-drawer>
                </section>
            }
            @case ('readonly-rule') {
                <section id="sec-readonly-rule">
                    <label><input id="rr-lock" type="checkbox" [checked]="formLocked()" (change)="formLocked.set(!formLocked())" /> Read-only</label>
                    <label for="rr-city">City</label>
                    <agl-select id="rr-city-field" inputId="rr-city" [formField]="trip.city" [options]="cities" [showClear]="true" />
                    <label for="rr-stops">Stops</label>
                    <agl-multiselect id="rr-stops-field" inputId="rr-stops" [formField]="trip.stops" [options]="cities" display="chip" [showClear]="true" />
                    <label for="rr-nights">Nights</label>
                    <agl-inputnumber id="rr-nights-field" inputId="rr-nights" [formField]="trip.nights" [showClear]="true" />
                    <label for="rr-insured">Insured</label>
                    <agl-checkbox inputId="rr-insured" [formField]="trip.insured" [binary]="true" />
                    <output id="rr-value">{{ tripValue() }}</output>
                </section>
            }
            @case ('overlay-keyboard') {
                <section id="sec-overlay-keyboard">
                    <button id="ok-open" type="button" (click)="fruitDialog.set(true)">Open the dialog</button>
                    <agl-dialog header="Pick fruit" [modal]="true" position="top" [contentStyle]="{ height: '160px' }" [visible]="fruitDialog()" (visibleChange)="fruitDialog.set($event)">
                        <div style="height: 90px"></div>
                        <label for="ok-multi">Fruits</label>
                        <agl-multiselect inputId="ok-multi" [options]="fruits" [(ngModel)]="pickedFruits" />
                        <output id="ok-multi-value">{{ pickedFruits.join(',') || 'none' }}</output>
                        <div style="height: 40px"></div>
                        <label for="ok-select">Fruit</label>
                        <agl-select inputId="ok-select" [options]="fruits" [(ngModel)]="fruit" />
                        <output id="ok-select-value">{{ fruit ?? 'null' }}</output>
                        <div style="height: 300px"></div>
                    </agl-dialog>

                    <div id="ok-box" style="height: 160px; overflow: auto; border: 1px solid">
                        <div style="height: 100px"></div>
                        <label for="ok-boxed">Fruit</label>
                        <agl-select inputId="ok-boxed" [options]="fruits" [(ngModel)]="boxedFruit" />
                        <output id="ok-boxed-value">{{ boxedFruit ?? 'null' }}</output>
                        <div style="height: 400px"></div>
                    </div>
                </section>
            }
            @case ('readonly-controls') {
                <section id="sec-readonly-controls">
                    <label><input id="rc-lock" type="checkbox" [checked]="bookingLocked()" (change)="bookingLocked.set(!bookingLocked())" /> Read-only</label>
                    <label for="rc-due">Due</label>
                    <agl-datepicker id="rc-due-field" inputId="rc-due" [formField]="booking.due" [showClear]="true" [showIcon]="true" />
                    <span id="rc-check-in-label">Check-in</span>
                    <agl-datepicker id="rc-check-in-field" [formField]="booking.checkIn" [inline]="true" [showTime]="true" [showButtonBar]="true" ariaLabelledBy="rc-check-in-label" />
                    <label for="rc-secret">Password</label>
                    <agl-password id="rc-secret-field" inputId="rc-secret" [formField]="booking.secret" [showClear]="true" />
                    <label for="rc-colour">Colour</label>
                    <agl-colorpicker id="rc-colour-field" inputId="rc-colour" [formField]="booking.colour" />
                    <span id="rc-tone-label">Tone</span>
                    <agl-colorpicker id="rc-tone-field" [formField]="booking.tone" [inline]="true" />
                    <span id="rc-size-label">Size</span>
                    <agl-selectbutton id="rc-size-field" [formField]="booking.size" [options]="sizes" ariaLabelledBy="rc-size-label" />
                    <label for="rc-express">Express</label>
                    <agl-togglebutton id="rc-express-field" inputId="rc-express" [formField]="booking.express" onLabel="Express" offLabel="Standard" />
                    <agl-radiobutton inputId="rc-aisle" [formField]="booking.seat" value="aisle" /><label for="rc-aisle">Aisle</label>
                    <agl-radiobutton inputId="rc-window" [formField]="booking.seat" value="window" /><label for="rc-window">Window</label>
                    <output id="rc-value">{{ bookingValue() }}</output>
                </section>
            }
            @case ('popover-tab') {
                <section id="sec-popover-tab">
                    <button id="pt-open" type="button" (click)="taskDialog.set(true)">Open the dialog</button>
                    <agl-dialog header="Edit the task" [modal]="true" [visible]="taskDialog()" (visibleChange)="taskDialog.set($event)">
                        <button id="pt-note" type="button" (click)="note.toggle($event)">Add a note</button>
                        <label for="pt-due">Due</label>
                        <input id="pt-due" />
                        <agl-popover #note>
                            <label for="pt-text">Note</label>
                            <input id="pt-text" />
                            <button id="pt-done" type="button" (click)="note.hide()">Done</button>
                        </agl-popover>
                    </agl-dialog>
                </section>
            }
            @case ('tabs-confirm-toast') {
                <section id="sec-tabs-confirm-toast">
                    <agl-toast />
                    <agl-confirmdialog />
                    <button id="tct-open" type="button" (click)="settingsDialog.set(true)">Open the settings</button>
                    <agl-dialog header="Settings" [modal]="true" [visible]="settingsDialog()" (visibleChange)="settingsDialog.set($event)">
                        <agl-tabs value="general">
                            <agl-tablist>
                                <agl-tab value="general">General</agl-tab>
                                <agl-tab value="privacy">Privacy</agl-tab>
                            </agl-tablist>
                            <agl-tabpanels>
                                <agl-tabpanel value="general"><p>General settings</p></agl-tabpanel>
                                <agl-tabpanel value="privacy"><p>Privacy settings</p></agl-tabpanel>
                            </agl-tabpanels>
                        </agl-tabs>
                    </agl-dialog>
                    <button id="tct-save" type="button" (click)="askToSave()">Save</button>
                    <output id="tct-result">{{ saveResult() }}</output>
                    <button id="tct-notify" type="button" (click)="notify()">Notify</button>
                </section>
            }
            @case ('chip-message-close') {
                <section id="sec-chip-message-close">
                    <button id="cmc-before" type="button">Before the tags</button>
                    @for (tag of tags(); track tag) {
                        <agl-chip [label]="tag" [removable]="true" (onRemove)="dropTag(tag)" />
                    }
                    <output id="cmc-tags">{{ tags().join(',') }}</output>
                    <button id="cmc-before-note" type="button">Before the note</button>
                    <agl-message id="cmc-note" severity="info" [closable]="true" (onClose)="noteCloses.set(noteCloses() + 1)">Saved</agl-message>
                    <output id="cmc-note-closes">{{ noteCloses() }}</output>
                    <button id="cmc-notify" type="button" (click)="addNote()">Notify</button>
                    @for (note of notes(); track note) {
                        <agl-message class="cmc-timed" severity="success" [life]="3000" (onClose)="dropNote(note)">{{ note }}</agl-message>
                    }
                    <output id="cmc-notes">{{ notes().length }}</output>
                </section>
            }
            @case ('paginator-jump') {
                <section id="sec-paginator-jump">
                    <agl-paginator [rows]="10" [totalRecords]="95" [showJumpToPageInput]="true" [showJumpToPageDropdown]="true" [rowsPerPageOptions]="[10, 20]" />
                </section>
            }
            @case ('textarea-scroller') {
                <section id="sec-textarea-scroller">
                    <label for="tsc-note">Note</label>
                    <textarea id="tsc-note" aglTextarea [autoResize]="true" rows="1" cols="30" (onResize)="resizes.set(resizes() + 1)"></textarea>
                    <output id="tsc-resizes">{{ resizes() }}</output>
                    <agl-scroller #list [items]="listRows()" [itemSize]="40" scrollHeight="200px">
                        <ng-template #item let-row>
                            <div class="tsc-row" style="height: 40px">{{ row }}</div>
                        </ng-template>
                    </agl-scroller>
                    <button id="tsc-far" type="button" (click)="list.scrollToIndex(5000)">Go far down</button>
                    <button id="tsc-few" type="button" (click)="listRows.set(fiveRows)">Keep five rows</button>
                </section>
            }
            @case ('menu-split-avatar') {
                <section id="sec-menu-split-avatar">
                    <button id="msa-before" type="button">Before the menu</button>
                    <button id="msa-open" type="button" aria-haspopup="menu" (click)="actionsMenu.toggle($event)">Actions</button>
                    <agl-menu #actionsMenu [model]="menuActions" [popup]="true" ariaLabel="Actions" />
                    <button id="msa-after" type="button">After the menu</button>
                    <output id="msa-ran">{{ ran().join(',') }}</output>
                    <agl-splitbutton id="msa-split" label="Save" [model]="splitActions" (onClick)="runAction('save')" (onMenuHide)="menuHides.set(menuHides() + 1)" />
                    <output id="msa-hides">{{ menuHides() }}</output>
                    <button id="msa-after-split" type="button">After the split button</button>
                    <agl-tieredmenu id="msa-tiered" [model]="tieredActions" ariaLabel="Document" />
                    <agl-avatar id="msa-photo" [image]="photo" />
                    <agl-avatar id="msa-named" [image]="photo" ariaLabel="Ann" />
                </section>
            }
            @case ('select-color-tab') {
                <section id="sec-select-color-tab">
                    <label for="sct-select">Trip city</label>
                    <agl-select inputId="sct-select" [options]="manyCities" [(ngModel)]="tripCity" placeholder="Pick a city" />
                    <button id="sct-after-select" type="button">After the city</button>
                    <label for="sct-multi">Stops</label>
                    <agl-multiselect inputId="sct-multi" [options]="manyCities" [(ngModel)]="tripStops" [showHeader]="false" />
                    <button id="sct-after-multi" type="button">After the stops</button>
                    <label for="sct-color">Background</label>
                    <agl-colorpicker inputId="sct-color" [(ngModel)]="tripColour" />
                    <button id="sct-after-color" type="button">After the colour</button>
                    <label for="sct-password">New password</label>
                    <agl-password inputId="sct-password" [(ngModel)]="tripSecret" [feedback]="true" />
                </section>
            }
            @case ('table-tree-date-keys') {
                <section id="sec-table-tree-date-keys">
                    <button id="ttd-before" type="button">Before the table</button>
                    <agl-table [value]="crops" dataKey="id" selectionMode="single" [(selection)]="crop" [paginator]="true" [rows]="2">
                        <ng-template #header>
                            <tr>
                                <th aglSortableColumn="name">Crop <agl-sortIcon field="name" /> <agl-columnFilter field="name" display="menu" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-item let-i="rowIndex">
                            <tr [aglSelectableRow]="item" [aglSelectableRowIndex]="i">
                                <td>{{ item.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                    <button id="ttd-after" type="button">After the table</button>
                    <agl-treetable [value]="regions">
                        <ng-template #body let-rowNode let-rowData="rowData">
                            <tr [ttRow]="rowNode">
                                <td><agl-treeTableToggler [rowNode]="rowNode" />{{ rowData.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-treetable>
                    <button id="ttd-before-date" type="button">Before the date</button>
                    <agl-datepicker [inline]="true" ariaLabel="Harvest day" [(ngModel)]="harvest" />
                </section>
            }
            @case ('upload-template') {
                <section id="sec-upload-template">
                    <agl-fileupload name="docs" [multiple]="true" [customUpload]="true">
                        <ng-template #file let-file>
                            <div class="upload-row">{{ file.name }}</div>
                        </ng-template>
                    </agl-fileupload>
                </section>
            }
            @case ('upload-tabs-keys') {
                <section id="sec-upload-tabs-keys">
                    <button id="utk-before" type="button">Before the uploader</button>
                    <agl-fileupload name="docs" [multiple]="true" [customUpload]="true" />
                    <button id="utk-after" type="button">After the uploader</button>
                    <agl-tabs value="text">
                        <agl-tablist>
                            <agl-tab value="text">Text</agl-tab>
                            <agl-tab value="form">Form</agl-tab>
                        </agl-tablist>
                        <agl-tabpanels>
                            <agl-tabpanel value="text"><p>Only text here.</p></agl-tabpanel>
                            <agl-tabpanel value="form"><button id="utk-in-panel" type="button">In the panel</button></agl-tabpanel>
                        </agl-tabpanels>
                    </agl-tabs>
                    <button id="utk-after-tabs" type="button">After the tabs</button>
                </section>
            }
            @case ('dialogs-toggles-keys') {
                <section id="sec-dialogs-toggles-keys">
                    <button id="dtk-open" type="button" (click)="notesDialog.set(true)">Open notes</button>
                    <agl-dialog header="Notes" [visible]="notesDialog()" (visibleChange)="notesDialog.set($event)" [maximizable]="true" [focusTrap]="false" [style]="{ width: '360px' }">
                        <button id="dtk-in-dialog" type="button">In the notes</button>
                    </agl-dialog>
                    <button id="dtk-after-dialog" type="button">After the notes</button>
                    <agl-confirmdialog />
                    <button id="dtk-ask" type="button" (click)="askToDiscard()">Discard</button>
                    <span id="dtk-view-label">View</span>
                    <agl-selectbutton [options]="views" optionLabel="label" optionValue="value" optionDisabled="off" [(ngModel)]="view" ariaLabelledBy="dtk-view-label" />
                    <button id="dtk-after-views" type="button">After the views</button>
                    <label for="dtk-switch">Locked switch</label>
                    <agl-toggleswitch inputId="dtk-switch" [ngModel]="true" [readonly]="true" />
                    <agl-checkbox inputId="dtk-box" [binary]="true" [ngModel]="true" [readonly]="true" />
                    <label for="dtk-box">Locked box</label>
                </section>
            }
            @case ('hidden-wrapper-keys') {
                <section id="sec-hidden-wrapper-keys">
                    <button id="hwk-before" type="button">Before the panel</button>
                    <div aglFocusTrap role="group" aria-label="Search panel">
                        <div hidden><button id="hwk-more" type="button">More options</button></div>
                        <input id="hwk-keyword" aria-label="Keyword" />
                        <button id="hwk-search" type="button">Search</button>
                        <div hidden><button id="hwk-advanced" type="button">Advanced</button></div>
                    </div>
                    <button id="hwk-after-panel" type="button">After the panel</button>
                    <button id="hwk-open-filters" type="button" (click)="filtersOpen.set(true)">Open filters</button>
                    <agl-drawer header="Filters" [visible]="filtersOpen()" (visibleChange)="filtersOpen.set($event)">
                        <div hidden><button id="hwk-saved" type="button">Saved filters</button></div>
                        <input id="hwk-filter-keyword" aria-label="Filter keyword" />
                    </agl-drawer>
                    <button id="hwk-shipping" type="button" (click)="shipping.toggle($event)">Shipping</button>
                    <agl-popover #shipping ariaLabel="Shipping options">
                        <div hidden><a id="hwk-rates" href="#sec-hidden-wrapper-keys">Rates</a></div>
                        <button id="hwk-express" type="button">Express</button>
                        <button id="hwk-standard" type="button">Standard</button>
                        <div hidden><button id="hwk-pickup" type="button">Pickup</button></div>
                    </agl-popover>
                    <button id="hwk-after" type="button">After shipping</button>
                </section>
            }
            @case ('hidden-wrapper-overlays') {
                <section id="sec-hidden-wrapper-overlays">
                    <button id="hwo-tip-before" type="button">Before the rates</button>
                    <button id="hwo-tip" type="button" [aglTooltip]="hwoRates" [autoHide]="false" tooltipPosition="bottom">Rates</button>
                    <div hidden><button id="hwo-tip-gone" type="button">Old rates</button></div>
                    <button id="hwo-tip-after" type="button">After the rates</button>
                    <ng-template #hwoRates>
                        <span hidden><a id="hwo-tip-archive" href="#sec-hidden-wrapper-overlays">Archive</a></span>
                        <a id="hwo-tip-link" href="#sec-hidden-wrapper-overlays">Rate table</a>
                        <span hidden><a id="hwo-tip-print" href="#sec-hidden-wrapper-overlays">Print</a></span>
                    </ng-template>
                    <label for="hwo-date">Delivery date</label>
                    <agl-datepicker inputId="hwo-date" [showButtonBar]="true" [(ngModel)]="hwoDate">
                        <ng-template #footer>
                            <div hidden><button id="hwo-date-holidays" type="button">Holidays</button></div>
                            <button id="hwo-date-hours" type="button">Opening hours</button>
                        </ng-template>
                    </agl-datepicker>
                    <button id="hwo-date-after" type="button">After the date</button>
                    <agl-select inputId="hwo-city" ariaLabel="City" appendTo="body" [options]="hwoCities" [(ngModel)]="hwoCity">
                        <ng-template #header>
                            <div hidden><button id="hwo-city-nearby" type="button">Nearby</button></div>
                            <button id="hwo-city-recent" type="button">Recent</button>
                        </ng-template>
                        <ng-template #footer>
                            <button id="hwo-city-add" type="button">Add a city</button>
                            <div hidden><button id="hwo-city-import" type="button">Import</button></div>
                        </ng-template>
                    </agl-select>
                    <agl-select inputId="hwo-region" ariaLabel="Region" [options]="hwoCities" [(ngModel)]="hwoRegion">
                        <ng-template #footer>
                            <div hidden><button id="hwo-region-manage" type="button">Manage regions</button></div>
                        </ng-template>
                    </agl-select>
                    <button id="hwo-region-after" type="button">After the region</button>
                    <agl-multiselect inputId="hwo-tags" ariaLabel="Tags" [showHeader]="false" [options]="hwoCities" [(ngModel)]="hwoTags">
                        <ng-template #header>
                            <div hidden><button id="hwo-tags-suggested" type="button">Suggested</button></div>
                            <button id="hwo-tags-popular" type="button">Popular</button>
                        </ng-template>
                        <ng-template #footer>
                            <button id="hwo-tags-new" type="button">New tag</button>
                            <div hidden><button id="hwo-tags-import" type="button">Import</button></div>
                        </ng-template>
                    </agl-multiselect>
                    <button id="hwo-after" type="button">After the lists</button>
                </section>
            }
            @case ('datepicker-months') {
                <section id="sec-datepicker-months">
                    <agl-datepicker class="dpm-one" [inline]="true" ariaLabel="Due date" [(ngModel)]="dpmOne" />
                    <agl-datepicker class="dpm-two" [inline]="true" ariaLabel="Trip dates" [numberOfMonths]="2" [(ngModel)]="dpmTwo" />
                    <agl-datepicker class="dpm-narrow" [inline]="true" ariaLabel="Stay dates" [numberOfMonths]="2" [responsiveOptions]="dpmNarrow" [(ngModel)]="dpmStay" />
                </section>
            }
            @case ('datepicker-time') {
                <section id="sec-datepicker-time">
                    <agl-datepicker class="dpt-call" [inline]="true" ariaLabel="Call" [showTime]="true" [showSeconds]="true" hourFormat="12" [(ngModel)]="dptCall" />
                </section>
            }
            @case ('datepicker-month-year') {
                <section id="sec-datepicker-month-year">
                    <button id="dpy-month-before" type="button">Before the month</button>
                    <agl-datepicker class="dpy-month" [inline]="true" view="month" ariaLabel="Report month" [(ngModel)]="dpyMonth" />
                    <button id="dpy-month-after" type="button">After the month</button>
                    <button id="dpy-year-before" type="button">Before the year</button>
                    <agl-datepicker class="dpy-year" [inline]="true" view="year" ariaLabel="Fiscal year" [(ngModel)]="dpyYear" />
                    <button id="dpy-year-after" type="button">After the year</button>
                </section>
            }
            @case ('tooltip-hover') {
                <section id="sec-tooltip-hover">
                    <button id="tph-save" type="button" aglTooltip="Save the draft, with its attachments" tooltipPosition="bottom">Save</button>
                    <p><button id="tph-away" type="button" style="margin-top: 12rem">Far away</button></p>
                </section>
            }
            @case ('rtl-arrows') {
                <section id="sec-rtl-arrows" dir="rtl">
                    <agl-tabs value="a">
                        <agl-tablist>
                            <agl-tab value="a">First</agl-tab>
                            <agl-tab value="b">Second</agl-tab>
                            <agl-tab value="c">Third</agl-tab>
                        </agl-tablist>
                        <agl-tabpanels>
                            <agl-tabpanel value="a">First panel</agl-tabpanel>
                            <agl-tabpanel value="b">Second panel</agl-tabpanel>
                            <agl-tabpanel value="c">Third panel</agl-tabpanel>
                        </agl-tabpanels>
                    </agl-tabs>
                    <div style="width: 14rem"><agl-tieredmenu [model]="tieredActions" ariaLabel="Main" /></div>
                    <agl-treetable [value]="regions">
                        <ng-template #body let-rowNode let-rowData="rowData">
                            <tr [ttRow]="rowNode">
                                <td><agl-treeTableToggler [rowNode]="rowNode" />{{ rowData.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-treetable>
                    <agl-datepicker class="rtl-day" [inline]="true" ariaLabel="Harvest day" [(ngModel)]="harvest" />
                    <agl-datepicker class="rtl-month" [inline]="true" view="month" ariaLabel="Report month" [(ngModel)]="dpyMonth" />
                    <agl-datepicker class="rtl-year" [inline]="true" view="year" ariaLabel="Fiscal year" [(ngModel)]="dpyYear" />
                    <agl-colorpicker id="rtl-colour" [inline]="true" [(ngModel)]="rtlColour" />
                </section>
            }
            @case ('tabs-scroll') {
                <section id="sec-tabs-scroll" style="width: 420px">
                    <agl-tabs [value]="1" [scrollable]="true">
                        <agl-tablist>
                            @for (n of tabNumbers; track n) {
                                <agl-tab [value]="n">Tab number {{ n }}</agl-tab>
                            }
                        </agl-tablist>
                    </agl-tabs>
                </section>
            }
            @case ('named-undo-step') {
                <section id="sec-named-undo-step">
                    <button type="button" id="nu-drawer-open" (click)="tplDrawer.set(true)">Open filters</button>
                    <agl-drawer position="left" [visible]="tplDrawer()" (visibleChange)="tplDrawer.set($event)">
                        <ng-template #header><h2>Filters</h2></ng-template>
                        <input aria-label="Keyword" />
                    </agl-drawer>
                    <button type="button" id="nu-dialog-open" (click)="tplDialog.set(true)">Open notes</button>
                    <agl-dialog [visible]="tplDialog()" (visibleChange)="tplDialog.set($event)" [modal]="true">
                        <ng-template #header><h2>Notes</h2></ng-template>
                        <input aria-label="Note" />
                    </agl-dialog>
                    <agl-toast key="undo">
                        <ng-template #message let-message>
                            <span>{{ message.summary }}</span>
                            <button type="button" (click)="undoDelete()">Undo</button>
                        </ng-template>
                    </agl-toast>
                    <button type="button" id="nu-delete" (click)="deleteRow()">Delete row</button>
                    <label for="nu-ratio">Ratio</label>
                    <agl-inputnumber inputId="nu-ratio" [formControl]="ratio" mode="decimal" [step]="0.1" [maxFractionDigits]="2" />
                    <output id="nu-ratio-value">{{ ratioValue() }}</output>
                </section>
            }
            @case ('focus-rings') {
                <section id="sec-focus-rings">
                    <agl-tabs value="0">
                        <agl-tablist>
                            <agl-tab value="0">Overview</agl-tab>
                            <agl-tab value="1">Details</agl-tab>
                        </agl-tablist>
                        <agl-tabpanels>
                            <agl-tabpanel value="0"><p>Text-only panel.</p></agl-tabpanel>
                            <agl-tabpanel value="1"><p>Second panel.</p></agl-tabpanel>
                        </agl-tabpanels>
                    </agl-tabs>
                    <button type="button" id="fr-before">Before the list</button>
                    <agl-scroller id="fr-list" [items]="frItems" [itemSize]="40" scrollHeight="200px" [style]="{ width: '16rem' }">
                        <ng-template #item let-item>
                            <div style="height: 40px">{{ item }}</div>
                        </ng-template>
                    </agl-scroller>
                    <button type="button" id="fr-after">After the list</button>
                </section>
            }
            @case ('reflow') {
                <section id="sec-reflow">
                    <div id="rf-box" style="width: 40rem; max-width: 75%">
                        <agl-datepicker [inline]="true" ariaLabel="Harvest day" [(ngModel)]="harvest" />
                        <agl-treetable [value]="regions" [tableStyle]="{ 'min-width': '36rem' }">
                            <ng-template #header>
                                <tr>
                                    <th>Region</th>
                                    <th>Manager</th>
                                    <th>Last column</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-rowNode let-rowData="rowData">
                                <tr [ttRow]="rowNode">
                                    <td><agl-treeTableToggler [rowNode]="rowNode" />{{ rowData.name }}</td>
                                    <td>Team lead</td>
                                    <td>Last column</td>
                                </tr>
                            </ng-template>
                        </agl-treetable>
                    </div>
                </section>
            }
            @case ('forced-colors') {
                <section id="sec-forced-colors">
                    <agl-checkbox inputId="fc-agree" [(ngModel)]="fcAgree" [binary]="true" />
                    <label for="fc-agree">Agree</label>
                    <agl-radiobutton id="fc-tea" inputId="fc-tea-input" name="fc-drink" value="tea" [(ngModel)]="fcDrink" />
                    <label for="fc-tea-input">Tea</label>
                    <agl-radiobutton id="fc-coffee" inputId="fc-coffee-input" name="fc-drink" value="coffee" [(ngModel)]="fcDrink" />
                    <label for="fc-coffee-input">Coffee</label>
                    <agl-toggleswitch id="fc-on" [(ngModel)]="fcOn" ariaLabel="Alerts" />
                    <agl-toggleswitch id="fc-off" [(ngModel)]="fcOff" ariaLabel="Sounds" />
                    <agl-togglebutton id="fc-bold" onLabel="Bold" offLabel="Bold" [(ngModel)]="fcBold" />
                    <agl-togglebutton id="fc-italic" onLabel="Italic" offLabel="Italic" [(ngModel)]="fcItalic" />
                    <agl-paginator id="fc-pages" [rows]="10" [totalRecords]="50" />
                    <agl-datepicker id="fc-day" [inline]="true" ariaLabel="Harvest day" [(ngModel)]="harvest" />
                    <agl-progressbar id="fc-progress" [value]="60" aria-label="Upload progress" />
                    <agl-timeline id="fc-events" [value]="fcEvents">
                        <ng-template #content let-event>{{ event }}</ng-template>
                    </agl-timeline>
                    <label for="fc-colour-input">Colour</label>
                    <agl-colorpicker id="fc-colour" inputId="fc-colour-input" [(ngModel)]="fcColour" />
                    <label for="fc-fruit">Fruit</label>
                    <agl-select id="fc-fruit-host" inputId="fc-fruit" [options]="ntFruits" [(ngModel)]="fcFruit" />
                    <label for="fc-fruits">Fruits</label>
                    <agl-multiselect id="fc-fruits-host" inputId="fc-fruits" [options]="ntFruits" [(ngModel)]="fcFruits" />
                    <agl-menu id="fc-menu" [model]="fcItems" ariaLabel="File actions" />
                    <agl-tieredMenu id="fc-tiered" [model]="fcItems" ariaLabel="More actions" />
                    <agl-table id="fc-table" [value]="ntPeople" dataKey="id" selectionMode="single" [(selection)]="fcPerson">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                                <th>City</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-person let-rowIndex="rowIndex">
                            <tr [aglSelectableRow]="person" [aglSelectableRowIndex]="rowIndex">
                                <td>{{ person.name }}</td>
                                <td>{{ person.city }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                    <agl-treetable id="fc-tree" [value]="ntNodes" selectionMode="single" [(selection)]="fcNode">
                        <ng-template #header>
                            <tr>
                                <th>Team</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-rowNode let-rowData="rowData">
                            <tr [ttRow]="rowNode" [ttSelectableRow]="rowNode">
                                <td>{{ rowData.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-treetable>
                </section>
            }
            @case ('keyboard-scroll') {
                <section id="sec-keyboard-scroll">
                    <button type="button" id="ks-before">Before the tables</button>
                    <div id="ks-narrow" style="width: 240px">
                        <agl-treetable id="ks-tree" [value]="regions" [tableStyle]="{ 'min-width': '36rem' }">
                            <ng-template #header>
                                <tr>
                                    <th>Region</th>
                                    <th>Manager</th>
                                    <th>Last column</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-rowNode let-rowData="rowData">
                                <tr [ttRow]="rowNode">
                                    <td><agl-treeTableToggler [rowNode]="rowNode" />{{ rowData.name }}</td>
                                    <td>Team lead</td>
                                    <td>Last column</td>
                                </tr>
                            </ng-template>
                        </agl-treetable>
                        <agl-table id="ks-table" [value]="ntPeople" [resizableColumns]="true" [tableStyle]="{ 'min-width': '36rem' }">
                            <ng-template #caption>Orders</ng-template>
                            <ng-template #header>
                                <tr>
                                    <th aglResizableColumn>Name</th>
                                    <th aglResizableColumn>City</th>
                                    <th>Last column</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-person>
                                <tr>
                                    <td>{{ person.name }}</td>
                                    <td>{{ person.city }}</td>
                                    <td>Last column</td>
                                </tr>
                            </ng-template>
                        </agl-table>
                    </div>
                    <agl-table id="ks-fits" [value]="ntPeople">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                                <th>City</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-person>
                            <tr>
                                <td>{{ person.name }}</td>
                                <td>{{ person.city }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                    <button type="button" id="ks-after">After the tables</button>
                </section>
            }
            @case ('timeline-scroll') {
                <section id="sec-timeline-scroll">
                    <button type="button" id="tl-before">Before the timelines</button>
                    <!-- Three quarters of the window, as a card's padding leaves on a phone: at 320 px the events do not fit. -->
                    <div style="max-width: 75%">
                        <agl-timeline id="tl-deliveries" [value]="tlEvents" layout="horizontal" align="top">
                            <ng-template #content let-event>{{ event }}</ng-template>
                        </agl-timeline>
                    </div>
                    <agl-timeline id="tl-short" [value]="tlShort" layout="horizontal" align="top">
                        <ng-template #content let-event>{{ event }}</ng-template>
                    </agl-timeline>
                    <agl-timeline id="tl-vertical" [value]="tlEvents">
                        <ng-template #content let-event>{{ event }}</ng-template>
                    </agl-timeline>
                    <button type="button" id="tl-after">After the timelines</button>
                </section>
            }
            @case ('tiered-inline-focus') {
                <section id="sec-tiered-inline-focus">
                    <button type="button" id="tf-show" (click)="tfShown.set(true)">Show actions</button>
                    @if (tfShown()) {
                        <agl-tieredMenu id="tf-late" [model]="tieredActions" ariaLabel="Late actions" />
                    }
                    <div style="height: 1600px">Spacer</div>
                    <agl-tieredMenu id="tf-far" [model]="tieredActions" ariaLabel="Far actions" />
                </section>
            }
            @case ('names-tab-icons') {
                <section id="sec-names-tab-icons">
                    <agl-splitbutton id="nt-split" label="Save" [model]="splitActions" />
                    <agl-treetable [value]="ntNodes" dataKey="key" selectionMode="checkbox" [(selection)]="ntPicked">
                        <ng-template #header>
                            <tr>
                                <th><agl-treeTableHeaderCheckbox /> Team</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-rowNode let-rowData="rowData">
                            <tr [ttRow]="rowNode">
                                <td><agl-treeTableCheckbox [value]="rowNode" />{{ rowData.name }}</td>
                            </tr>
                        </ng-template>
                    </agl-treetable>
                    <agl-table [value]="ntPeople" dataKey="id">
                        <ng-template #header>
                            <tr>
                                <th id="nt-menu-filter">Name <agl-columnFilter type="text" field="name" display="menu" ariaLabel="Filter by name" /></th>
                                <th>City</th>
                            </tr>
                            <tr>
                                <th></th>
                                <th id="nt-row-filter"><agl-columnFilter type="text" field="city" ariaLabel="Filter by city" /></th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-person>
                            <tr>
                                <td>{{ person.name }}</td>
                                <td>{{ person.city }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                    <label for="nt-number">Number</label>
                    <agl-select inputId="nt-number" [options]="ntNumbers" optionLabel="label" [(ngModel)]="ntNumber" [virtualScroll]="true" [virtualScrollItemSize]="38" scrollHeight="200px" />
                    <button type="button" id="nt-after">After</button>
                    <label for="nt-fruit">Fruit</label>
                    <agl-select inputId="nt-fruit" [options]="ntFruits" [(ngModel)]="ntFruit" [filter]="true" />
                    <label for="nt-cities">Cities</label>
                    <agl-multiselect id="nt-cities-host" inputId="nt-cities" [options]="ntFruits" [(ngModel)]="ntCities" [filter]="true" />
                    <agl-checkbox inputId="nt-agree" [(ngModel)]="ntAgree" [binary]="true" />
                    <label for="nt-agree">I agree</label>
                </section>
            }
        }
    `
})
export class Probes {
    readonly kase = CASE;

    readonly dialog = signal(false);
    due: Date | null = null;
    start: Date | null = null;

    quantity: number | null = 5;
    locked: number | null = 42;
    shown: number | null = 7;
    secret: string | null = 'secret';
    readonly amount = new FormControl<number | null>(12);
    readonly amountValue = signal<number | null>(12);

    readonly tabNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    readonly tags = signal(['red', 'green', 'blue']);
    readonly noteCloses = signal(0);
    readonly notes = signal<string[]>([]);
    private noteCount = 0;

    dropTag(tag: string) {
        this.tags.update((tags) => tags.filter((t) => t !== tag));
    }

    addNote() {
        this.noteCount++;
        this.notes.update((notes) => [...notes, `Note ${this.noteCount}`]);
    }

    dropNote(note: string) {
        this.notes.update((notes) => notes.filter((n) => n !== note));
    }

    readonly resizes = signal(0);
    readonly listRows = signal(Array.from({ length: 10000 }, (_, i) => `Row ${i}`));
    readonly fiveRows = ['Row 0', 'Row 1', 'Row 2', 'Row 3', 'Row 4'];

    readonly ran = signal<string[]>([]);
    readonly menuHides = signal(0);
    readonly menuActions: MenuItem[] = [
        { label: 'Edit', command: () => this.runAction('edit') },
        { label: 'Delete', command: () => this.runAction('delete') }
    ];
    readonly splitActions: MenuItem[] = [
        { label: 'Update', command: () => this.runAction('update') },
        { label: 'Remove', command: () => this.runAction('remove') }
    ];
    readonly tieredActions: MenuItem[] = [{ label: 'File', items: [{ label: 'New' }, { label: 'Open' }] }, { label: 'Print' }];
    readonly photo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#369"/></svg>');

    runAction(action: string) {
        this.ran.update((ran) => [...ran, action]);
    }

    readonly settingsDialog = signal(false);
    readonly saveResult = signal('none');
    private readonly confirmations = inject(ConfirmationService);
    private readonly messages = inject(MessageService);

    askToSave() {
        this.confirmations.confirm({
            header: 'Save the changes?',
            message: 'They replace the saved version.',
            accept: () => this.saveResult.set('accepted'),
            reject: () => this.saveResult.set('rejected')
        });
    }

    readonly notesDialog = signal(false);
    readonly filtersOpen = signal(false);
    readonly hwoCities = ['Rome', 'Paris', 'Oslo'];
    hwoDate: Date | null = null;
    hwoCity: string | null = null;
    hwoRegion: string | null = null;
    hwoTags: string[] = [];
    readonly dpmNarrow = [{ breakpoint: '1400px', numMonths: 1 }];
    dpmOne: Date | null = new Date(2026, 11, 15);
    dpmTwo: Date | null = new Date(2026, 11, 15);
    dpmStay: Date | null = new Date(2026, 11, 15);
    dptCall: Date | null = new Date(2026, 11, 15, 10, 30, 0);
    dpyMonth: Date | null = new Date(2026, 2, 1);
    dpyYear: Date | null = new Date(2026, 0, 1);
    rtlColour = '808080';
    readonly views = [
        { label: 'Day', value: 'day' },
        { label: 'Year', value: 'year', off: true },
        { label: 'Month', value: 'month' }
    ];
    view = 'day';

    askToDiscard() {
        this.confirmations.confirm({ header: 'Discard the draft?', message: 'The draft cannot be brought back.', accept: () => undefined, reject: () => undefined });
    }

    notify() {
        this.messages.add({ severity: 'warn', summary: 'Check', detail: 'Something to check', sticky: true });
    }

    readonly taskDialog = signal(false);

    readonly bookingLocked = signal(false);
    readonly sizes = ['Small', 'Medium', 'Large'];
    readonly bookingModel = signal({ due: new Date(2026, 2, 10), checkIn: new Date(2026, 2, 12, 14, 0), secret: 'secret', colour: '#336699', tone: '#336699', size: 'Medium', express: true, seat: 'aisle' });
    readonly booking = form(this.bookingModel, (path) => {
        readonly(path, () => this.bookingLocked());
    });
    readonly bookingValue = () => JSON.stringify(this.bookingModel());

    readonly fruitDialog = signal(false);
    readonly fruits = ['Apple', 'Apricot', 'Avocado', 'Banana', 'Blackberry', 'Blueberry', 'Cherry', 'Coconut', 'Cranberry', 'Date', 'Fig', 'Grape', 'Guava', 'Kiwi', 'Lemon', 'Lime', 'Mango', 'Melon'];
    pickedFruits: string[] = [];
    fruit: string | null = null;
    boxedFruit: string | null = null;

    readonly formLocked = signal(false);
    readonly cities = ['Rome', 'Paris', 'Lisbon'];
    // Long enough that the open list scrolls: Chrome lets the keyboard reach a scroller.
    readonly manyCities = ['Amsterdam', 'Athens', 'Berlin', 'Bern', 'Dublin', 'Lisbon', 'London', 'Madrid', 'Oslo', 'Paris', 'Prague', 'Rome'];
    tripCity: string | null = null;
    tripStops: string[] = [];
    tripColour = '336699';
    tripSecret: string | null = null;
    readonly tripModel = signal({ city: 'Rome' as string | null, stops: ['Rome', 'Paris'], nights: 4 as number | null, insured: true });
    readonly trip = form(this.tripModel, (path) => {
        readonly(path, () => this.formLocked());
    });
    readonly tripValue = () => JSON.stringify(this.tripModel());

    readonly crops = [
        { id: 1, name: 'Wheat' },
        { id: 2, name: 'Barley' },
        { id: 3, name: 'Oats' },
        { id: 4, name: 'Rye' },
        { id: 5, name: 'Maize' }
    ];
    crop: { id: number; name: string } | null = null;
    readonly regions: TreeNode[] = [
        { key: 'n', data: { name: 'North' }, expanded: true, children: [{ key: 'n1', data: { name: 'North 1' } }, { key: 'n2', data: { name: 'North 2' } }] },
        { key: 's', data: { name: 'South' }, expanded: true, children: [{ key: 's1', data: { name: 'South 1' } }] },
        { key: 'w', data: { name: 'West' }, children: [{ key: 'w1', data: { name: 'West 1' } }] }
    ];
    harvest: Date | null = new Date(2026, 2, 20);

    readonly drawer = signal(false);
    readonly actionItems = [{ label: 'Export' }, { label: 'Archive' }];
    drawerPassword: string | null = null;

    readonly tplDrawer = signal(false);
    readonly tplDialog = signal(false);
    readonly undos = signal(0);
    readonly ratio = new FormControl<number | null>(0.2);
    readonly ratioValue = signal('0.2');

    readonly tfShown = signal(false);

    readonly frItems = Array.from({ length: 100 }, (_, i) => `Item ${i}`);

    readonly ntNodes: TreeNode[] = [
        { key: 'a', data: { name: 'Design' } },
        { key: 'b', data: { name: 'Build' } }
    ];
    ntPicked: TreeNode[] | null = null;
    readonly ntPeople = [
        { id: 1, name: 'Ana', city: 'Oslo' },
        { id: 2, name: 'Ben', city: 'Rome' }
    ];
    readonly ntFruits = ['Apple', 'Pear', 'Plum'];
    ntFruit: string | null = null;
    ntCities: string[] = [];
    readonly ntNumbers = Array.from({ length: 200 }, (_, i) => ({ label: `Number ${i + 1}` }));
    ntNumber: { label: string } | null = null;
    ntAgree = true;

    fcAgree = true;
    fcDrink = 'tea';
    fcOn = true;
    fcOff = false;
    fcBold = true;
    fcItalic = false;
    readonly fcEvents = ['Ordered', 'Packed', 'Shipped'];
    readonly tlEvents = ['Ordered', 'Processing', 'Shipped', 'Delivered'];
    readonly tlShort = ['A', 'B'];
    fcColour = '#336699';
    fcFruit: string | null = 'Pear';
    fcFruits: string[] = ['Pear'];
    readonly fcItems: MenuItem[] = [{ label: 'New' }, { label: 'Open' }, { label: 'Save' }];
    fcPerson = this.ntPeople[0];
    fcNode: TreeNode | null = this.ntNodes[0];

    deleteRow() {
        this.messages.add({ key: 'undo', severity: 'info', summary: 'Row deleted', sticky: true });
    }

    undoDelete() {
        this.undos.update((n) => n + 1);
        this.messages.clear('undo');
    }

    constructor() {
        this.amount.valueChanges.subscribe((value) => this.amountValue.set(value));
        this.ratio.valueChanges.subscribe((value) => this.ratioValue.set(JSON.stringify(value)));
    }
}
