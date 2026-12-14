import { Component, signal } from '@angular/core';
import { ProgressBarModule } from '@anguless/angulux/progressbar';
import { RippleModule } from '@anguless/angulux/ripple';
import { SkeletonModule } from '@anguless/angulux/skeleton';
import { TabsModule } from '@anguless/angulux/tabs';

/**
 * Decorative motion, which has to stop when the user asks for reduced motion (e2e/probe-reduced-motion.spec.ts): the
 * skeleton shimmer, the tab list's active bar sliding to the picked tab, the progress bar growing to a new value, and
 * the click ripple. Ripple is off by default, so this page turns it on (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ProgressBarModule, RippleModule, SkeletonModule, TabsModule],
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
        </main>
    `
})
export class ReducedMotion {
    readonly value = signal(20);
}
