import { afterNextRender, Component, DestroyRef, inject, Injector, signal, ViewEncapsulation } from '@angular/core';
import { TooltipOptions } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { ProgressBarModule } from '@anguless/angulux/progressbar';
import { ScrollerModule } from '@anguless/angulux/scroller';
import { TableModule } from '@anguless/angulux/table';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { TooltipPassThrough } from '@anguless/angulux/types/tooltip';

/**
 * Fourth upstream probe page: the changelog entries of PrimeNG 22.1.6 (2026-11-27) that name a
 * module angulux ships, and the 22.1.5 Scroller entry as upstream reworded it.
 *
 * Same rules as upstream-22-1-5.ts. Each scene is written from OUR source and measured in the
 * browser; the only thing taken from upstream is the published sentence that a defect exists.
 * One scene per `?case=`, `?v=` for a variant.
 */
const PARAMS = new URLSearchParams(location.search);
const CASE = PARAMS.get('case') ?? '';
const VARIANT = PARAMS.get('v') ?? '';

/** What the probes read back: lifecycle counts and the events a component emitted. */
interface Probe {
    life: { created: number; destroyed: number };
    lazyLoads: { first: number | null; rows: number | null; sortField: unknown; sortOrder: number | null; filters: string }[];
    scrollerLoads: { first: number; last: number }[];
    set: Record<string, (value: unknown) => void>;
}
const probe: Probe = { life: { created: 0, destroyed: 0 }, lazyLoads: [], scrollerLoads: [], set: {} };
(window as unknown as { __agl2216: Probe }).__agl2216 = probe;

/** The saved state the lazy table restores: page 3, sorted by name descending, and a filter when `?v=filter`. */
if (CASE === 'table-lazy-state') {
    const filters = VARIANT === 'filter' ? { code: [{ value: 'C2', matchMode: 'startsWith', operator: 'and' }] } : {};
    sessionStorage.setItem('verify-lazy-state', JSON.stringify({ first: 20, rows: 10, sortField: 'name', sortOrder: -1, filters }));
}

/** Counts each instance created and destroyed, so a view left behind shows as a difference. */
@Component({
    selector: 'agl-verify-life',
    template: `<b class="life-mark">live</b>`
})
export class Life {
    constructor() {
        probe.life.created++;
        inject(DestroyRef).onDestroy(() => probe.life.destroyed++);
    }
}

interface LazyRow {
    id: number;
    name: string;
    code: string;
}

@Component({
    selector: 'agl-verify-root',
    encapsulation: ViewEncapsulation.None,
    imports: [ButtonModule, Life, ProgressBarModule, ScrollerModule, TableModule, TooltipModule],
    styles: [
        `
            .tt-row {
                display: flex;
                gap: 2rem;
                align-items: center;
                margin: 3rem 6rem;
            }
            .my-tip {
                position: absolute;
                background: #222;
                color: #fff;
                padding: 0.5rem;
            }
            .perf-grid {
                display: flex;
                flex-wrap: wrap;
                gap: 2px;
            }
        `
    ],
    template: `
        <h1>angulux — upstream 22.1.6 probes</h1>
        @switch (kase) {
            <!-- Tooltip: Escape with a hide delay. -->
            @case ('tt-escape') {
                <section id="sec-tt-escape">
                    <div class="tt-row">
                        <button id="esc-delay" type="button" aglTooltip="Escape tip" [hideDelay]="1500" tooltipPosition="bottom">escape</button>
                    </div>
                </section>
            }

            <!-- Tooltip: tooltipOptions replaced while the tooltip is open. -->
            @case ('tt-options') {
                <section id="sec-tt-options">
                    <div class="tt-row">
                        <button id="opt-open" type="button" aglTooltip="Options tip" [tooltipOptions]="opts()" tooltipPosition="bottom">options</button>
                    </div>
                </section>
            }

            <!-- Tooltip: template content, shown and hidden again and again. -->
            @case ('tt-template') {
                <section id="sec-tt-template">
                    <div class="tt-row">
                        <button id="tpl-target" type="button" [aglTooltip]="tplTip" tooltipPosition="bottom">template</button>
                    </div>
                    <ng-template #tplTip><span class="tpl-tip">Template tip <agl-verify-life /></span></ng-template>
                </section>
            }

            <!-- Tooltip: hidden by a scroll or a resize, then hovered again. -->
            @case ('tt-scroll') {
                <section id="sec-tt-scroll" style="height: 2400px">
                    <div class="tt-row">
                        <button id="scroll-target" type="button" aglTooltip="Scroll tip" tooltipPosition="bottom">scroll</button>
                    </div>
                </section>
            }

            <!-- Tooltip: a hide delay and tooltipDisabled given together at creation. -->
            @case ('tt-init-timer') {
                <section id="sec-tt-init-timer">
                    <div class="tt-row">
                        <button id="timer-a" type="button" aglTooltip="Timer A" [hideDelay]="4321" [tooltipDisabled]="false">a</button>
                        <button id="timer-b" type="button" aglTooltip="Timer B" [tooltipOptions]="{ hideDelay: 4321 }" [tooltipDisabled]="false">b</button>
                        <button id="timer-c" type="button" aglTooltip="Timer C" [tooltipDisabled]="true" [hideDelay]="4321">c</button>
                    </div>
                </section>
            }

            <!-- Tooltip: the id option. -->
            @case ('tt-id') {
                <section id="sec-tt-id">
                    <div class="tt-row">
                        <button id="id-target" type="button" aglTooltip="Id tip" [tooltipOptions]="{ id: 'custom-tip-id' }" tooltipPosition="bottom">id</button>
                    </div>
                </section>
            }

            <!-- Tooltip: pTooltipUnstyled and pTooltipPT switched off, and an unstyled persistent tooltip. -->
            @case ('tt-unstyled') {
                <section id="sec-tt-unstyled">
                    <div class="tt-row">
                        <button id="uns-toggle" type="button" aglTooltip="Unstyled tip" [pTooltipUnstyled]="uns()" tooltipPosition="bottom">unstyled</button>
                        <button id="pt-toggle" type="button" aglTooltip="PT tip" [pTooltipPT]="pt()" tooltipPosition="bottom">pt</button>
                        <button id="uns-persist" type="button" aglTooltip="Unstyled persistent tip" [pTooltipUnstyled]="true" [pTooltipPT]="{ root: { class: 'my-tip' } }" tooltipPosition="right">persistent</button>
                    </div>
                </section>
            }

            <!-- Tooltip: what it costs to create many before any hover (?v= tooltip, button or plain). -->
            @case ('tt-perf') {
                <section id="sec-tt-perf">
                    <button id="perf-mount" type="button" (click)="mount()">mount</button>
                    <p id="perf-result">{{ perfResult() }}</p>
                    @if (mounted()) {
                        <div class="perf-grid">
                            @if (variant === 'tooltip') {
                                @for (i of perfItems; track i) {
                                    <span [aglTooltip]="'Tip ' + i">{{ i }}</span>
                                }
                            } @else if (variant === 'button') {
                                @for (i of perfItems; track i) {
                                    <span aglButton>{{ i }}</span>
                                }
                            } @else {
                                @for (i of perfItems; track i) {
                                    <span>{{ i }}</span>
                                }
                            }
                        </div>
                    }
                </section>
            }

            <!-- Tooltip: fitContent false and true, beside the right edge of the window. -->
            @case ('tt-fit') {
                <section id="sec-tt-fit">
                    <button id="fit-false" type="button" aglTooltip="A tooltip that has no room on the right" tooltipPosition="right" [fitContent]="false" style="position: absolute; right: 1rem; top: 6rem">fit false</button>
                    <button id="fit-true" type="button" aglTooltip="A tooltip that has no room on the right" tooltipPosition="right" [fitContent]="true" style="position: absolute; right: 1rem; top: 12rem">fit true</button>
                </section>
            }

            <!-- Tooltip: appendTo self, target, a selector, and an element of the page. -->
            @case ('tt-append') {
                <section id="sec-tt-append">
                    <div class="tt-row">
                        <button id="app-ref" type="button" aglTooltip="Body tip" tooltipPosition="right">body</button>
                        <button id="app-self" type="button" aglTooltip="Self tip" appendTo="self" tooltipPosition="bottom">self</button>
                        <button id="app-target" type="button" aglTooltip="Target tip" appendTo="target" tooltipPosition="bottom">target</button>
                        <button id="app-selector" type="button" aglTooltip="Selector tip" appendTo="#append-box" tooltipPosition="bottom">selector</button>
                    </div>
                    <div id="append-box" #appendBox style="position: relative; margin: 2rem 6rem 0 12rem; padding: 2rem; border: 1px dashed #888; min-height: 6rem">
                        <button id="app-custom" type="button" aglTooltip="Custom tip" [appendTo]="appendBox" tooltipPosition="right">custom</button>
                    </div>
                </section>
            }

            <!-- Tooltip: where the arrow points, centred, beside a wide target, and flipped at the edge. -->
            @case ('tt-arrow') {
                <section id="sec-tt-arrow">
                    <div class="tt-row">
                        <button id="arrow-top" type="button" aglTooltip="A tooltip with a long text, wider than its target" tooltipPosition="top">top</button>
                        <button id="arrow-wide" type="button" aglTooltip="Hi" tooltipPosition="bottom" style="width: 20rem">a wide target</button>
                    </div>
                    <button id="arrow-edge" type="button" aglTooltip="A tooltip with a long text, wider than its target" tooltipPosition="top" style="position: absolute; left: 0; top: 14rem">edge</button>
                </section>
            }

            <!-- ProgressBar: the attributes of the progressbar role. -->
            @case ('pb-aria') {
                <section id="sec-pb-aria">
                    <agl-progressbar id="pb" [value]="40" />
                </section>
            }

            <!-- Table: a lazy table restoring a saved page, sort and (?v=filter) filter. -->
            @case ('table-lazy-state') {
                <section id="sec-table-lazy-state">
                    <agl-table [value]="lazyRows()" [lazy]="true" (onLazyLoad)="loadLazy($event)" [totalRecords]="100" [paginator]="true" [rows]="10" stateStorage="session" stateKey="verify-lazy-state" dataKey="id">
                        <ng-template #header>
                            <tr>
                                <th aglSortableColumn="name">Name <agl-sortIcon field="name" /></th>
                                @if (variant === 'filter') {
                                    <th>Code <agl-columnFilter type="text" field="code" display="menu" /></th>
                                } @else {
                                    <th>Code</th>
                                }
                            </tr>
                        </ng-template>
                        <ng-template #body let-row>
                            <tr class="lazy-row">
                                <td>{{ row.name }}</td>
                                <td>{{ row.code }}</td>
                            </tr>
                        </ng-template>
                    </agl-table>
                </section>
            }

            <!-- Scroller: a lazy list whose number of items changes. -->
            @case ('scroller-lazy') {
                <section id="sec-scroller-lazy">
                    <agl-scroller id="sc-lazy" [items]="scItems()" [itemSize]="30" scrollHeight="200px" [lazy]="true" (onLazyLoad)="scrollerLoad($event)">
                        <ng-template #item let-item>
                            <div style="height: 30px">{{ item }}</div>
                        </ng-template>
                    </agl-scroller>
                </section>
            }

            @default {
                <p id="no-case">no case: {{ kase }}</p>
            }
        }
    `
})
export class Upstream2216 {
    kase = CASE;
    variant = VARIANT;
    private injector = inject(Injector);

    opts = signal<TooltipOptions>({ tooltipStyleClass: 'opt-a' });
    uns = signal<boolean | undefined>(true);
    pt = signal<TooltipPassThrough | undefined>({ root: { class: 'pt-mark' } });

    perfItems = Array.from({ length: 1000 }, (_, i) => i);
    mounted = signal(false);
    perfResult = signal('');

    lazyRows = signal<LazyRow[] | undefined>(VARIANT === 'undef' ? undefined : []);
    scItems = signal<string[]>(Array.from({ length: 100 }, (_, i) => `Item ${i}`));

    constructor() {
        probe.set['opts'] = (value) => this.opts.set(value as TooltipOptions);
        probe.set['uns'] = (value) => this.uns.set(value as boolean | undefined);
        probe.set['pt'] = (value) => this.pt.set(value as TooltipPassThrough | undefined);
        probe.set['scItems'] = (value) => this.scItems.set(Array.from({ length: value as number }, (_, i) => `Item ${i}`));
    }

    /** Create the thousand elements and time it up to the frame that renders them. */
    mount() {
        const start = performance.now();
        this.mounted.set(true);
        afterNextRender(() => this.perfResult.set((performance.now() - start).toFixed(1)), { injector: this.injector });
    }

    loadLazy(event: { first?: number | null; rows?: number | null; sortField?: unknown; sortOrder?: number | null; filters?: unknown }) {
        probe.lazyLoads.push({ first: event.first ?? null, rows: event.rows ?? null, sortField: event.sortField ?? null, sortOrder: event.sortOrder ?? null, filters: JSON.stringify(event.filters ?? {}) });
        const first = event.first ?? 0;
        setTimeout(() => this.lazyRows.set(Array.from({ length: 10 }, (_, i) => ({ id: first + i, name: `Name ${first + i}`, code: `C${first + i}` }))));
    }

    scrollerLoad(event: { first: number; last: number }) {
        probe.scrollerLoads.push({ first: event.first, last: event.last });
    }
}
