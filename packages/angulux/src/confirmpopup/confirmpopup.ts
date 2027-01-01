import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, effect, ElementRef, inject, input, Input, NgModule, numberAttribute, signal, TemplateRef, untracked, viewChild, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { $dt } from '@anguless/angulux-styled';
import { absolutePosition, appendChild, isIOS, isTouchDevice, uuid } from '@anguless/angulux-utils';
import { Confirmation, ConfirmationService, ConfirmEventType, OverlayService, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button } from '@anguless/angulux/button';
import { ConnectedOverlayScrollHandler, ɵstyleOf } from '@anguless/angulux/dom';
import { FocusTrap } from '@anguless/angulux/focustrap';
import { MotionModule } from '@anguless/angulux/motion';
import type { ConfirmPopupContentTemplateContext, ConfirmPopupHeadlessTemplateContext, ConfirmPopupPassThrough } from '@anguless/angulux/types/confirmpopup';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { ConfirmPopupStyle } from './style/confirmpopupstyle';

/**
 * ConfirmPopup asks a question beside the element it is about. `ConfirmationService.confirm` opens
 * it, with that element as the `target`.
 * @group Components
 */
@Component({
    selector: 'agl-confirmpopup',
    imports: [NgTemplateOutlet, Bind, Button, FocusTrap, MotionModule],
    template: `
        @if (render()) {
            <div
                [aglMotion]="computedVisible()"
                [aglMotionAppear]="true"
                aglMotionName="p-anchored-overlay"
                [aglMotionOptions]="computedMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter($event)"
                (aglMotionOnAfterLeave)="onAfterLeave()"
                aglFocusTrap
                [aglBind]="ptm('root')"
                [class]="cn(cx('root'), styleClass)"
                [style]="style"
                [attr.data-p-confirmpopup-flipped]="flipped() || null"
                role="alertdialog"
                [attr.aria-labelledby]="headlessTemplate() ? null : contentId"
            >
                @if (headlessTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: { $implicit: confirmation(), onAccept: accept, onReject: reject }" />
                } @else {
                    <div [id]="contentId" [aglBind]="ptm('content')" [class]="cx('content')">
                        @if (contentTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: confirmation() }" />
                        } @else {
                            @if (confirmation()?.icon) {
                                <i [aglBind]="ptm('icon')" [class]="cx('icon')" aria-hidden="true"></i>
                            }
                            <span [aglBind]="ptm('message')" [class]="cx('message')">{{ confirmation()?.message }}</span>
                        }
                    </div>
                    <div [aglBind]="ptm('footer')" [class]="cx('footer')">
                        @if (confirmation()?.rejectVisible !== false) {
                            <agl-button
                                #rejectButton
                                [label]="rejectButtonLabel"
                                (onClick)="onReject()"
                                [pt]="ptm('pcRejectButton')"
                                [class]="cx('pcRejectButton')"
                                [styleClass]="confirmation()?.rejectButtonStyleClass"
                                [size]="confirmation()?.rejectButtonProps?.size || 'small'"
                                [text]="confirmation()?.rejectButtonProps?.text || false"
                                [ariaLabel]="confirmation()?.rejectButtonProps?.ariaLabel"
                                [buttonProps]="confirmation()?.rejectButtonProps"
                                [unstyled]="unstyled()"
                            >
                                <ng-template #icon>
                                    @if (confirmation()?.rejectIcon; as icon) {
                                        <i [class]="icon" aria-hidden="true"></i>
                                    } @else {
                                        <ng-container *ngTemplateOutlet="rejectIconTemplate() ?? null" />
                                    }
                                </ng-template>
                            </agl-button>
                        }
                        @if (confirmation()?.acceptVisible !== false) {
                            <agl-button
                                #acceptButton
                                [label]="acceptButtonLabel"
                                (onClick)="onAccept()"
                                [pt]="ptm('pcAcceptButton')"
                                [class]="cx('pcAcceptButton')"
                                [styleClass]="confirmation()?.acceptButtonStyleClass"
                                [size]="confirmation()?.acceptButtonProps?.size || 'small'"
                                [ariaLabel]="confirmation()?.acceptButtonProps?.ariaLabel"
                                [buttonProps]="confirmation()?.acceptButtonProps"
                                [unstyled]="unstyled()"
                            >
                                <ng-template #icon>
                                    @if (confirmation()?.acceptIcon; as icon) {
                                        <i [class]="icon" aria-hidden="true"></i>
                                    } @else {
                                        <ng-container *ngTemplateOutlet="acceptIconTemplate() ?? null" />
                                    }
                                </ng-template>
                            </agl-button>
                        }
                    </div>
                }
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ConfirmPopupStyle, { provide: PARENT_INSTANCE, useExisting: ConfirmPopup }],
    host: {
        '(document:keydown.escape)': 'onEscapeKeydown()'
    },
    hostDirectives: [Bind]
})
export class ConfirmPopup extends BaseComponent<ConfirmPopupPassThrough> {
    componentName = 'ConfirmPopup';

    _componentStyle = inject(ConfirmPopupStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    private readonly overlayService = inject(OverlayService);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Only confirmations with this key are asked here, where a page has more than one popup.
     * @group Props
     */
    @Input() key: string | undefined;
    /**
     * Button that has the focus when the popup opens. A confirmation can name its own.
     * @defaultValue accept
     * @group Props
     */
    @Input() defaultFocus: string = 'accept';
    /**
     * Whether the popup finds its own place in the order of the layers.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Number that the place in the order of the layers begins from.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Inline style of the popup.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the popup.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Shows or hides the popup in place of the service.
     * @group Props
     */
    visible = input<boolean>();
    /**
     * Options of the animation.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Element that the popup is appended to.
     * @defaultValue body
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<unknown> | string | null | undefined>('body');
    /**
     * Content in place of the icon and the message.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<ConfirmPopupContentTemplateContext>>('content', { descendants: false });
    /**
     * Icon of the button that accepts.
     * @group Templates
     */
    acceptIconTemplate = contentChild<TemplateRef<void>>('accepticon', { descendants: false });
    /**
     * Icon of the button that rejects.
     * @group Templates
     */
    rejectIconTemplate = contentChild<TemplateRef<void>>('rejecticon', { descendants: false });
    /**
     * Content in place of everything in the popup.
     * @group Templates
     */
    headlessTemplate = contentChild<TemplateRef<ConfirmPopupHeadlessTemplateContext>>('headless', { descendants: false });

    protected readonly contentId = uuid('pn_id_') + '_content';

    readonly confirmation = signal<Confirmation | null>(null);

    /** Above its target, for want of room under it. */
    readonly flipped = signal(false);

    protected readonly render = signal(false);

    private readonly asked = signal(false);

    protected readonly computedVisible = computed(() => this.visible() ?? this.asked());

    protected readonly computedMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('motion'), ...this.motionOptions() }));

    private readonly acceptButton = viewChild('acceptButton', { read: ElementRef });

    private readonly rejectButton = viewChild('rejectButton', { read: ElementRef });

    private container: HTMLElement | null = null;

    private opener: HTMLElement | null = null;

    private scrollHandler: ConnectedOverlayScrollHandler | null = null;

    private listeners: (() => void)[] = [];

    constructor() {
        super();
        inject(ConfirmationService)
            .requireConfirmation$.pipe(takeUntilDestroyed())
            .subscribe((confirmation) => {
                if (!confirmation) {
                    this.hide();
                } else if (confirmation.key === this.key) {
                    this.confirmation.set(confirmation);
                    this.asked.set(true);
                    // Asked anew while it is open: the question may be about another element.
                    if (this.container) requestAnimationFrame(() => this.container && this.settle());
                }
            });
        effect(() => {
            if (this.computedVisible()) untracked(() => this.render.set(true));
        });
    }

    protected get acceptButtonLabel(): string {
        return this.confirmation()?.acceptLabel || this.config.getTranslation(TranslationKeys.ACCEPT);
    }

    protected get rejectButtonLabel(): string {
        return this.confirmation()?.rejectLabel || this.config.getTranslation(TranslationKeys.REJECT);
    }

    /** What the popup stands at: a click on the words or the icon of a button is about the button. */
    private get target(): HTMLElement | null {
        const target = this.confirmation()?.target as HTMLElement | undefined;

        return target?.closest?.<HTMLElement>('button, a[href], [role=button]') ?? target ?? null;
    }

    protected onBeforeEnter(event: MotionEvent): void {
        const active = this.document.activeElement as HTMLElement | null;

        this.container = event.element as HTMLElement;
        this.container.setAttribute(this.$attrSelector, '');
        this.opener = active && active !== this.document.body && !this.container.contains(active) ? active : this.target;

        const parent = this.appendTo() || this.config.overlayAppendTo();

        if (parent && parent !== 'self') appendChild(parent === 'body' ? this.document.body : parent, this.container);
        if (this.autoZIndex) ZIndexUtils.set('overlay', this.container, this.baseZIndex + this.config.zIndex.overlay);
        this.settle();
        this.listen();
    }

    /** Puts the popup at its target, and the focus on the button that waits for it. */
    private settle(): void {
        this.align();

        const focus = this.confirmation()?.defaultFocus ?? this.defaultFocus;
        const button = focus === 'accept' ? this.acceptButton() : focus === 'reject' ? this.rejectButton() : undefined;

        button?.nativeElement.querySelector('button')?.focus({ preventScroll: true });
    }

    private align(): void {
        const { container, target } = this;

        if (!container || !target) return;

        const { style } = container;
        const gutter = $dt('confirmpopup.gutter').name;
        const arrow = $dt('confirmpopup.arrow.left').name;

        style.removeProperty(gutter);
        absolutePosition(container, target, false);
        // Moved over its target for want of room: its arrow would point at nothing.
        if (style.marginTop === '0px') style.setProperty(gutter, '0px');
        style.setProperty(arrow, '0px');

        // The arrow stands at its inset from the left edge, and follows the target when the popup had to give way.
        const inset = parseFloat(getComputedStyle(container, '::before').left) || 0;
        const box = container.getBoundingClientRect();
        const { left, top, width } = target.getBoundingClientRect();

        style.setProperty(arrow, `${left - box.left - container.clientLeft + Math.min(width / 2, inset) - inset}px`);
        this.flipped.set(box.top < top);
    }

    private listen(): void {
        this.unlisten();
        this.scrollHandler = new ConnectedOverlayScrollHandler(this.target, () => this.hide());
        this.scrollHandler.bindScrollListener();
        this.listeners = [
            // A layer around this one takes the click for one on itself.
            this.renderer.listen(this.container, 'click', (originalEvent: Event) => this.overlayService.add({ originalEvent, target: this.el.nativeElement })),
            this.renderer.listen(this.document, isIOS() ? 'touchstart' : 'click', ({ target }: Event) => {
                if (this.confirmation()?.dismissableMask !== false && !this.container?.contains(target as Node) && !this.target?.contains(target as Node)) this.hide();
            }),
            this.renderer.listen(this.document.defaultView, 'resize', () => {
                if (!isTouchDevice()) this.hide();
            })
        ];
    }

    private unlisten(): void {
        this.listeners.forEach((stop) => stop());
        this.listeners = [];
        this.scrollHandler?.destroy();
        this.scrollHandler = null;
    }

    protected onAfterLeave(): void {
        if (!this.computedVisible()) this.release();
    }

    private release(): void {
        this.unlisten();
        if (this.container) ZIndexUtils.clear(this.container);
        this.container?.remove();
        this.container = this.opener = null;
        this.flipped.set(false);
        this.confirmation.set(null);
        this.render.set(false);
    }

    /**
     * Closes the popup without an answer.
     * @group Method
     */
    hide(): void {
        if (this.container?.contains(this.document.activeElement)) this.opener?.focus({ preventScroll: true });
        this.unlisten();
        this.asked.set(false);
    }

    /**
     * Accepts the question, as its button does.
     * @group Method
     */
    onAccept(): void {
        const confirmation = this.confirmation();

        // Closed before it is answered: the answer may ask the next question, or move the focus.
        this.hide();
        confirmation?.accept?.();
        confirmation?.acceptEvent?.emit();
    }

    /**
     * Rejects the question, as its button does.
     * @group Method
     */
    onReject(type = ConfirmEventType.REJECT): void {
        const confirmation = this.confirmation();

        this.hide();
        confirmation?.reject?.(type);
        confirmation?.rejectEvent?.emit(type);
    }

    protected readonly accept = () => this.onAccept();

    protected readonly reject = () => this.onReject();

    protected onEscapeKeydown(): void {
        if (this.container && this.computedVisible() && this.confirmation()?.closeOnEscape !== false) this.onReject(ConfirmEventType.CANCEL);
    }

    onDestroy(): void {
        this.release();
    }
}

@NgModule({
    imports: [ConfirmPopup, SharedModule],
    exports: [ConfirmPopup, SharedModule]
})
export class ConfirmPopupModule {}
