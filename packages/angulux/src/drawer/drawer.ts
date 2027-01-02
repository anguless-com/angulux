import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild, ElementRef,
    EventEmitter,
    inject,
    InjectionToken,
    input,
    Input,
    NgModule,
    numberAttribute,
    Output,
    TemplateRef,
    ViewChild,
    ViewEncapsulation
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { addClass, appendChild, removeClass, setAttribute, uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button, ButtonProps } from '@anguless/angulux/button';
import { blockBodyScroll, unblockBodyScroll, ɵfocusedOrPressed, ɵfocusFirst, ɵfocusText, ɵgetFocusableElements, ɵstyleOf } from '@anguless/angulux/dom';
import { FocusTrapModule, ɵholdPressesBehind } from '@anguless/angulux/focustrap';
import { TimesIcon } from '@anguless/angulux/icons';
import { MotionModule } from '@anguless/angulux/motion';
import { Nullable, VoidListener } from '@anguless/angulux/ts-helpers';
import { DrawerPassThrough } from '@anguless/angulux/types/drawer';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { DrawerStyle } from './style/drawerstyle';

/** `booleanAttribute`, except that an input that is not set stays `undefined`. */
function optionalBoolean(value: unknown): boolean | undefined {
    return value == null ? undefined : booleanAttribute(value);
}

const DRAWER_INSTANCE = new InjectionToken<Drawer>('DRAWER_INSTANCE');

/**
 * Sidebar is a panel component displayed as an overlay at the edges of the screen.
 * @group Components
 */
@Component({
    selector: 'agl-drawer',
    standalone: true,
    imports: [CommonModule, Button, TimesIcon, Bind, FocusTrapModule, MotionModule],
    providers: [DrawerStyle, { provide: DRAWER_INSTANCE, useExisting: Drawer }, { provide: PARENT_INSTANCE, useExisting: Drawer }],
    hostDirectives: [Bind],
    template: `
        @if (modalVisible) {
            <div
                #container
                [aglBind]="ptm('root')"
                [aglMotion]="visible"
                [aglMotionAppear]="true"
                [aglMotionEnterActiveClass]="$enterAnimation()"
                [aglMotionLeaveActiveClass]="$leaveAnimation()"
                [aglMotionOptions]="computedMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter($event)"
                (aglMotionOnAfterEnter)="onAfterEnter()"
                (aglMotionOnBeforeLeave)="onBeforeLeave()"
                (aglMotionOnAfterLeave)="onAfterLeave($event)"
                [class]="cn(cx('root'), styleClass)"
                [style]="style"
                [attr.role]="modal ? 'dialog' : 'complementary'"
                [attr.aria-modal]="modal || null"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="labelledBy"
                aglFocusTrap
                [aglFocusTrapDisabled]="!focusTrap"
                [attr.data-p]="dataP"
                [attr.data-p-open]="visible"
            >
                @if (headlessTemplate()) {
                    <ng-container *ngTemplateOutlet="headlessTemplate()"></ng-container>
                } @else {
                    <div [aglBind]="ptm('header')" [ngClass]="cx('header')" [attr.data-pc-section]="'header'">
                        <!-- A header template names the drawer when no header text does. -->
                        @if (headerTemplate()) {
                            <div [attr.id]="header ? null : titleId" style="display: contents"><ng-container *ngTemplateOutlet="headerTemplate()"></ng-container></div>
                        }
                        <div *ngIf="header" [attr.id]="titleId" [aglBind]="ptm('title')" [class]="cx('title')">{{ header }}</div>
                        <agl-button
                            *ngIf="showCloseIcon && closable"
                            [pt]="ptm('pcCloseButton')"
                            [ngClass]="cx('pcCloseButton')"
                            (onClick)="close($event)"
                            (keydown.enter)="close($event)"
                            [buttonProps]="closeButtonProps"
                            [ariaLabel]="ariaCloseLabel || closeButtonProps?.ariaLabel || closeLabel"
                            [attr.data-pc-group-section]="'iconcontainer'"
                            [unstyled]="unstyled()"
                        >
                            <ng-template #icon>
                                <svg data-p-icon="times" *ngIf="!closeIconTemplate()" [attr.data-pc-section]="'closeicon'" />
                                <ng-template *ngTemplateOutlet="closeIconTemplate()"></ng-template>
                            </ng-template>
                        </agl-button>
                    </div>

                    <div [aglBind]="ptm('content')" [ngClass]="cx('content')" [attr.data-pc-section]="'content'">
                        <ng-content></ng-content>
                        <ng-container *ngTemplateOutlet="contentTemplate()"></ng-container>
                    </div>

                    <ng-container *ngIf="footerTemplate()">
                        <div [aglBind]="ptm('footer')" [ngClass]="cx('footer')" [attr.data-pc-section]="'footer'">
                            <ng-container *ngTemplateOutlet="footerTemplate()"></ng-container>
                        </div>
                    </ng-container>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class Drawer extends BaseComponent<DrawerPassThrough> {
    componentName = 'Drawer';

    $pcDrawer: Drawer | undefined = inject(DRAWER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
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
     * Whether to block scrolling of the document when drawer is active.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) blockScroll: boolean = false;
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
     * Aria label of the close icon.
     * @group Props
     */
    @Input() ariaCloseLabel: string | undefined;
    /**
     * Name of the drawer for a screen reader, instead of its header. For a drawer without header text, a `#headless` one
     * among them, or one whose header is more than a name.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * One or more ids of elements whose text names the drawer. Wins over `ariaLabel` and over the header.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Whether focus moves into the drawer once it has entered: to the `initialFocus` target, else an element marked
     * `autofocus`, else the first control outside the header, else the first control, else the content itself. Focus the
     * application has already moved inside stays where it is. Unset, it follows `modal`: a drawer without a mask leaves
     * focus on the page.
     * @defaultValue undefined
     * @group Props
     */
    @Input({ transform: optionalBoolean }) focusOnShow: boolean | undefined;
    /**
     * Names the element that receives focus when the drawer opens: a CSS selector matched inside the drawer. It may name
     * a component or a group of fields: the first control in it gets focus. A selector that matches nothing, or an element
     * without a control that can take focus, falls back to the usual order. Applies when focus moves into the drawer, see
     * `focusOnShow`.
     * @group Props
     */
    @Input() initialFocus: string | undefined;
    /**
     * Whether Tab and Shift+Tab go round the controls of the drawer. Turn it off for a drawer without `modal` that is used
     * beside the page: Tab then goes on to the page.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusTrap: boolean = true;
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Whether an overlay mask is displayed behind the drawer.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) modal: boolean = true;
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    @Input() closeButtonProps: ButtonProps = { severity: 'secondary', text: true, rounded: true };
    /**
     * Whether to dismiss drawer on click of the mask.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dismissible: boolean = true;
    /**
     * Whether to display the close icon.
     * @group Props
     * @deprecated use 'closable' instead.
     */
    @Input({ transform: booleanAttribute }) showCloseIcon: boolean = true;
    /**
     * Specifies if pressing escape key should hide the drawer.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) closeOnEscape: boolean = true;
    /**
     * Transition options of the animation.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() transitionOptions: string = '150ms cubic-bezier(0, 0, 0.2, 1)';
    /**
     * The visible property is an input that determines the visibility of the component.
     * @defaultValue false
     * @group Props
     */
    @Input() get visible(): boolean {
        return this._visible ?? false;
    }
    set visible(value: boolean) {
        this._visible = value;

        if (this._visible && !this.modalVisible) {
            this.modalVisible = true;
        }
    }

    /**
     * Specifies the position of the drawer, valid values are "left", "right", "bottom" and "top".
     * @defaultValue 'left'
     * @group Props
     */
    position = input<'left' | 'right' | 'bottom' | 'top' | 'full'>('left');
    /**
     * Adds a close icon to the header to hide the dialog.
     * @defaultValue false
     * @group Props
     */
    fullScreen = input<boolean>(false);

    $enterAnimation = computed(() => (this.fullScreen() ? 'p-drawer-enter-full' : `p-drawer-enter-${this.position()}`));

    $leaveAnimation = computed(() => (this.fullScreen() ? 'p-drawer-leave-full' : `p-drawer-leave-${this.position()}`));

    /**
     * Title content of the dialog.
     * @group Props
     */
    @Input() header: string | undefined;
    /**
     * Style of the mask.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) maskStyle: { [klass: string]: any } | null | undefined;
    /**
     * Whether to display close button.
     * @group Props
     * @defaultValue true
     */
    @Input({ transform: booleanAttribute }) closable: boolean = true;
    /**
     * Callback to invoke when dialog is shown.
     * @group Emits
     */
    @Output() onShow: EventEmitter<any> = new EventEmitter<any>();
    /**
     * Callback to invoke when dialog is hidden.
     * @group Emits
     */
    @Output() onHide: EventEmitter<any> = new EventEmitter<any>();
    /**
     * Callback to invoke when dialog visibility is changed.
     * @param {boolean} value - Visible value.
     * @group Emits
     */
    @Output() visibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();

    @ViewChild('container') containerViewChild: ElementRef | undefined;

    @ViewChild('closeButton') closeButtonViewChild: ElementRef | undefined;

    initialized: boolean | undefined;

    _visible: boolean | undefined;

    _position: string = 'left';

    _fullScreen: boolean = false;

    modalVisible: boolean = false;

    container: Nullable<HTMLDivElement>;

    mask: Nullable<HTMLDivElement>;

    maskClickListener: VoidListener;

    documentEscapeListener: VoidListener;

    _componentStyle = inject(DrawerStyle);

    /** The id of the title element, which names the drawer. */
    protected readonly titleId: string = uuid('pn_id_');

    /**
     * The drawer is named by the element the app points at, else by its header text, else by its header template. A name
     * the app gives as text, through `ariaLabel` or `pt`, stays in charge of the header: `aria-labelledby` would otherwise
     * win over its `aria-label`.
     */
    protected get labelledBy(): string | null {
        if (this.ariaLabelledBy) {
            return this.ariaLabelledBy;
        }
        if (this.ariaLabel || (!this.header && !this.headerTemplate()) || this.headlessTemplate()) {
            return null;
        }
        const root = this.ptm('root') as Record<string, unknown> | undefined;
        return root?.['aria-label'] || root?.['aria-labelledby'] ? null : this.titleId;
    }

    /**
     * The close button's accessible name when the app gives none: the `aria.close` translation,
     * as in Dialog. Without it the button was announced as "button". The key is written out:
     * importing TranslationKeys for it would put the whole class in every drawer bundle.
     */
    protected get closeLabel(): string | undefined {
        return this.config.getTranslation('aria')?.close;
    }

    onAfterViewInit() {
        this.initialized = true;
        // Listening from now on: the press that opens the drawer comes before it does.
        isPlatformBrowser(this.platformId) && ɵfocusedOrPressed(this.document);
    }
    /**
     * Custom header template.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Custom footer template.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Custom content template.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });
    /**
     * Custom close icon template.
     * @group Templates
     */
    closeIconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });
    /**
     * Custom headless template to replace the entire drawer content.
     * @group Templates
     */
    headlessTemplate = contentChild<TemplateRef<void>>('headless', { descendants: false });

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    /**
     * No longer bound in the template: the document listener closes the drawer on Escape, and
     * closing takes the mask away. Bound to the panel, this took the mask away on every Escape
     * that reached it, with `closeOnEscape` off and when the key was meant for a dialog or a
     * panel open inside the drawer (#257). Kept, with the same guard as the listener, for code
     * that calls it.
     */
    onKeyDown(event: KeyboardEvent) {
        if (event.code === 'Escape' && this.closeOnEscape && this.isTopmost()) {
            this.hide(false);
        }
    }

    /**
     * Whether nothing that answers Escape itself is layered above this drawer, the same question
     * the dialog asks: a dialog or another drawer, and the panel of a menu, a popover, a password
     * or a colour picker opened from inside it. Asking only for a dialog or a drawer let one Escape
     * close the panel and the drawer under it. A toast and a tooltip also hold a higher z-index and
     * answer no key, so they do not count, and neither does a layer already leaving: it keeps its
     * z-index until its animation ends, and the second of two quick Escapes would be lost on it.
     * With `autoZIndex` off the drawer has no layer of its own to compare, so it answers yes.
     */
    private isTopmost(): boolean {
        return !this.autoZIndex || ![...this.document.querySelectorAll<HTMLElement>('[style*=z-index]:not(agl-toast,.p-tooltip,[data-phase=leave])')].some((layer) => ZIndexUtils.get(layer) > ZIndexUtils.get(this.container));
    }

    /**
     * Moves focus into the drawer once it has entered: the element the app named (`initialFocus`), else the one marked
     * `autofocus`, else the first control outside the header, else the first control, else its text. One that cannot take
     * focus is passed over: focus would stay on the opener, behind the mask.
     * Focus the app has already moved inside (from `onShow`) is left where it is.
     */
    private focusIn(): void {
        const container = this.container;
        // In a shadow root the document only sees the host of the root as the active element.
        const isInside = () => !!container?.contains((container.getRootNode() as Document | ShadowRoot).activeElement);
        if (!container || isInside()) {
            return;
        }
        let named: HTMLElement | null = null;
        try {
            named = this.initialFocus ? container.querySelector<HTMLElement>(this.initialFocus) : null;
        } catch {
            // Not a selector: the usual order.
        }
        // The library's own helper: the one in angulux-utils counted a control inside a hidden
        // wrapper, and the focus given to it stayed on the opener, outside the drawer.
        const controls = ɵgetFocusableElements(container, ':not(.p-hidden-focusable)');
        for (const target of [named, container.querySelector<HTMLElement>('[autofocus]'), controls.find((el) => !el.closest('.p-drawer-header')), controls[0]]) {
            ɵfocusFirst(target);
            if (isInside()) {
                return;
            }
        }
        ɵfocusText(container);
    }

    show() {
        this.container?.setAttribute(this.$attrSelector, '');

        if (this.autoZIndex) {
            ZIndexUtils.set('modal', this.container, this.baseZIndex || this.config.zIndex.modal);
        }

        if (this.modal) {
            this.enableModality();
        }

        this.onShow.emit({});
        this.visibleChange.emit(true);
    }

    hide(emit: boolean = true) {
        if (emit) {
            this.onHide.emit({});
        }

        if (this.modal) {
            this.disableModality();
        }
    }

    close(event: Event) {
        this.hide();
        this.visibleChange.emit(false);
        this.cd.markForCheck();
        event.preventDefault();
    }

    enableModality() {
        // Count open drawers in the tree this drawer lives in. document.querySelectorAll does not see
        // into a shadow root: it found none, read .style of index -1 and threw before the mask was
        // created (upstream 22.1.4, held under P3.a, fixed under P3.c on 2026-11-17).
        const root = ((this.container as HTMLElement | undefined)?.getRootNode?.() as Document | ShadowRoot | undefined) ?? this.document;
        const activeDrawers = root.querySelectorAll ? root.querySelectorAll('[data-p-open="true"]') : this.document.querySelectorAll('[data-p-open="true"]');
        const activeDrawersLength = activeDrawers.length;
        const zIndex = activeDrawersLength == 1 ? String(parseInt((this.container as HTMLDivElement).style.zIndex) - 1) : String(parseInt((activeDrawers[activeDrawersLength - 1] as HTMLElement).style.zIndex) - 1);

        // Opened again while the last mask fades out: that one goes, or the drawer would lose it a moment later.
        if (this.mask) {
            this.destroyModal();
        }

        if (!this.mask) {
            this.mask = this.renderer.createElement('div');

            if (this.mask) {
                const style = `z-index: ${zIndex};${this.getMaskStyle()}`;
                setAttribute(this.mask, 'style', style);
                setAttribute(this.mask, 'data-p', this.dataP);
                addClass(this.mask, this.cx('mask'));
            }

            if (this.dismissible) {
                this.maskClickListener = this.renderer.listen(this.mask, 'click', (event: any) => {
                    if (this.dismissible) {
                        this.close(event);
                    }
                });
            }

            this.renderer.appendChild(this.document.body, this.mask);
            if (this.blockScroll) {
                blockBodyScroll();
            }
        }
    }

    getMaskStyle() {
        return this.maskStyle
            ? Object.entries(this.maskStyle)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join('; ')
            : '';
    }

    disableModality() {
        const mask = this.mask;

        if (mask) {
            !this.$unstyled() && removeClass(mask, 'p-overlay-mask-enter-active');
            !this.$unstyled() && addClass(mask, 'p-overlay-mask-leave-active');
            // The animations themselves are asked, not `animationend`: a mask with nothing to play never sends one, and a
            // mask that stays takes every click of the page. Where a browser cannot say, there is nothing to wait for. One
            // that never ends is not waited for either.
            const playing = (mask.getAnimations?.() ?? []).filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
            // The browser tells of the end with the next frame it paints, and a busy one may paint none for most of a
            // second, with the drawer long gone: the length of the fade counts too.
            const ends = playing.map((animation) => Promise.race([animation.finished, new Promise((end) => setTimeout(end, Number(animation.effect?.getComputedTiming().endTime) + 50))]));

            Promise.allSettled(ends).then(() => this.mask === mask && this.destroyModal());
        }
    }

    destroyModal() {
        this.unbindMaskClickListener();

        if (this.mask) {
            this.renderer.removeChild(this.document.body, this.mask);
        }

        if (this.blockScroll) {
            unblockBodyScroll();
        }

        this.mask = null;
    }

    /**
     * The element that had focus when the drawer opened. Focus goes back to it when the drawer closes
     * (WCAG 2.4.3); without this it fell to the page body, and the next Tab started from the top of
     * the page.
     */
    private opener: HTMLElement | null = null;

    private rememberOpener(container: HTMLElement) {
        const active = ɵfocusedOrPressed(this.document);

        this.opener = active && active !== this.document.body && !container.contains(active) ? active : null;
    }

    /**
     * Only when focus is lost: still in the closing drawer, or already on the body. Focus the user has
     * put somewhere else while the drawer was open stays there.
     */
    private restoreOpenerFocus() {
        const opener = this.opener;
        const active = this.document.activeElement;

        this.opener = null;
        if (opener?.isConnected && (!active || active === this.document.body || this.container?.contains(active))) {
            opener.focus();
        }
    }

    /** Ends the hold on Enter and Space behind a modal drawer while it enters. */
    private releasePresses: (() => void) | undefined;

    onBeforeEnter(event: MotionEvent) {
        this.rememberOpener(event.element as HTMLElement);
        this.container = event.element as HTMLDivElement;
        this.appendContainer();
        this.show();
        this.releasePresses?.();
        if (this.modal) this.releasePresses = ɵholdPressesBehind(this.container);

        if (this.closeOnEscape) {
            this.bindDocumentEscapeListener();
        }
    }

    onAfterEnter() {
        this.releasePresses?.();
        if (this.focusOnShow ?? this.modal) {
            this.focusIn();
        }
    }

    /** The mask goes with the drawer. Closed from code, it stayed until the drawer was gone, and faded only then. */
    protected onBeforeLeave() {
        if (this.modal) {
            this.disableModality();
        }
    }

    onAfterLeave() {
        // While the container is still here, so focus still inside it counts as lost.
        this.restoreOpenerFocus();
        this.hide(false);
        ZIndexUtils.clear(this.container);
        this.unbindGlobalListeners();
        this.modalVisible = false;
        this.container = null;
    }

    appendContainer() {
        if (this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') {
                appendChild(this.document.body, this.container!);
            } else {
                appendChild(this.$appendTo(), this.container!);
            }
        }
    }

    bindDocumentEscapeListener() {
        const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : this.document;

        this.documentEscapeListener = this.renderer.listen(documentTarget, 'keydown', (event) => {
            if (event.which == 27) {
                // Both sides of this test used to read the drawer's own z-index, so it was always
                // true and Escape closed the drawer under whatever was open above it (#257).
                if (this.isTopmost()) {
                    this.close(event);
                }
            }
        });
    }

    unbindDocumentEscapeListener() {
        if (this.documentEscapeListener) {
            this.documentEscapeListener();
            this.documentEscapeListener = null;
        }
    }

    unbindMaskClickListener() {
        if (this.maskClickListener) {
            this.maskClickListener();
            this.maskClickListener = null;
        }
    }

    unbindGlobalListeners() {
        this.releasePresses?.();
        this.unbindMaskClickListener();
        this.unbindDocumentEscapeListener();
    }

    onDestroy() {
        this.initialized = false;

        // A mask is still here while the drawer closes: left behind, it covered the next page,
        // transparent by then, and took every click (and kept the page from scrolling, with
        // blockScroll).
        if (this.mask || (this.visible && this.modal)) {
            this.destroyModal();
        }

        if (this.$appendTo() && this.container) {
            this.renderer.appendChild(this.el.nativeElement, this.container);
        }

        if (this.container && this.autoZIndex) {
            ZIndexUtils.clear(this.container);
        }

        this.container = null;
        this.unbindGlobalListeners();
    }

    get dataP() {
        return this.cn({
            'full-screen': this.position() === 'full',
            [this.position()]: this.position(),
            open: this.visible,
            modal: this.modal
        });
    }
}

@NgModule({
    imports: [Drawer, SharedModule],
    exports: [Drawer, SharedModule]
})
export class DrawerModule {}
