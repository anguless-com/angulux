import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@anguless/angulux/slider';

/**
 * A slider in each of its states, 200px long, under a header that stays in place. e2e/invariants-slider.spec.ts
 * uses them the way a person does. `#model` says what the application holds.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, SliderModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: 7rem 200px;
            align-items: center;
            gap: 28px 24px;
            padding: 24px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        header {
            position: sticky;
            top: 0;
            z-index: 1;
            grid-column: 1 / -1;
            padding: 8px 0;
            overflow-wrap: anywhere;
            background: var(--p-content-background);
        }
        .upright {
            height: 120px;
        }
    `,
    template: `
        <main>
            <header>Settings <output id="model">{{ model() }}</output></header>
            <span>One value</span>
            <agl-slider id="one" [(ngModel)]="one" ariaLabel="Volume" />
            <span>A range</span>
            <agl-slider id="range" [(ngModel)]="range" [range]="true" startAriaLabel="Lowest price" endAriaLabel="Highest price" />
            <span>Steps</span>
            <agl-slider id="steps" [(ngModel)]="steps" [step]="20" ariaLabel="Size" />
            <span>Animated</span>
            <agl-slider id="animated" [(ngModel)]="animated" [animate]="true" ariaLabel="Speed" />
            <span>Right to left</span>
            <div dir="rtl"><agl-slider id="rtl" [(ngModel)]="rtl" ariaLabel="Level" /></div>
            <span>Invalid</span>
            <agl-slider id="invalid" [(ngModel)]="invalid" [invalid]="true" ariaLabel="Share" />
            <span>Read-only</span>
            <agl-slider id="readonly" [ngModel]="40" [readonly]="true" ariaLabel="Quota" />
            <span>Disabled</span>
            <agl-slider id="disabled" [ngModel]="40" [disabled]="true" ariaLabel="Limit" />
            <span>At its ends</span>
            <agl-slider id="ends" [ngModel]="[0, 100]" [range]="true" startAriaLabel="Start" endAriaLabel="End" />
            <span>Upright</span>
            <div style="display: flex; gap: 40px">
                <agl-slider id="upright" class="upright" [(ngModel)]="upright" orientation="vertical" ariaLabel="Height" />
                <agl-slider id="upright-range" class="upright" [ngModel]="[20, 70]" [range]="true" orientation="vertical" startAriaLabel="Lowest" endAriaLabel="Highest" />
            </div>
        </main>
    `
})
export class LuxSlider {
    readonly one = signal(40);
    readonly range = signal([20, 60]);
    readonly steps = signal(40);
    readonly animated = signal(20);
    readonly rtl = signal(40);
    readonly invalid = signal(40);
    readonly upright = signal(40);
    readonly model = computed(() => JSON.stringify({ one: this.one(), range: this.range(), steps: this.steps(), animated: this.animated(), rtl: this.rtl(), upright: this.upright() }));
}
