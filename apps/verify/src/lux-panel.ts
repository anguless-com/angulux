import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { PanelModule } from '@anguless/angulux/panel';
import { SelectModule } from '@anguless/angulux/select';

/**
 * Panels the way applications write them. e2e/invariants-panel.spec.ts uses them the way a person
 * does. `#model` says what the application holds, and `#log` which events it was given.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, FormsModule, InputTextModule, PanelModule, SelectModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 16px;
            max-width: 560px;
            padding: 20px;
            background: var(--p-surface-100);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main p {
            margin: 0;
        }
        main .pair {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            align-items: start;
        }
        /* An icon of the application, in place of a font of them. */
        .gear::before {
            content: '✻';
        }
    `,
    template: `
        <main>
            <div style="overflow-wrap: anywhere"><output id="model">{{ model() }}</output> <output id="log">{{ log().join(' ') }}</output></div>

            <div class="pair">
                <agl-panel id="plain" header="Address"><p>12 Long Street, Hue</p></agl-panel>
                <agl-panel id="closed" header="History" [toggleable]="true" [collapsed]="true"><p>Nothing yet.</p></agl-panel>
            </div>

            <agl-panel id="details" header="Delivery" [toggleable]="true" [(collapsed)]="details" (onBeforeToggle)="note('before', $event.collapsed)" (onAfterToggle)="note('after', $event.collapsed)">
                <input id="street" aglInputText aria-label="Street" value="12 Long Street" />
                <agl-select id="city" [options]="cities" [(ngModel)]="city" ariaLabel="City" />
                <button id="skipped" type="button" tabindex="-1">By script only</button>
                <div id="own" tabindex="0" role="group" aria-label="Map">Map</div>
            </agl-panel>

            <agl-panel id="byheader" header="Filters" [toggleable]="true" toggler="header" (collapsedChange)="note('byheader', $event)">
                <ng-template #icons>
                    <label><input id="live" type="checkbox" /> Live</label>
                    <button id="reset" type="button" (click)="note('reset', 1)">Reset</button>
                </ng-template>
                <p>Price, size, color</p>
            </agl-panel>

            <agl-panel id="fixed" header="Contract" toggler="header" (collapsedChange)="note('fixed', $event)"><p>Signed in March.</p></agl-panel>
            <agl-panel id="shut" header="Notes" [collapsed]="true"><p>Not toggleable, so it is open.</p></agl-panel>

            <agl-panel id="written" [toggleable]="true">
                <ng-template #header
                    ><h3>Invoice <a id="number" href="#invoice">1042</a></h3></ng-template
                >
                <ng-template #icons><agl-button id="print" icon="gear" [text]="true" [rounded]="true" severity="secondary" ariaLabel="Print" (onClick)="note('print', 1)" /></ng-template>
                <p>Three items, 240 euros.</p>
                <ng-template #footer><small>Due on 14 January</small></ng-template>
            </agl-panel>

            <agl-panel id="footed" header="Customer">
                <ng-template #content><p>Since 2019.</p></ng-template>
                <ng-template #footer>Last order in July</ng-template>
            </agl-panel>

            <agl-panel id="bare" [showHeader]="false"><p>No header at all.</p></agl-panel>
            <agl-panel id="nameless" [toggleable]="true"><p>Nothing in its header but the button.</p></agl-panel>

            <div>
                <button id="outside" type="button" (click)="far.toggle($event)">Toggle the one below</button>
                <button id="shutit" type="button" (click)="far.collapse()">Close it</button>
            </div>
            <agl-panel #far id="far" header="Far" [toggleable]="true" [motionOptions]="{ disabled: true }" (onAfterToggle)="note('far', $event.collapsed)"><p>Moved from outside.</p></agl-panel>

            <agl-panel id="start" header="Icons at the start" [toggleable]="true" iconPos="start"><p>Start.</p></agl-panel>
            <agl-panel id="center" header="Icons in the center" [toggleable]="true" iconPos="center"><p>Center.</p></agl-panel>
            <agl-panel id="icon" header="An icon of its own" [toggleable]="true" [toggleButtonProps]="{ icon: 'gear', ariaLabel: 'Settings' }"><p>Set.</p></agl-panel>
            <agl-panel id="signs" header="A sign for each state" [toggleable]="true">
                <ng-template #headericons let-collapsed>{{ collapsed ? 'v' : '^' }}</ng-template>
                <p>Signs.</p>
            </agl-panel>

            <agl-panel id="long" header="Agreement 2026/118 with the supplier of the northern region and what was added to it in the second half of the year" [toggleable]="true"><p>Long.</p></agl-panel>
            <agl-panel id="wide" header="Wide">
                <div style="overflow-x: auto"><div style="width: 900px; background: var(--p-surface-200)">Wider than a phone, in a box that scrolls</div></div>
            </agl-panel>
            <agl-panel id="outer" header="Outer" [toggleable]="true">
                <agl-panel id="inner" header="Inner" [toggleable]="true"><p>Within.</p></agl-panel>
            </agl-panel>
            <div dir="rtl">
                <agl-panel id="rtl" header="Right to left" [toggleable]="true"><p>The button is on the left.</p></agl-panel>
            </div>
        </main>
    `
})
export class LuxPanel {
    readonly details = signal<boolean | undefined>(false);
    readonly log = signal<string[]>([]);
    readonly model = computed(() => JSON.stringify({ details: this.details() ?? null }));
    cities = ['Hanoi', 'Hue', 'Da Nang'];
    city = 'Hue';

    note(name: string, value: unknown): void {
        this.log.update((log) => [...log, `${name}:${value}`]);
    }
}
