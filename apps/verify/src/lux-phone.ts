import { Component, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { MenuModule } from '@anguless/angulux/menu';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { PasswordModule } from '@anguless/angulux/password';
import { PopoverModule } from '@anguless/angulux/popover';
import { SelectModule } from '@anguless/angulux/select';
import { TableModule } from '@anguless/angulux/table';
import { TieredMenuModule } from '@anguless/angulux/tieredmenu';

/**
 * Everything that opens a panel beside itself, 16px from the edges of the screen, as in an application on
 * a phone. `?at=start|middle|end` is where on its line each opener stands: a panel wider than its opener
 * has the least room at an end. `?labels=long` gives the lists and menus labels that no phone has the width
 * for, and adds a list that scrolls virtually, one that opens as a dialog and one with a width of its own.
 * `?items=many` gives the menus and the popover more than a phone has the height for, and the calendar a time.
 * `?months=2` gives the calendars that many months and adds one that says how many a phone gets (with three,
 * how many a tablet gets, and with four, how many a small desktop gets), and with
 * `items=page` one that is on the page.
 * e2e/invariants-phone-panels.spec.ts opens them one by one.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, DatePickerModule, FormsModule, MenuModule, MultiSelectModule, PasswordModule, PopoverModule, SelectModule, TableModule, TieredMenuModule],
    encapsulation: ViewEncapsulation.None,
    host: { '[style.--at]': 'at', '[attr.data-chosen]': 'did()' },
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main :where(input, button) {
            font: inherit;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            justify-items: var(--at);
            gap: 12px;
            padding: 16px;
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
        main > :is(agl-select, agl-multiselect, agl-password, agl-datepicker, input) {
            width: 7rem;
        }
        main > agl-table,
        main > agl-datepicker.page,
        main > agl-password input {
            width: 100%;
        }
        #flush {
            width: 100vw;
            justify-self: center;
        }
        .own {
            width: 12rem;
        }
        .wide {
            width: 18rem;
        }
        p {
            margin: 0;
        }
    `,
    template: `
        <main>
            <agl-button id="words" label="Help" severity="secondary" (onClick)="words.toggle($event)" />
            <agl-button id="form" label="Share" severity="secondary" (onClick)="form.toggle($event)" />
            <agl-button id="menu" label="Actions" severity="secondary" (onClick)="menu.toggle($event)" />
            <agl-button id="tiered" label="File" severity="secondary" (onClick)="tiered.toggle($event)" />
            <agl-select id="select" ariaLabel="Plan" appendTo="body" [(ngModel)]="plan" [options]="plans" />
            <agl-select id="select-self" ariaLabel="Plan, in place" appendTo="self" [(ngModel)]="plan" [options]="plans" />
            <agl-multiselect id="multiselect" ariaLabel="Plans" appendTo="body" [(ngModel)]="chosen" [options]="plans" />
            <agl-datePicker id="date" ariaLabel="Due" appendTo="body" [showTime]="tall" [numberOfMonths]="months" [(ngModel)]="due" />
            <agl-datePicker id="date-self" ariaLabel="Due, in place" appendTo="self" [numberOfMonths]="months" [(ngModel)]="due" />
            <agl-password id="password" ariaLabel="Password" [(ngModel)]="secret" />
            <input id="password-directive" type="password" aglPassword aria-label="Password, a field of the page" [(ngModel)]="secret" />
            <agl-table id="table" [value]="plans">
                <ng-template #header>
                    <tr>
                        <th>Plan <agl-columnFilter field="plan" type="text" display="menu" ariaLabel="Filter by plan" /></th>
                        <th style="text-align: end">Seats <agl-columnFilter field="seats" type="numeric" display="menu" ariaLabel="Filter by seats" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-plan>
                    <tr>
                        <td>{{ plan }}</td>
                        <td>12</td>
                    </tr>
                </ng-template>
            </agl-table>
            <agl-select id="flush" ariaLabel="Plan, as wide as the screen" appendTo="body" [(ngModel)]="plan" [options]="plans" />
            @if (long) {
                <agl-select id="virtual" ariaLabel="Plan, of many" appendTo="body" [(ngModel)]="plan" [options]="many" [virtualScroll]="true" [virtualScrollItemSize]="40" />
                <agl-select id="modal" ariaLabel="Plan, in a dialog" appendTo="body" [(ngModel)]="plan" [options]="plans" [overlayOptions]="{ mode: 'modal' }" />
                <agl-select id="own" ariaLabel="Plan, in 12rem" appendTo="body" panelStyleClass="own" [(ngModel)]="plan" [options]="plans" />
            }
            @if (months > 1) {
                <agl-datePicker id="date-fewer" ariaLabel="Due, one month on a phone" appendTo="body" [numberOfMonths]="months" [responsiveOptions]="fewer" [(ngModel)]="due" />
            }
            @if (onPage) {
                <agl-datePicker id="date-page" class="page" ariaLabel="Due, on the page" [inline]="true" [numberOfMonths]="months" [(ngModel)]="due" />
            }
            <agl-popover #words><p>Anyone with this link can read the list of orders, and the names of the customers who placed them, until you turn it off.</p>
                @for (rule of rules; track rule) {
                    <p>{{ rule }}</p>
                }
            </agl-popover>
            <agl-popover #form><p class="wide">Anyone with this link can read the list of orders.</p></agl-popover>
            <agl-menu #menu appendTo="body" [model]="actions" [popup]="true" />
            <agl-tieredMenu #tiered appendTo="body" [model]="file" [popup]="true" />
        </main>
    `
})
export class LuxPhone {
    readonly at = new URLSearchParams(location.search).get('at') ?? 'start';
    readonly long = new URLSearchParams(location.search).get('labels') === 'long';
    readonly plans = this.long
        ? ['Free', 'Business, billed every year, with a review of the contract each spring', 'orders.and.invoices.of.the.northern.region@customers.example.com']
        : ['Free', 'Business, billed every year', 'Enterprise, by contract'];
    readonly many = Array.from({ length: 200 }, (_, i) => `${i + 1}. ${this.plans[i % 3]}`);
    readonly due = new Date(2026, 11, 29);
    readonly tall = new URLSearchParams(location.search).get('items') === 'many';
    readonly months = Number(new URLSearchParams(location.search).get('months') ?? 1);
    readonly onPage = new URLSearchParams(location.search).get('items') === 'page';
    readonly fewer =
        this.months > 3
            ? [{ breakpoint: '1200px', numMonths: 3 }, { breakpoint: '700px', numMonths: 2 }]
            : this.months > 2
              ? [{ breakpoint: '800px', numMonths: 2 }, { breakpoint: '700px', numMonths: 1 }]
              : [{ breakpoint: '640px', numMonths: 1 }];
    readonly rules = this.tall ? Array.from({ length: 40 }, (_, i) => `Rule ${i + 1} of 40`) : [];
    readonly more = this.tall ? Array.from({ length: 30 }, (_, i) => this.item(`Item ${i + 1}`)) : [];
    readonly actions: MenuItem[] = [this.item('Duplicate'), this.item(this.long ? this.plans[1] : 'Export as PDF'), ...this.more];
    readonly file: MenuItem[] = [{ label: 'Export', items: ['As a spreadsheet', 'As a PDF', 'As words', 'As a picture'].map((label) => this.item(label)) }, { label: 'Share', items: [this.item('By mail'), this.item('By link')] }, this.item(this.long ? this.plans[1] : 'Close'), ...this.more];
    readonly did = signal('');
    plan = 'Free';
    chosen = ['Free'];
    secret = '';

    /** An item that writes its label on the page's element, so a test can tell it was chosen. */
    private item(label: string): MenuItem {
        return { label, command: () => this.did.set(label) };
    }
}
