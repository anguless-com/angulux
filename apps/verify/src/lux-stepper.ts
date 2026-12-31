import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { StepperModule } from '@anguless/angulux/stepper';

/**
 * Steppers the way applications write them. e2e/invariants-stepper.spec.ts uses them the way a
 * person does. `#model` says what the application holds.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, InputTextModule, StepperModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 28px;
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
        main .row {
            display: flex;
            gap: 8px;
            margin-block-start: 12px;
        }
        main .own {
            border: 0;
            padding: 4px;
            background: transparent;
            color: inherit;
            font: inherit;
        }
    `,
    template: `
        <main>
            <output id="model">{{ model() }}</output>

            <div id="order">
                <agl-stepper [(value)]="order">
                    <agl-step-list>
                        <agl-step [value]="1">Your details</agl-step>
                        <agl-step [value]="2">Delivery address</agl-step>
                        <agl-step [value]="3">Payment</agl-step>
                        <agl-step [value]="4">Check and send</agl-step>
                    </agl-step-list>
                    <agl-step-panels>
                        <agl-step-panel [value]="1">
                            <ng-template #content let-activateCallback="activateCallback">
                                <input id="name" aglInputText aria-label="Name" value="Lan" />
                                <div class="row"><agl-button label="Next" (onClick)="activateCallback(2)" /></div>
                            </ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="2">
                            <ng-template #content let-activateCallback="activateCallback">
                                <input id="street" aglInputText aria-label="Street" value="12 Long Street" />
                                <div class="row"><agl-button label="Back" severity="secondary" (onClick)="activateCallback(1)" /><agl-button label="Next" (onClick)="activateCallback(3)" /></div>
                            </ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="3">
                            <ng-template #content let-activateCallback="activateCallback">
                                <p>On delivery.</p>
                                <div class="row"><agl-button label="Back" severity="secondary" (onClick)="activateCallback(2)" /><agl-button label="Next" (onClick)="activateCallback(4)" /></div>
                            </ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="4">
                            <ng-template #content let-activateCallback="activateCallback">
                                <p>Nothing is sent yet.</p>
                                <div class="row"><agl-button label="Back" severity="secondary" (onClick)="activateCallback(3)" /></div>
                            </ng-template>
                        </agl-step-panel>
                    </agl-step-panels>
                </agl-stepper>
            </div>

            <div id="linear">
                <agl-stepper [(value)]="linear" [linear]="true">
                    <agl-step-list>
                        <agl-step [value]="1">Upload</agl-step>
                        <agl-step [value]="2">Match</agl-step>
                        <agl-step [value]="3">Import</agl-step>
                    </agl-step-list>
                    <agl-step-panels>
                        <agl-step-panel [value]="1">
                            <ng-template #content let-activateCallback="activateCallback"><agl-button label="To match" (onClick)="activateCallback(2)" /></ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="2">
                            <ng-template #content let-activateCallback="activateCallback"><agl-button label="To import" (onClick)="activateCallback(3)" /></ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="3">
                            <ng-template #content><p>Done.</p></ng-template>
                        </agl-step-panel>
                    </agl-step-panels>
                </agl-stepper>
            </div>
            <div><agl-button id="outside" label="From outside" size="small" (onClick)="linear.set(linear() === 3 ? 1 : linear() + 1)" /></div>

            <div id="plain">
                <agl-stepper [value]="1">
                    <agl-step-list>
                        <agl-step [value]="1">Written plainly</agl-step>
                        <agl-step [value]="2" [disabled]="true">Not open</agl-step>
                        <agl-step [value]="3">Also plain</agl-step>
                    </agl-step-list>
                    <agl-step-panels>
                        <agl-step-panel [value]="1"><p id="plain-one">Words without a template.</p></agl-step-panel>
                        <agl-step-panel [value]="2"><p>Never.</p></agl-step-panel>
                        <agl-step-panel [value]="3"><p id="plain-three">The third.</p></agl-step-panel>
                    </agl-step-panels>
                </agl-stepper>
            </div>

            <div id="own">
                <agl-stepper [(value)]="own">
                    <agl-step-list>
                        @for (name of ['Cart', 'Gift']; track name) {
                            <agl-step [value]="$index + 1">
                                <ng-template #content let-activateCallback="activateCallback" let-active="active">
                                    <button type="button" class="own" [style.font-weight]="active ? 700 : 400" (click)="activateCallback()">{{ name }}</button>
                                </ng-template>
                            </agl-step>
                        }
                    </agl-step-list>
                    <agl-step-panels>
                        <agl-step-panel [value]="1">
                            <ng-template #content><p>One thing in it.</p></ng-template>
                        </agl-step-panel>
                        <agl-step-panel [value]="2">
                            <ng-template #content><p>No wrapping.</p></ng-template>
                        </agl-step-panel>
                    </agl-step-panels>
                </agl-stepper>
            </div>

            <div id="only">
                <agl-stepper [value]="2">
                    <agl-step-list>
                        <agl-step [value]="1">Ordered</agl-step>
                        <agl-step [value]="2">On its way</agl-step>
                        <agl-step [value]="3">Delivered</agl-step>
                    </agl-step-list>
                </agl-stepper>
            </div>

            <div id="vertical">
                <agl-stepper [(value)]="vertical">
                    @for (name of names(); track name) {
                        <agl-step-item [value]="$index + 1">
                            <agl-step>{{ name }}</agl-step>
                            <agl-step-panel>
                                <ng-template #content let-activateCallback="activateCallback">
                                    <p>What is asked about: {{ name }}.</p>
                                    <div class="row">
                                        <agl-button label="Back" severity="secondary" (onClick)="activateCallback($index)" [disabled]="$first" />
                                        <agl-button label="Next" (onClick)="activateCallback($index + 2)" [disabled]="$last" />
                                    </div>
                                </ng-template>
                            </agl-step-panel>
                        </agl-step-item>
                    }
                </agl-stepper>
            </div>
            <div><agl-button id="add" label="Add a step" size="small" (onClick)="names.set([...names(), 'Step ' + (names().length + 1)])" /></div>

            <div dir="rtl" id="rtl">
                <agl-stepper [value]="2">
                    <agl-step-list>
                        <agl-step [value]="1">First</agl-step>
                        <agl-step [value]="2">Second</agl-step>
                        <agl-step [value]="3">Third</agl-step>
                    </agl-step-list>
                </agl-stepper>
            </div>
            <div dir="rtl" id="rtldown">
                <agl-stepper [value]="1">
                    <agl-step-item [value]="1">
                        <agl-step>First, down</agl-step>
                        <agl-step-panel>
                            <ng-template #content><p>Right to left.<br />Two lines.</p></ng-template>
                        </agl-step-panel>
                    </agl-step-item>
                    <agl-step-item [value]="2">
                        <agl-step>Second, down</agl-step>
                        <agl-step-panel>
                            <ng-template #content><p>Last.</p></ng-template>
                        </agl-step-panel>
                    </agl-step-item>
                </agl-stepper>
            </div>
        </main>
    `
})
export class LuxStepper {
    readonly order = signal<number | undefined>(1);
    readonly linear = signal(1);
    readonly own = signal<number | undefined>(1);
    readonly vertical = signal<number | undefined>(1);
    readonly names = signal(['Company', 'People who will work with the invoices of the company', 'Rights']);
    readonly model = computed(() => JSON.stringify({ order: this.order(), linear: this.linear(), own: this.own(), vertical: this.vertical() }));
}
