import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChildren, EventEmitter, inject, Input, NgModule, numberAttribute, Output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { isRTL } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import type { SplitterPassThrough, SplitterResizeEndEvent, SplitterResizeStartEvent } from '@anguless/angulux/types/splitter';
import { SplitterStyle } from './style/splitterstyle';

/**
 * Splitter lays panels side by side, or one under the other, with a line between them that is
 * moved with the pointer or with the arrow keys. Each panel is a template named `panel`.
 * @group Components
 */
@Component({
    selector: 'agl-splitter',
    imports: [NgTemplateOutlet, BindModule],
    template: `
        @for (panel of panels(); track panel; let i = $index) {
            <div [aglBind]="ptm('panel')" [class]="cn(cx('panel'), panelStyleClass)" [style]="panelStyle" [style.flex-basis]="basis(i)">
                <ng-container *ngTemplateOutlet="panel" />
            </div>
            @if (!$last) {
                <div
                    [aglBind]="ptm('gutter')"
                    [class]="cx('gutter', { index: i })"
                    (pointerdown)="onPointerDown($event, i)"
                    (pointermove)="onPointerMove($event)"
                    (lostpointercapture)="onResizeEnded($event)"
                    [attr.data-p-gutter-resizing]="resizing() === i"
                    [attr.data-p]="dataP"
                >
                    <div
                        [aglBind]="ptm('gutterHandle')"
                        [class]="cx('gutterHandle')"
                        role="separator"
                        tabindex="0"
                        [style.width.px]="horizontal() ? gutterSize : null"
                        [style.height.px]="horizontal() ? null : gutterSize"
                        [attr.aria-orientation]="horizontal() ? 'vertical' : 'horizontal'"
                        [attr.aria-valuemin]="round(min(i))"
                        [attr.aria-valuemax]="round(sizes()[i] + sizes()[i + 1] - min(i + 1))"
                        [attr.aria-valuenow]="round(sizes()[i])"
                        (keydown)="onKeyDown($event, i)"
                        (keyup)="onResizeEnded($event)"
                        (blur)="onResizeEnded($event)"
                    ></div>
                </div>
            }
        }
    `,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p-resizing]': 'resizing() !== undefined',
        '[attr.data-p]': 'dataP'
    },
    providers: [SplitterStyle, { provide: PARENT_INSTANCE, useExisting: Splitter }],
    hostDirectives: [Bind]
})
export class Splitter extends BaseComponent<SplitterPassThrough> {
    componentName = 'Splitter';

    _componentStyle = inject(SplitterStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Style class of the component.
     * @deprecated since v20. Use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Style class of the panels.
     * @group Props
     */
    @Input() panelStyleClass: string | undefined;
    /**
     * Inline style of the panels.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) panelStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Where the sizes are kept for a `stateKey`: 'session' for sessionStorage, 'local' for localStorage.
     * @defaultValue session
     * @group Props
     */
    @Input() stateStorage: string | undefined = 'session';
    /**
     * Name under which the sizes are kept, for the next time the splitter is drawn.
     * @group Props
     */
    @Input() stateKey: string | undefined | null = null;
    /**
     * Whether the panels lie side by side, 'horizontal', or one under the other, 'vertical'.
     * @defaultValue horizontal
     * @group Props
     */
    @Input() layout: string | undefined = 'horizontal';
    /**
     * Width of the line between two panels, in pixels.
     * @defaultValue 4
     * @group Props
     */
    @Input({ transform: numberAttribute }) gutterSize: number = 4;
    /**
     * How far an arrow key moves the line, in pixels.
     * @defaultValue 5
     * @group Props
     */
    @Input({ transform: numberAttribute }) step: number = 5;
    /**
     * The least size of each panel, in percent.
     * @group Props
     */
    @Input() minSizes: number[] = [];
    /**
     * The size of each panel, in percent. A panel without one takes its part of what is left.
     * @group Props
     */
    @Input() set panelSizes(sizes: number[] | null | undefined) {
        this.given.set(sizes ?? []);
    }
    get panelSizes(): number[] {
        return this.sizes();
    }
    /**
     * Emitted when the reader lets go of a line.
     * @param {SplitterResizeEndEvent} event - Custom panel resize end event
     * @group Emits
     */
    @Output() onResizeEnd: EventEmitter<SplitterResizeEndEvent> = new EventEmitter<SplitterResizeEndEvent>();
    /**
     * Emitted when the reader begins to move a line.
     * @param {SplitterResizeStartEvent} event - Custom panel resize start event
     * @group Emits
     */
    @Output() onResizeStart: EventEmitter<SplitterResizeStartEvent> = new EventEmitter<SplitterResizeStartEvent>();
    /**
     * The panels.
     * @group Templates
     */
    panels = contentChildren<TemplateRef<void>>('panel', { descendants: false });

    private given = signal<number[]>([]);

    protected sizes = computed(() => {
        const given = this.given();
        const sizes = this.panels().map((_, index) => given[index] || 0);
        const left = Math.max(0, 100 - sizes.reduce((sum, size) => sum + size, 0));
        const without = sizes.filter((size) => !size).length;

        return sizes.map((size) => size || left / without);
    });

    /** Which line is moved, by its place. */
    protected resizing = signal<number | undefined>(undefined);

    /** Where the pointer took hold of the line, and what the panel before it measured. */
    private start = { position: 0, size: 0 };

    onAfterContentInit() {
        if (this.stateKey != null && isPlatformBrowser(this.platformId)) {
            const sizes = this.restored();

            if (sizes?.length === this.panels().length && sizes.every((size) => typeof size === 'number')) {
                this.given.set(sizes);
            }
        }
    }

    protected horizontal(): boolean {
        return this.layout !== 'vertical';
    }

    protected min(index: number): number {
        return this.minSizes[index] ?? 0;
    }

    protected round(size: number): number {
        return Math.round(size * 100) / 100;
    }

    protected basis(index: number): string {
        return `calc((100% - ${(this.panels().length - 1) * this.gutterSize}px) * ${this.sizes()[index] / 100})`;
    }

    /** What the panels have between them, in pixels. */
    private room(): number {
        const el: HTMLElement = this.el.nativeElement;

        return (this.horizontal() ? el.clientWidth : el.clientHeight) - (this.panels().length - 1) * this.gutterSize;
    }

    private forward(): 1 | -1 {
        return this.horizontal() && isRTL(this.el.nativeElement) ? -1 : 1;
    }

    protected onPointerDown(event: PointerEvent, index: number) {
        if (event.button === 0) {
            const gutter = event.currentTarget as HTMLElement;

            // No text is marked on the way, and the arrow keys go on from here.
            event.preventDefault();
            (gutter.firstElementChild as HTMLElement).focus({ preventScroll: true });
            gutter.setPointerCapture(event.pointerId);
            this.start = { position: this.horizontal() ? event.clientX : event.clientY, size: this.sizes()[index] };
            this.begin(event, index);
        }
    }

    protected onPointerMove(event: PointerEvent) {
        const index = this.resizing();

        if (index !== undefined && (event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) {
            const moved = ((this.horizontal() ? event.clientX : event.clientY) - this.start.position) * this.forward();

            this.resize(index, this.start.size + (moved * 100) / this.room());
        }
    }

    protected onKeyDown(event: KeyboardEvent, index: number) {
        const [back, on] = this.horizontal() ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
        const step = ((this.step * 100) / this.room()) * this.forward();
        const by = { [back]: -step, [on]: step, Home: -100, End: 100 }[event.key];

        if (by) {
            event.preventDefault();
            this.begin(event, index);
            this.resize(index, this.sizes()[index] + by);
        }
    }

    private begin(event: Event, index: number) {
        if (this.resizing() !== index) {
            this.resizing.set(index);
            this.onResizeStart.emit({ originalEvent: event, sizes: this.sizes() });
        }
    }

    /** What one panel takes, the next one gives. */
    private resize(index: number, size: number) {
        const sizes = [...this.sizes()];
        const both = sizes[index] + sizes[index + 1];

        sizes[index] = Math.max(this.min(index), Math.min(both - this.min(index + 1), size));
        sizes[index + 1] = both - sizes[index];
        this.given.set(sizes);
    }

    protected onResizeEnded(event: Event) {
        if (this.resizing() !== undefined) {
            this.resizing.set(undefined);
            this.onResizeEnd.emit({ originalEvent: event, sizes: this.sizes() });

            if (this.stateKey != null) {
                this.storage()?.setItem(this.stateKey, JSON.stringify(this.sizes()));
            }
        }
    }

    private storage(): Storage | undefined {
        const window = this.document.defaultView;

        return this.stateStorage === 'local' ? window?.localStorage : window?.sessionStorage;
    }

    private restored(): number[] | undefined {
        try {
            return JSON.parse(this.storage()?.getItem(this.stateKey as string) ?? '');
        } catch {
            return undefined;
        }
    }

    get dataP() {
        return this.horizontal() ? 'horizontal' : 'vertical';
    }
}

@NgModule({
    imports: [Splitter, SharedModule, BindModule],
    exports: [Splitter, SharedModule, BindModule]
})
export class SplitterModule {}
