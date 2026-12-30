import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccordionModule } from '@anguless/angulux/accordion';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { SelectModule } from '@anguless/angulux/select';
import { TextareaModule } from '@anguless/angulux/textarea';

/**
 * Accordions the way applications write them. e2e/invariants-accordion.spec.ts uses them the way a
 * person does. `#model` says what the application holds, and `#log` which events it was given.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [AccordionModule, FormsModule, InputTextModule, SelectModule, TextareaModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            gap: 28px;
            max-width: 560px;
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
        /* Icons of the application, in place of a font of them. The headings keep what the browser gives them. */
        .plus::before {
            content: '+';
        }
        .minus::before {
            content: '−';
        }
    `,
    template: `
        <main>
            <div style="overflow-wrap: anywhere"><output id="model">{{ model() }}</output> <output id="log">{{ log().join(' ') }}</output></div>

            <agl-accordion id="faq" [(value)]="faq" (onOpen)="note('open', $event.index)" (onClose)="note('close', $event.index)">
                <agl-accordion-panel value="delivery">
                    <agl-accordion-header>When will my order arrive?</agl-accordion-header>
                    <agl-accordion-content>
                        <p>Two to four working days. <a href="#track" id="link">Track an order</a></p>
                    </agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="address">
                    <agl-accordion-header>Can I change the address after I have paid for the order and it has not been sent yet?</agl-accordion-header>
                    <agl-accordion-content>
                        <input id="street" aglInputText aria-label="Street" value="12 Long Street" />
                        <textarea id="note" aglTextarea aria-label="Note" rows="3">one
two
three</textarea
                        >
                        <agl-select id="city" [options]="cities" [(ngModel)]="city" ariaLabel="City" />
                    </agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="business" [disabled]="true">
                    <agl-accordion-header>Business orders</agl-accordion-header>
                    <agl-accordion-content><p>Not open yet.</p></agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="returns">
                    <agl-accordion-header>How do I send something back?</agl-accordion-header>
                    <agl-accordion-content><p>Within 30 days, in its box.</p></agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>

            <agl-accordion id="many" [(value)]="many" [multiple]="true">
                <agl-accordion-panel value="a">
                    <agl-accordion-header>Size</agl-accordion-header>
                    <agl-accordion-content><p>Small, medium, large</p></agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="b">
                    <agl-accordion-header>Color</agl-accordion-header>
                    <agl-accordion-content><p>Green, gray</p></agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>

            <agl-accordion id="plain">
                <agl-accordion-panel>
                    <agl-accordion-header>No value, first</agl-accordion-header>
                    <agl-accordion-content><p>The first one.</p></agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel>
                    <agl-accordion-header>No value, second</agl-accordion-header>
                    <agl-accordion-content><p>The second one.</p></agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>

            <agl-accordion id="follows" [(value)]="follows" [selectOnFocus]="true">
                <agl-accordion-panel value="one">
                    <agl-accordion-header>Opens with focus, one</agl-accordion-header>
                    <agl-accordion-content><p>One.</p></agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="two">
                    <agl-accordion-header>Opens with focus, two</agl-accordion-header>
                    <agl-accordion-content><p>Two.</p></agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>

            <agl-accordion id="headed" value="Prices and taxes" expandIcon="plus" collapseIcon="minus">
                <agl-accordion-panel value="Prices and taxes">
                    <h3><agl-accordion-header>Prices and taxes</agl-accordion-header></h3>
                    <agl-accordion-content>
                        <agl-accordion id="inner">
                            <agl-accordion-panel value="x">
                                <agl-accordion-header>Inside, one</agl-accordion-header>
                                <agl-accordion-content><p>Within.</p></agl-accordion-content>
                            </agl-accordion-panel>
                            <agl-accordion-panel value="y">
                                <agl-accordion-header>Inside, two</agl-accordion-header>
                                <agl-accordion-content><p>Within too.</p></agl-accordion-content>
                            </agl-accordion-panel>
                        </agl-accordion>
                    </agl-accordion-content>
                </agl-accordion-panel>
                <p id="between">Questions about your account</p>
                <agl-accordion-panel value="My account">
                    <h3>
                        <agl-accordion-header>My account <button id="action" type="button" (click)="note('action', 1)">Edit</button></agl-accordion-header>
                    </h3>
                    <agl-accordion-content><p>Name and password.</p></agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>

            <div dir="rtl">
                <agl-accordion id="rtl" value="r">
                    <agl-accordion-panel value="r">
                        <agl-accordion-header>Right to left</agl-accordion-header>
                        <agl-accordion-content><p>The arrow is on the left.</p></agl-accordion-content>
                    </agl-accordion-panel>
                </agl-accordion>
            </div>
        </main>
    `
})
export class LuxAccordion {
    readonly faq = signal<string | undefined>('address');
    readonly many = signal<string[]>(['a']);
    readonly follows = signal<string | undefined>(undefined);
    readonly log = signal<string[]>([]);
    readonly model = computed(() => JSON.stringify({ faq: this.faq() ?? null, many: this.many(), follows: this.follows() ?? null }));
    cities = ['Hanoi', 'Hue', 'Da Nang'];
    city = 'Hue';

    note(name: string, index: unknown): void {
        this.log.update((log) => [...log, `${name}:${index}`]);
    }
}
