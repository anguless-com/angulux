import { ApplicationRef, Component, inject } from '@angular/core';
import { TooltipModule } from '@anguless/angulux/tooltip';

/**
 * A zone-based page, for the upstream entries that are about zone apps (Tooltip, 22.1.5: "each
 * hover runs change detection many times"; 22.1.6: clicks in template content). Everything else
 * in the verify app is zoneless.
 *
 * main.ts loads zone.js before bootstrapping this component with zone change detection. The page
 * counts ApplicationRef.tick, which is what zone change detection runs after an event handled
 * inside the Angular zone, and exposes the count as `window.__aglTicks`.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [TooltipModule],
    template: `
        <h1>angulux — zone probe</h1>
        <section id="sec-zone" style="display: flex; gap: 3rem; margin: 4rem">
            <button id="zone-plain" type="button">no tooltip</button>
            <button id="zone-tooltip" type="button" aglTooltip="Zone tip">tooltip</button>
            <button id="zone-tooltip-delay" type="button" aglTooltip="Zone tip, delayed" [showDelay]="50" [hideDelay]="50">tooltip with delays</button>
            <button id="zone-tpl" type="button" [aglTooltip]="zoneTip" tooltipPosition="bottom">template tooltip</button>
        </section>
        <ng-template #zoneTip>
            <span>Clicks in the tooltip: <button id="zone-tpl-btn" type="button" (click)="tplClicks = tplClicks + 1">count</button></span>
        </ng-template>
        <p id="zone-tpl-clicks">{{ tplClicks }}</p>
    `
})
export class UpstreamZone {
    /**
     * A plain field on purpose (Tooltip, 22.1.6: "clicks in template content do not update zone.js
     * apps"): in a zone app only the zone runs change detection after a click changes one.
     */
    tplClicks = 0;

    constructor() {
        const appRef = inject(ApplicationRef);
        const win = window as unknown as { __aglTicks: number; __aglZone: boolean };
        win.__aglTicks = 0;
        win.__aglZone = typeof (window as unknown as { Zone?: unknown }).Zone !== 'undefined';
        const tick = appRef.tick.bind(appRef);
        appRef.tick = () => {
            win.__aglTicks++;
            tick();
        };
    }
}
