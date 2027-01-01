import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild, ElementRef,
    EventEmitter,
    HostListener,
    inject,
    InjectionToken,
    input,
    Input,
    NgModule,
    NgZone,
    numberAttribute,
    Output,
    TemplateRef,
    ViewEncapsulation,
    ViewRef
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { $dt } from '@anguless/angulux-styled';
import { absolutePosition, addClass, appendChild, getOffset, isIOS, isTouchDevice } from '@anguless/angulux-utils';
import { OverlayService, SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ConnectedOverlayScrollHandler, ɵfocusFirst, ɵgetFocusableElements, ɵstyleOf } from '@anguless/angulux/dom';
import { MotionModule } from '@anguless/angulux/motion';
import { Nullable, VoidListener } from '@anguless/angulux/ts-helpers';
import { PopoverContentTemplateContext, PopoverPassThrough } from '@anguless/angulux/types/popover';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { Subscription } from 'rxjs';
import { PopoverStyle } from './style/popoverstyle';

const POPOVER_INSTANCE = new InjectionToken<Popover>('POPOVER_INSTANCE');

/**
 * Popover is a container component that can overlay other components on page.
 * @group Components
 */
@Component({
    selector: 'agl-popover',
    standalone: true,
    imports: [CommonModule, Bind, MotionModule],
    providers: [PopoverStyle, { provide: POPOVER_INSTANCE, useExisting: Popover }, { provide: PARENT_INSTANCE, useExisting: Popover }],
    hostDirectives: [Bind],
    template: `
        @if (render) {
            <div
                [aglBind]="ptm('root')"
                [class]="cn(cx('root'), styleClass)"
                [style]="sx('root')"
                [ngStyle]="style"
                (click)="onOverlayClick($event)"
                (keydown)="onKeydown($event)"
                role="dialog"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledBy]="ariaLabelledBy"
                [aglMotion]="overlayVisible"
                aglMotionName="p-anchored-overlay"
                [aglMotionAppear]="true"
                (aglMotionOnEnter)="onAnimationStart($event)"
                (aglMotionOnAfterLeave)="onAnimationEnd()"
                [aglMotionOptions]="computedMotionOptions()"
            >
                <div [aglBind]="ptm('content')" [class]="cx('content')" (click)="onContentClick($event)" (mousedown)="onContentClick($event)">
                    <ng-content></ng-content>
                    <ng-template *ngTemplateOutlet="contentTemplate(); context: { closeCallback: onCloseClick.bind(this) }"></ng-template>
                </div>
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class Popover extends BaseComponent<PopoverPassThrough> {
    componentName = 'Popover';

    $pcPopover: Popover | undefined = inject(POPOVER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Defines a string that labels the input for accessibility.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Enables to hide the overlay when outside is clicked.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dismissable: boolean = true;
    /**
     * Inline style of the component.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: any } | null | undefined;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>('body');
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Aria label of the close icon.
     * @group Props
     */
    @Input() ariaCloseLabel: string | undefined;
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * When enabled, focus moves into the panel on show: to the `initialFocus` target, else an element
     * marked `autofocus`, else the first focusable element.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusOnShow: boolean = true;
    /**
     * Names the element that receives focus when the panel opens: a CSS selector matched inside the
     * panel. It may name a component or a group of fields: the first control in it gets focus. Applies
     * with `focusOnShow`.
     * @group Props
     */
    @Input() initialFocus: string | undefined;
    /**
     * Transition options of the show animation.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() showTransitionOptions: string = '.12s cubic-bezier(0, 0, 0.2, 1)';
    /**
     * Transition options of the hide animation.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() hideTransitionOptions: string = '.1s linear';
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Callback to invoke when an overlay becomes visible.
     * @group Emits
     */
    @Output() onShow: EventEmitter<any> = new EventEmitter();
    /**
     * Callback to invoke when an overlay gets hidden.
     * @group Emits
     */
    @Output() onHide: EventEmitter<any> = new EventEmitter<any>();

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    container: Nullable<HTMLDivElement>;

    overlayVisible: boolean = false;

    render: boolean = false;

    selfClick: boolean = false;

    documentClickListener: VoidListener;

    target: any;

    willHide: Nullable<boolean>;

    scrollHandler: Nullable<ConnectedOverlayScrollHandler>;

    documentResizeListener: VoidListener;

    /**
     * Custom content template.
     * @param {PopoverContentTemplateContext} context - content context.
     * @see {@link PopoverContentTemplateContext}
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<PopoverContentTemplateContext>>('content', { descendants: false });

    destroyCallback: Nullable<Function>;

    overlayEventListener: Nullable<(event?: any) => void>;

    overlaySubscription: Subscription | undefined;

    _componentStyle = inject(PopoverStyle);

    zone = inject(NgZone);

    overlayService = inject(OverlayService);

    bindDocumentClickListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.documentClickListener) {
                let documentEvent = isIOS() ? 'touchstart' : 'click';
                const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : this.document;

                this.documentClickListener = this.renderer.listen(documentTarget, documentEvent, (event) => {
                    if (!this.dismissable) {
                        return;
                    }

                    if (!this.container?.contains(event.target) && this.target !== event.target && !this.target.contains(event.target) && !this.selfClick) {
                        this.hide();
                    }

                    this.selfClick = false;
                    this.cd.markForCheck();
                });
            }
        }
    }

    unbindDocumentClickListener() {
        if (this.documentClickListener) {
            this.documentClickListener();
            this.documentClickListener = null;
            this.selfClick = false;
        }
    }

    /**
     * Toggles the visibility of the panel.
     * @param {Event} event - Browser event
     * @param {Target} target - Target element.
     * @group Method
     */
    toggle(event: any, target?: any) {
        if (this.overlayVisible) {
            if (this.hasTargetChanged(event, target)) {
                this.destroyCallback = () => {
                    this.show(null, target || event.currentTarget || event.target);
                };
            }

            this.hide();
        } else {
            this.show(event, target);
        }
    }
    /**
     * Displays the panel.
     * @param {Event} event - Browser event
     * @param {Target} target - Target element.
     * @group Method
     */
    show(event: any, target?: any) {
        target && event && event.stopPropagation();

        // Clear container if it exists from previous show
        if (this.container && !this.overlayVisible) {
            this.container = null;
        }

        this.target = target || event.currentTarget || event.target;
        this.overlayVisible = true;
        this.render = true;
        this.cd.markForCheck();
    }

    onOverlayClick(event: MouseEvent) {
        this.overlayService.add({
            originalEvent: event,
            target: this.el.nativeElement
        });

        this.selfClick = true;
    }

    onContentClick(event: MouseEvent) {
        const targetElement = event.target as HTMLElement;
        this.selfClick = event.offsetX < targetElement.clientWidth && event.offsetY < targetElement.clientHeight;
    }

    hasTargetChanged(event: any, target: any) {
        return this.target != null && this.target !== (target || event.currentTarget || event.target);
    }

    appendOverlay() {
        if (this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') {
                appendChild(this.document.body, this.container!);
            } else {
                appendChild(this.$appendTo(), this.container!);
            }
        }
    }

    restoreAppend() {
        if (this.container && this.$appendTo() && this.$appendTo() !== 'self') {
            appendChild(this.el.nativeElement, this.container);
        }
    }

    setZIndex() {
        if (this.autoZIndex) {
            ZIndexUtils.set('overlay', this.container, this.baseZIndex + this.config.zIndex.overlay);
        }
    }

    align() {
        if (this.target && this.container) {
            const { style } = this.container;
            absolutePosition(this.container, this.target, false);

            // Moved over its target for want of room (absolutePosition takes the margin away then): its arrow would point at nothing.
            if (style.marginTop === '0px') style.setProperty($dt('popover.gutter').name, '0px');

            const containerOffset = <any>getOffset(this.container);
            const targetOffset = <any>getOffset(this.target);
            // The arrow sits `inset` from the panel's left edge, which is the target's left edge
            // until the panel has to slide left to stay on screen. It follows the target then, and
            // under a target narrower than twice the inset it points at the middle. The old sum
            // took two corner radii off and put the tip to the left of a target at the right edge.
            const arrow = $dt('popover.arrow.left').name;
            style.setProperty(arrow, '0px');
            const inset = parseFloat(this.document.defaultView?.getComputedStyle(this.container, '::before').left ?? '') || 0;
            // Where the panel was just put, not where it is drawn: it is scaled while it enters.
            // On a right-to-left page it is placed from its inline end, which is the same left edge.
            const placed = parseFloat(style.insetInlineStart || style.insetInlineEnd);
            const arrowLeft = targetOffset.left - (Number.isNaN(placed) ? containerOffset.left : placed) - this.container.clientLeft + Math.min(this.target.getBoundingClientRect().width / 2, inset) - inset;
            style.setProperty(arrow, `${arrowLeft}px`);

            if (containerOffset.top < targetOffset.top) {
                this.container.setAttribute('data-p-popover-flipped', 'true');
                !this.$unstyled() && addClass(this.container, 'p-popover-flipped');
            }
        }
    }

    onAnimationStart(event: MotionEvent) {
        this.container = event.element as HTMLDivElement;
        this.container?.setAttribute(this.$attrSelector, '');
        this.appendOverlay();
        this.align();
        this.setZIndex();
        this.bindDocumentClickListener();
        this.bindDocumentResizeListener();
        this.bindScrollListener();

        if (this.focusOnShow) {
            this.focus();
        }

        this.overlayEventListener = (e) => {
            if (this.container && this.container.contains(e.target)) {
                this.selfClick = true;
            }
        };

        this.overlaySubscription = this.overlayService.clickObservable.subscribe(this.overlayEventListener);
        this.onShow.emit(null);
    }

    onAnimationEnd() {
        if (!this.overlayVisible) {
            if (this.destroyCallback) {
                this.destroyCallback();
                this.destroyCallback = null;
            }

            if (this.overlaySubscription) {
                this.overlaySubscription.unsubscribe();
            }

            if (this.autoZIndex) {
                ZIndexUtils.clear(this.container);
            }

            this.onContainerDestroy();
            this.onHide.emit({});
            this.render = false;
            this.container = null;
        }
    }

    focus() {
        // The element the app named wins, then one marked autofocus, then the first focusable element of
        // any kind (#187: only buttons were considered, so a panel of links focused a secondary action).
        // One that cannot take focus is passed over: focus stayed on the target.
        const panel = this.container as HTMLElement;
        let named: HTMLElement | null = null;
        if (this.initialFocus) {
            try {
                named = panel.querySelector<HTMLElement>(this.initialFocus);
            } catch {
                named = null;
            }
        }
        // The library's own helper: the one in angulux-utils counted a control inside a hidden
        // wrapper, and focus given to it stayed on the target.
        const targets = [named, panel.querySelector<HTMLElement>('[autofocus]'), ɵgetFocusableElements(panel)[0]];
        this.zone.runOutsideAngular(() => {
            setTimeout(() => {
                targets.some((target) => {
                    ɵfocusFirst(target);
                    // In a shadow root the document only sees the host of the root as the active element.
                    return panel.contains((panel.getRootNode() as Document | ShadowRoot).activeElement ?? null);
                });
            }, 5);
        });
    }
    /**
     * Hides the panel.
     * @group Method
     */
    hide() {
        if (this.overlayVisible) {
            this.restoreFocusToTarget();
        }
        this.overlayVisible = false;
        this.cd.markForCheck();
    }

    /**
     * Focus inside the panel would fall to <body> once the panel is removed (#188): since focusOnShow
     * moves focus into the panel, Esc or a row that closes the popover left a keyboard user nowhere.
     * Hand focus back to the element the popover was opened from, before the panel goes, and only
     * when focus is still inside it: a click that already moved focus elsewhere is left alone.
     */
    private restoreFocusToTarget() {
        const active = this.document?.activeElement;
        const target = this.target as HTMLElement | null;
        if (!this.container || !active || !this.container.contains(active)) {
            return;
        }
        if (target && typeof target.focus === 'function' && target.isConnected) {
            target.focus();
        }
    }

    /**
     * Tab past the last control of the panel, or Shift+Tab before the first, leaves it as if the
     * panel sat right after its target. The panel closes and hands focus back to the target; Tab
     * then goes on from there to the next control, and Shift+Tab stops on the target. Appended to
     * the body, as it is by default, the panel comes last in the document, so the browser went on
     * to the end of the page, which in a modal dialog is behind its mask, where the dialog's focus
     * trap never sees it.
     */
    onKeydown(event: KeyboardEvent) {
        // Shown controls only: with the last one inside a hidden wrapper, Tab from the last shown one
        // went on to the end of the page and left the panel open.
        const inside = this.container && ɵgetFocusableElements(this.container);
        if (event.key === 'Tab' && inside && this.target && (!inside.length || this.document.activeElement === inside[event.shiftKey ? 0 : inside.length - 1])) {
            event.shiftKey && event.preventDefault();
            this.hide();
        }
    }

    onCloseClick(event: MouseEvent) {
        this.hide();
        event.preventDefault();
    }

    @HostListener('document:keydown.escape', ['$event'])
    onEscapeKeydown(_event: KeyboardEvent) {
        this.hide();
    }

    onWindowResize() {
        if (this.overlayVisible && !isTouchDevice()) {
            this.hide();
        }
    }

    bindDocumentResizeListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.documentResizeListener) {
                const window = this.document.defaultView as Window;
                this.documentResizeListener = this.renderer.listen(window, 'resize', this.onWindowResize.bind(this));
            }
        }
    }

    unbindDocumentResizeListener() {
        if (this.documentResizeListener) {
            this.documentResizeListener();
            this.documentResizeListener = null;
        }
    }

    bindScrollListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.scrollHandler) {
                this.scrollHandler = new ConnectedOverlayScrollHandler(this.target, () => {
                    if (this.overlayVisible) {
                        this.hide();
                    }
                });
            }

            this.scrollHandler.bindScrollListener();
        }
    }

    unbindScrollListener() {
        if (this.scrollHandler) {
            this.scrollHandler.unbindScrollListener();
        }
    }

    onContainerDestroy() {
        if (!(this.cd as ViewRef).destroyed) {
            this.target = null;
        }

        this.unbindDocumentClickListener();
        this.unbindDocumentResizeListener();
        this.unbindScrollListener();
    }

    onDestroy() {
        if (this.scrollHandler) {
            this.scrollHandler.destroy();
            this.scrollHandler = null;
        }

        if (this.container && this.autoZIndex) {
            ZIndexUtils.clear(this.container);
        }

        if (!(this.cd as ViewRef).destroyed) {
            this.target = null;
        }

        this.destroyCallback = null;
        if (this.container) {
            this.restoreAppend();
            this.onContainerDestroy();
        }

        if (this.overlaySubscription) {
            this.overlaySubscription.unsubscribe();
        }
    }
}

@NgModule({
    imports: [Popover, SharedModule],
    exports: [Popover, SharedModule]
})
export class PopoverModule {}
