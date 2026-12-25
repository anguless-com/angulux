import { Component, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { ColorPickerModule } from '@anguless/angulux/colorpicker';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { MenuModule } from '@anguless/angulux/menu';
import { MultiSelect, MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { PopoverModule } from '@anguless/angulux/popover';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { TieredMenuModule } from '@anguless/angulux/tieredmenu';

/**
 * Panels that open with an enter motion, closed again before that motion starts.
 * e2e/overlay-race.spec.ts opens and closes each one a set number of frames apart, and requires
 * the panel to end closed. It also closes each one and opens it again while it is leaving, and
 * requires the panel to end open. The second row is for the same thing at the last moment there is:
 * the trigger clicked as the leave ends.
 *
 * Select and DatePicker are driven by two clicks on their trigger. MultiSelect ignores a second
 * click within 150 ms of the first, so it is driven through its own show() and hide(), which the
 * page exposes as `window.__aglMultiSelect`. Password opens while its field has focus.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ButtonModule, ColorPickerModule, DatePickerModule, MenuModule, MultiSelectModule, PasswordModule, PopoverModule, SelectModule, TableModule, TieredMenuModule],
    template: `
        <h1>angulux — open, then close at once</h1>
        <section style="display: flex; gap: 2rem; margin: 2rem">
            <agl-select id="race-select" [options]="cities" [(ngModel)]="city" placeholder="City" />
            <agl-multiselect id="race-multiselect" [options]="cities" [(ngModel)]="picked" placeholder="Cities" />
            <agl-datepicker id="race-datepicker" [(ngModel)]="date" [showIcon]="true" />
            <agl-colorpicker id="race-colorpicker" [(ngModel)]="color" />
            <agl-password id="race-password" [(ngModel)]="secret" placeholder="Password" />
        </section>
        <section style="display: flex; gap: 2rem; margin: 20rem 2rem 2rem">
            <agl-button id="race-menu" label="Menu" (onClick)="menu.toggle($event)" />
            <agl-menu #menu [popup]="true" [model]="items" appendTo="body" />
            <agl-button id="race-tieredmenu" label="Tiered menu" (onClick)="tiered.toggle($event)" />
            <agl-tieredMenu #tiered [popup]="true" [model]="items" appendTo="body" />
            <agl-button id="race-popover" label="Popover" (onClick)="popover.toggle($event)" />
            <agl-popover #popover>Content</agl-popover>
            <agl-table id="race-filter" [value]="rows">
                <ng-template #header>
                    <tr>
                        <th>City <agl-columnFilter type="text" field="name" display="menu" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        </section>
    `
})
export class OverlayRace {
    readonly cities = ['Hanoi', 'Da Nang', 'Hue', 'Can Tho'];
    readonly items = [{ label: 'Rename' }, { label: 'Archive' }];
    readonly rows = [{ name: 'Hanoi' }, { name: 'Hue' }];
    city: string | null = null;
    picked: string[] = [];
    date: Date | null = null;
    color = '#2563eb';
    secret = '';

    private readonly multiSelect = viewChild.required(MultiSelect);

    constructor() {
        (window as unknown as { __aglMultiSelect: { show: () => void; hide: () => void } }).__aglMultiSelect = {
            show: () => this.multiSelect().show(),
            hide: () => this.multiSelect().hide()
        };
    }
}
