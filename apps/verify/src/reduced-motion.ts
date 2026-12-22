import { Component, signal } from '@angular/core';
import { ChartModule } from '@anguless/angulux/chart';
import { DrawerModule } from '@anguless/angulux/drawer';
import { MessageModule } from '@anguless/angulux/message';
import { ProgressBarModule } from '@anguless/angulux/progressbar';
import { ProgressSpinnerModule } from '@anguless/angulux/progressspinner';
import { RippleModule } from '@anguless/angulux/ripple';
import { SkeletonModule } from '@anguless/angulux/skeleton';
import { TabsModule } from '@anguless/angulux/tabs';

/**
 * Decorative motion, which has to stop when the user asks for reduced motion (e2e/probe-reduced-motion.spec.ts): the
 * skeleton shimmer, the tab list's active bar sliding to the picked tab, the progress bar growing to a new value, and
 * the click ripple. The message, the drawer, the spinner and the chart are for the switch that turns motion off for the
 * application (`?motion=off`, e2e/invariants-motion-switch.spec.ts). Ripple is off by default, so this page turns it on (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ChartModule, DrawerModule, MessageModule, ProgressBarModule, ProgressSpinnerModule, RippleModule, SkeletonModule, TabsModule],
    template: `
        <main>
            <agl-skeleton id="skeleton" width="10rem" height="2rem" />
            <agl-tabs value="0">
                <agl-tablist>
                    <agl-tab value="0">First</agl-tab>
                    <agl-tab value="1">The second tab</agl-tab>
                </agl-tablist>
            </agl-tabs>
            <agl-progressbar id="progress" [value]="value()" aria-label="Upload" />
            <button type="button" id="advance" (click)="value.set(80)">Advance</button>
            <div id="ripple" aglRipple style="position: relative; overflow: hidden; padding: 2rem; border: 1px solid">Press here</div>
            <button type="button" id="notify" (click)="message.set(true)">Notify</button>
            @if (message()) {
                <agl-message severity="info" text="Saved" />
            }
            <button type="button" id="filters" (click)="drawer.set(true)">Filters</button>
            <agl-drawer header="Filters" [(visible)]="drawer">Nothing to filter</agl-drawer>
            <agl-progress-spinner ariaLabel="Loading" />
            <agl-chart type="bar" [data]="bars" [options]="chartOptions" ariaLabel="Orders" width="200px" height="100px" />
        </main>
    `
})
export class ReducedMotion {
    readonly value = signal(20);
    readonly message = signal(false);
    readonly drawer = signal(false);
    readonly bars = { labels: ['Mon'], datasets: [{ label: 'Orders', data: [4] }] };
    /* Read back by the test: the chart is told not to animate through its own options. */
    readonly chartOptions: { animation?: boolean } = {};

    constructor() {
        (window as unknown as { chartOptions: object }).chartOptions = this.chartOptions;
    }
}
