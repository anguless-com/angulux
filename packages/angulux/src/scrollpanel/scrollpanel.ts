import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, contentChild, ElementRef, inject, Input, NgModule, numberAttribute, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import type { ScrollPanelPassThrough } from '@anguless/angulux/types/scrollpanel';
import { ScrollPanelStyle } from './style/scrollpanelstyle';

/** Length of a bar and how far it is from the start, both in percent. */
interface Bar {
    size: number;
    offset: number;
}

/**
 * ScrollPanel scrolls what is written in it, with bars that look the same in every browser and lie
 * over the content while the pointer is on it.
 *
 * It is the browser that scrolls: the wheel, a finger and the keys work as anywhere else, and Tab
 * reaches the content as long as there is more of it than fits. The bars are for the pointer only.
 * @group Components
 */
@Component({
    selector: 'agl-scroll-panel, agl-scrollPanel, agl-scrollpanel',
    imports: [NgTemplateOutlet, BindModule],
    template: `
        <div [aglBind]="ptm('contentContainer')" [class]="cx('contentContainer')">
            <div #content [aglBind]="ptm('content')" [class]="cx('content')" [attr.tabindex]="barX() || barY() ? 0 : null" (mouseenter)="refresh()" (scroll)="refresh()">
                @if (contentTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <ng-content />
                }
            </div>
        </div>
        @if (barX(); as bar) {
            <div
                [aglBind]="ptm('barX')"
                [class]="cx('barX')"
                [style.width.%]="bar.size"
                [style.inset-inline-start.%]="bar.offset"
                aria-hidden="true"
                data-pc-group-section="bar"
                (pointerdown)="onGrab($event)"
                (pointermove)="onDrag($event, 'x')"
                (lostpointercapture)="grabbed = undefined"
            ></div>
        }
        @if (barY(); as bar) {
            <div
                [aglBind]="ptm('barY')"
                [class]="cx('barY')"
                [style.height.%]="bar.size"
                [style.inset-block-start.%]="bar.offset"
                aria-hidden="true"
                data-pc-group-section="bar"
                (pointerdown)="onGrab($event)"
                (pointermove)="onDrag($event, 'y')"
                (lostpointercapture)="grabbed = undefined"
            ></div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ScrollPanelStyle, { provide: PARENT_INSTANCE, useExisting: ScrollPanel }],
    host: {
        '[class]': 'cn(cx("root"), styleClass)'
    },
    hostDirectives: [Bind]
})
export class ScrollPanel extends BaseComponent<ScrollPanelPassThrough> {
    componentName = 'ScrollPanel';

    _componentStyle = inject(ScrollPanelStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * It has no effect: the browser scrolls when an arrow key is pressed.
     * @deprecated since v22.0.0.
     * @group Props
     */
    @Input({ transform: numberAttribute }) step: number = 5;
    /**
     * The content, in place of what is written in the panel.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });

    private contentElement = viewChild.required<ElementRef<HTMLElement>>('content');

    protected barX = signal<Bar | undefined>(undefined, { equal: same });

    protected barY = signal<Bar | undefined>(undefined, { equal: same });

    /** Where the pointer holds a bar, and how far the content was scrolled there. */
    protected grabbed: { x: number; y: number; left: number; top: number } | undefined;

    private stop: (() => void) | undefined;

    constructor() {
        super();
        afterNextRender(() => {
            const content = this.contentElement().nativeElement;
            const refresh = () => this.refresh();
            const size = new ResizeObserver(refresh);
            const change = new MutationObserver(refresh);

            size.observe(content);
            change.observe(content, { childList: true, characterData: true, subtree: true });
            // An image has no size before it is there, and says so to nobody above it.
            content.addEventListener('load', refresh, true);
            this.stop = () => {
                size.disconnect();
                change.disconnect();
            };
        });
    }

    onDestroy() {
        this.stop?.();
    }

    /**
     * Scrolls the content to this height, in pixels from its top.
     * @param scrollTop
     * @group Method
     */
    scrollTop(scrollTop: number) {
        this.contentElement().nativeElement.scrollTop = scrollTop;
    }

    /**
     * Measures the content again.
     * @group Method
     */
    refresh() {
        const { scrollWidth, clientWidth, scrollLeft, scrollHeight, clientHeight, scrollTop } = this.contentElement().nativeElement;

        this.barX.set(toBar(scrollWidth, clientWidth, scrollLeft));
        this.barY.set(toBar(scrollHeight, clientHeight, scrollTop));
    }

    protected onGrab(event: PointerEvent) {
        if (event.button === 0) {
            const { scrollLeft, scrollTop } = this.contentElement().nativeElement;

            event.preventDefault();
            (event.target as HTMLElement).setPointerCapture(event.pointerId);
            this.grabbed = { x: event.clientX, y: event.clientY, left: scrollLeft, top: scrollTop };
        }
    }

    protected onDrag(event: PointerEvent, axis: 'x' | 'y') {
        const { grabbed } = this;

        if (grabbed) {
            const content = this.contentElement().nativeElement;
            const bar = event.target as HTMLElement;

            if (axis === 'x') {
                content.scrollLeft = grabbed.left + ((event.clientX - grabbed.x) * (content.scrollWidth - content.clientWidth)) / (content.clientWidth - bar.offsetWidth);
            } else {
                content.scrollTop = grabbed.top + ((event.clientY - grabbed.y) * (content.scrollHeight - content.clientHeight)) / (content.clientHeight - bar.offsetHeight);
            }
        }
    }
}

function same(one: Bar | undefined, other: Bar | undefined): boolean {
    return one?.size === other?.size && one?.offset === other?.offset;
}

/** No bar where all of it fits. A pixel is not worth one: browsers round. */
function toBar(all: number, seen: number, scrolled: number): Bar | undefined {
    const size = Math.max(10, (seen / all) * 100);

    return all - seen > 1 ? { size, offset: (Math.abs(scrolled) * (100 - size)) / (all - seen) } : undefined;
}

@NgModule({
    imports: [ScrollPanel, SharedModule, BindModule],
    exports: [ScrollPanel, SharedModule, BindModule]
})
export class ScrollPanelModule {}
