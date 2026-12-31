import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BlockUIModule } from '@anguless/angulux/blockui';
import { ButtonModule } from '@anguless/angulux/button';
import { ButtonGroupModule } from '@anguless/angulux/buttongroup';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { FieldsetModule } from '@anguless/angulux/fieldset';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { InplaceModule } from '@anguless/angulux/inplace';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { KeyFilterModule } from '@anguless/angulux/keyfilter';
import { MultiSelectModule } from '@anguless/angulux/multiselect';
import { OverlayBadgeModule } from '@anguless/angulux/overlaybadge';
import { PanelModule } from '@anguless/angulux/panel';
import { PasswordModule } from '@anguless/angulux/password';
import { RatingModule } from '@anguless/angulux/rating';
import { ScrollTopModule } from '@anguless/angulux/scrolltop';
import { SelectModule } from '@anguless/angulux/select';
import { SplitButtonModule } from '@anguless/angulux/splitbutton';
import { TextareaModule } from '@anguless/angulux/textarea';
import { ToolbarModule } from '@anguless/angulux/toolbar';
import { TooltipModule } from '@anguless/angulux/tooltip';

/**
 * The small parts around fields and buttons, the way applications write them: float labels, toolbars, button groups,
 * pinned badges, fieldsets, ratings, key filters, a way back to the top, values that turn into fields, and masks.
 * e2e/invariants-parts.spec.ts uses them the way a person does. `#model` says what the application holds.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [
        BlockUIModule,
        ButtonGroupModule,
        ButtonModule,
        DatePickerModule,
        FieldsetModule,
        FloatLabelModule,
        FormsModule,
        InplaceModule,
        InputNumberModule,
        InputTextModule,
        KeyFilterModule,
        MultiSelectModule,
        OverlayBadgeModule,
        PanelModule,
        PasswordModule,
        RatingModule,
        ScrollTopModule,
        SelectModule,
        SplitButtonModule,
        TextareaModule,
        ToolbarModule,
        TooltipModule
    ],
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
        main p {
            margin: 0;
        }
        main .labels {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 28px 16px;
            padding-block-start: 16px;
        }
        main .line {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 16px;
        }
        main .avatar {
            display: block;
            width: 40px;
            height: 40px;
            border-radius: 6px;
            background: var(--p-surface-400);
        }
        main .long {
            height: 200px;
            overflow: auto;
            border: 1px solid var(--p-content-border-color);
        }
        main .long > p {
            height: 1200px;
        }
        main > output {
            font-family: monospace;
            overflow-wrap: anywhere;
        }
    `,
    template: `
        <main>
            @for (variant of variants; track variant) {
                <div class="labels" [id]="'label-' + variant">
                    <agl-floatlabel [variant]="variant"><input aglInputText [id]="variant + '-empty'" [(ngModel)]="empty" fluid /><label [attr.for]="variant + '-empty'">Name</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><input aglInputText [id]="variant + '-filled'" [(ngModel)]="filled" fluid /><label [attr.for]="variant + '-filled'">Name</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><input aglInputText [id]="variant + '-off'" [ngModel]="filled()" disabled fluid /><label [attr.for]="variant + '-off'">Disabled</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"
                        ><input aglInputText [id]="variant + '-long'" [(ngModel)]="empty" fluid /><label [attr.for]="variant + '-long'">The name as it stands on the invoice of the company</label></agl-floatlabel
                    >
                    <agl-floatlabel [variant]="variant"><agl-select [inputId]="variant + '-select'" [options]="names" [(ngModel)]="none" fluid /><label [attr.for]="variant + '-select'">City</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><agl-select [inputId]="variant + '-chosen'" [options]="names" [(ngModel)]="one" fluid /><label [attr.for]="variant + '-chosen'">City</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><agl-multiselect [inputId]="variant + '-multi'" [options]="names" [(ngModel)]="many" display="chip" fluid /><label [attr.for]="variant + '-multi'">Cities</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><agl-inputnumber [inputId]="variant + '-number'" [(ngModel)]="amount" [showButtons]="true" fluid /><label [attr.for]="variant + '-number'">Amount</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><agl-datepicker [inputId]="variant + '-date'" [(ngModel)]="day" [showIcon]="true" fluid /><label [attr.for]="variant + '-date'">Day</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><agl-password [inputId]="variant + '-password'" [(ngModel)]="empty" [toggleMask]="true" fluid /><label [attr.for]="variant + '-password'">Password</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><input aglInputText [id]="variant + '-wrong'" [ngModel]="''" [invalid]="true" fluid /><label [attr.for]="variant + '-wrong'">Wrong</label></agl-floatlabel>
                    <agl-floatlabel [variant]="variant"><textarea aglTextarea [id]="variant + '-area'" [(ngModel)]="text" rows="3" fluid></textarea><label [attr.for]="variant + '-area'">Note</label></agl-floatlabel>
                </div>
            }

            <agl-toolbar id="toolbar" aria-label="Orders">
                <ng-template #start><agl-button label="New" icon="pi pi-plus" /><agl-button label="Print" severity="secondary" /></ng-template>
                <ng-template #center><input aglInputText aria-label="Search" placeholder="Search" /></ng-template>
                <ng-template #end><agl-splitbutton label="Save" [model]="menu" /></ng-template>
            </agl-toolbar>

            <div class="line" id="groups">
                <agl-buttongroup aria-label="Order"><agl-button label="Save" /><agl-button label="Copy" /><agl-button label="Delete" /></agl-buttongroup>
                <agl-buttongroup aria-label="Order"><agl-button label="Save" severity="secondary" [outlined]="true" /><button aglButton severity="secondary" [outlined]="true">Copy</button><agl-button icon="pi pi-trash" ariaLabel="Delete" severity="secondary" [outlined]="true" /></agl-buttongroup>
                <agl-buttongroup aria-label="Order"><agl-button label="Print" severity="secondary" /><agl-splitbutton label="Save" severity="secondary" [model]="menu" /></agl-buttongroup>
                <agl-buttongroup aria-label="Order" dir="rtl"><agl-button label="First" [outlined]="true" /><agl-button label="Second" [outlined]="true" /></agl-buttongroup>
            </div>

            <div class="line" id="badges">
                <agl-overlaybadge value="2"><span class="avatar"></span></agl-overlaybadge>
                <agl-overlaybadge value="12" severity="danger"><span class="avatar"></span></agl-overlaybadge>
                <agl-overlaybadge severity="success"><span class="avatar"></span></agl-overlaybadge>
                <agl-overlaybadge value="99+" severity="warn" badgeSize="small"><agl-button label="Messages" severity="secondary" /></agl-overlaybadge>
                <div dir="rtl"><agl-overlaybadge value="2"><span class="avatar"></span></agl-overlaybadge></div>
            </div>
            <agl-overlaybadge id="alone" value="3"><span class="avatar"></span></agl-overlaybadge>

            <form (submit)="submitted.set(submitted() + 1); $event.preventDefault()">
                <agl-fieldset id="fieldset" legend="Delivery address" [toggleable]="true" [(collapsed)]="collapsed">
                    <div class="line"><input aglInputText id="street" aria-label="Street" /><input aglInputText aria-label="City" /></div>
                </agl-fieldset>
            </form>
            <agl-fieldset id="written" legend="Contact"><p>Somebody will call within a day. The number is not given to anybody else, and it is taken out once the order has arrived.</p></agl-fieldset>
            <agl-fieldset id="header" [toggleable]="true" [collapsed]="true"><ng-template #header><b>Closed, with a header of its own</b></ng-template><p>Not to be seen.</p></agl-fieldset>
            <agl-fieldset id="wide" legend="A wide table"><div style="overflow: auto"><div style="width: 900px">Wider than a phone.</div></div></agl-fieldset>

            <div class="line" id="ratings">
                <agl-rating id="food" aria-label="Food" [(ngModel)]="food" />
                <agl-rating id="read" aria-label="Service" [ngModel]="3" [readonly]="true" />
                <agl-rating id="off" aria-label="Price" [ngModel]="2" [disabled]="true" />
                <agl-rating id="wrong" aria-label="Place" [ngModel]="null" [invalid]="true" />
                <agl-rating id="own" aria-label="Taste" [ngModel]="2" iconOnClass="pi pi-heart-fill" iconOffClass="pi pi-heart" />
            </div>

            <div class="line">
                <input aglInputText id="digits" aria-label="Digits" aglKeyFilter="int" [(ngModel)]="digits" />
                <input aglInputText id="spaces" aria-label="No spaces" [aglKeyFilter]="noSpaces" [(ngModel)]="code" />
            </div>

            <div class="line">
                <agl-inplace id="inplace" [(active)]="editing">
                    <ng-template #display><span>{{ filled() }}</span></ng-template>
                    <ng-template #content let-closeCallback="closeCallback">
                        <span class="line"><input aglInputText id="edited" aria-label="Name" [(ngModel)]="filled" /><agl-button label="Done" (onClick)="closeCallback($event)" /></span>
                    </ng-template>
                </agl-inplace>
                <agl-inplace [disabled]="true"><ng-template #display>Cannot be changed</ng-template></agl-inplace>
            </div>

            <agl-panel #orders id="orders" header="Orders">
                <div class="line"><input aglInputText id="order" aria-label="Order" /><agl-button id="block" label="Save for a while" (onClick)="saving.set(true)" /></div>
            </agl-panel>
            <agl-blockui id="mask" [target]="orders" [blocked]="saving()"><b>Saving</b></agl-blockui>
            <div class="line"><agl-button id="unblock" label="Saved" severity="secondary" (onClick)="saving.set(false)" /><agl-button id="whole" label="Block the page" severity="secondary" (onClick)="blockPage()" /></div>
            <agl-blockui id="pagemask" [blocked]="page()"><p style="color: white">Please wait</p></agl-blockui>

            <div class="long" id="long" tabindex="0" role="region" aria-label="A long text"><p>Long.</p><agl-scrolltop target="parent" [threshold]="100" /></div>
            <agl-scrolltop id="top" [threshold]="300" aglTooltip="Up" tooltipPosition="left" />

            <output id="model">{{ model() }}</output>
        </main>
    `
})
export class LuxParts {
    protected readonly variants = ['over', 'on', 'in'] as const;
    protected readonly names = ['Hanoi', 'Hue', 'Da Nang'];
    protected readonly menu = [{ label: 'Save as' }, { label: 'Export' }];
    protected readonly noSpaces = /[^\s]/;
    protected readonly empty = signal('');
    protected readonly filled = signal('Lan Tran');
    protected readonly text = signal('Two lines\nof a note');
    protected readonly none = signal<string | null>(null);
    protected readonly one = signal<string | null>('Hue');
    protected readonly many = signal<string[]>(['Hanoi', 'Hue']);
    protected readonly amount = signal<number | null>(1250);
    protected readonly day = signal<Date | null>(null);
    protected readonly submitted = signal(0);
    protected readonly collapsed = signal(false);
    protected readonly food = signal<number | null>(null);
    protected readonly digits = signal('');
    protected readonly code = signal('');
    protected readonly editing = signal(false);
    protected readonly saving = signal(false);
    protected readonly page = signal(false);
    protected readonly model = computed(() => JSON.stringify({ submitted: this.submitted(), collapsed: this.collapsed(), food: this.food(), digits: this.digits(), code: this.code(), editing: this.editing(), saving: this.saving(), page: this.page() }));

    protected blockPage() {
        this.page.set(true);
        setTimeout(() => this.page.set(false), 1500);
    }
}
