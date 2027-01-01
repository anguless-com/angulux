import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    AfterContentInit,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    ElementRef,
    EventEmitter,
    inject,
    InjectionToken,
    input,
    Input,
    NgModule,
    NgZone,
    numberAttribute,
    OnDestroy,
    OnInit,
    Output,
    signal,
    TemplateRef,
    ViewChild,
    ViewEncapsulation,
    ViewRef
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { addStyle, appendChild, getOuterHeight, getOuterWidth, getViewport, hasClass, removeClass, setAttribute, uuid } from '@anguless/angulux-utils';
import { OverlayService, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button, ButtonProps } from '@anguless/angulux/button';
import { blockBodyScroll, unblockBodyScroll, ɵfocusedOrPressed, ɵfocusFirst, ɵfocusText, ɵgetFocusableElements, ɵstyleOf } from '@anguless/angulux/dom';
import { FocusTrap, ɵholdPressesBehind } from '@anguless/angulux/focustrap';
import { TimesIcon, WindowMaximizeIcon, WindowMinimizeIcon } from '@anguless/angulux/icons';
import { MotionModule } from '@anguless/angulux/motion';
import { Nullable, VoidListener } from '@anguless/angulux/ts-helpers';
import { DialogPassThrough } from '@anguless/angulux/types/dialog';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { DialogStyle } from './style/dialogstyle';

const DIALOG_INSTANCE = new InjectionToken<Dialog>('DIALOG_INSTANCE');

/**
 * Dialog is a container to display content in an overlay window.
 * @group Components
 */
@Component({
    selector: 'agl-dialog',
    standalone: true,
    imports: [CommonModule, Button, FocusTrap, TimesIcon, WindowMaximizeIcon, WindowMinimizeIcon, Bind, MotionModule],
    template: `
        @if (renderMask()) {
            <div
                [class]="cn(cx('mask'), maskStyleClass)"
                [style]="sx('mask')"
                [ngStyle]="maskStyle"
                [aglBind]="ptm('mask')"
                [aglMotion]="maskVisible"
                [aglMotionAppear]="true"
                [aglMotionEnterActiveClass]="modal ? 'p-overlay-mask-enter-active' : ''"
                [aglMotionLeaveActiveClass]="modal ? 'p-overlay-mask-leave-active' : ''"
                [aglMotionOptions]="computedMaskMotionOptions()"
                (aglMotionOnAfterLeave)="onMaskAfterLeave()"
                [attr.data-p-scrollblocker-active]="modal || blockScroll"
                [attr.data-p]="dataP"
            >
                @if (renderDialog()) {
                    <!-- Modal to assistive technology while the page is masked or focus is kept inside: with
                         neither, Tab reaches the page, and aria-modal kept a screen reader from following. -->
                    <div
                        #container
                        [class]="cn(cx('root'), styleClass)"
                        [style]="sx('root')"
                        [ngStyle]="style"
                        [aglBind]="ptm('root')"
                        aglFocusTrap
                        [aglFocusTrapDisabled]="focusTrap === false"
                        [aglMotion]="visible"
                        [aglMotionAppear]="true"
                        [aglMotionName]="'p-dialog'"
                        [aglMotionOptions]="computedMotionOptions()"
                        (aglMotionOnBeforeEnter)="onBeforeEnter($event)"
                        (aglMotionOnAfterEnter)="onAfterEnter($event)"
                        (aglMotionOnBeforeLeave)="onBeforeLeave($event)"
                        (aglMotionOnAfterLeave)="onAfterLeave($event)"
                        [attr.role]="role"
                        [attr.aria-labelledby]="ariaLabelledBy && (_headerTemplate() || headerTemplate) ? ariaLabelledBy + 't' : ariaLabelledBy"
                        [attr.aria-modal]="modal || focusTrap !== false || null"
                        [attr.data-p]="dataP"
                    >
                        <ng-container *ngIf="_headlessTemplate() || headlessTemplate; else notHeadless">
                            <ng-container *ngTemplateOutlet="_headlessTemplate() || headlessTemplate"></ng-container>
                        </ng-container>

                        <ng-template #notHeadless>
                            <div *ngIf="resizable" [class]="cx('resizeHandle')" [aglBind]="ptm('resizeHandle')" [style.z-index]="90" (mousedown)="initResize($event)"></div>
                            <div #titlebar [class]="cx('header')" [aglBind]="ptm('header')" (mousedown)="initDrag($event)" *ngIf="showHeader">
                                <span [id]="ariaLabelledBy" [class]="cx('title')" [aglBind]="ptm('title')" *ngIf="!_headerTemplate() && !headerTemplate">{{ header }}</span>
                                <!-- A header template names the dialog. The dialog pointed at an id only the template could
                                     place, from its context, and a template that did not place it left the dialog unnamed. -->
                                @if (_headerTemplate() || headerTemplate) {
                                    <div [id]="ariaLabelledBy + 't'" style="display: contents"><ng-container *ngTemplateOutlet="_headerTemplate() || headerTemplate; context: { ariaLabelledBy: ariaLabelledBy }"></ng-container></div>
                                }
                                <div [class]="cx('headerActions')" [aglBind]="ptm('headerActions')">
                                    <!-- No keydown.enter here: Enter clicks the button, and a second call to maximize() undid the first. -->
                                    <agl-button
                                        [pt]="ptm('pcMaximizeButton')"
                                        *ngIf="maximizable"
                                        [styleClass]="cx('pcMaximizeButton')"
                                        [ariaLabel]="maximized ? minimizeLabel : maximizeLabel"
                                        (onClick)="maximize()"
                                        [tabindex]="maximizable ? '0' : '-1'"
                                        [buttonProps]="maximizeButtonProps"
                                        [unstyled]="unstyled()"
                                        [attr.data-pc-group-section]="'headericon'"
                                    >
                                        <ng-template #icon>
                                            <span *ngIf="maximizeIcon && !_maximizeiconTemplate() && !_minimizeiconTemplate()" [ngClass]="maximized ? minimizeIcon : maximizeIcon"></span>
                                            <ng-container *ngIf="!maximizeIcon && !maximizeButtonProps?.icon">
                                                <svg data-p-icon="window-maximize" *ngIf="!maximized && !_maximizeiconTemplate() && !maximizeIconTemplate" />
                                                <svg data-p-icon="window-minimize" *ngIf="maximized && !_minimizeiconTemplate() && !minimizeIconTemplate" />
                                            </ng-container>
                                            <ng-container *ngIf="!maximized">
                                                <ng-template *ngTemplateOutlet="_maximizeiconTemplate() || maximizeIconTemplate"></ng-template>
                                            </ng-container>
                                            <ng-container *ngIf="maximized">
                                                <ng-template *ngTemplateOutlet="_minimizeiconTemplate() || minimizeIconTemplate"></ng-template>
                                            </ng-container>
                                        </ng-template>
                                    </agl-button>
                                    <agl-button
                                        [pt]="ptm('pcCloseButton')"
                                        *ngIf="closable"
                                        [styleClass]="cx('pcCloseButton')"
                                        [ariaLabel]="closeAriaLabel || closeButtonProps?.ariaLabel || closeLabel"
                                        (onClick)="close($event)"
                                        (keydown.enter)="close($event)"
                                        [tabindex]="closeTabindex"
                                        [buttonProps]="closeButtonProps"
                                        [unstyled]="unstyled()"
                                        [attr.data-pc-group-section]="'headericon'"
                                    >
                                        <ng-template #icon>
                                            <ng-container *ngIf="!_closeiconTemplate() && !closeIconTemplate && !closeButtonProps?.icon">
                                                <span *ngIf="closeIcon" [class]="closeIcon"></span>
                                                <svg data-p-icon="times" *ngIf="!closeIcon" />
                                            </ng-container>
                                            <span *ngIf="_closeiconTemplate() || closeIconTemplate">
                                                <ng-template *ngTemplateOutlet="_closeiconTemplate() || closeIconTemplate"></ng-template>
                                            </span>
                                        </ng-template>
                                    </agl-button>
                                </div>
                            </div>
                            <div #content [class]="cn(cx('content'), contentStyleClass)" [ngStyle]="contentStyle" [aglBind]="ptm('content')">
                                <ng-content></ng-content>
                                <ng-container *ngTemplateOutlet="_contentTemplate() || contentTemplate"></ng-container>
                            </div>
                            <div #footer [class]="cx('footer')" [aglBind]="ptm('footer')" *ngIf="_footerTemplate() || footerTemplate">
                                <ng-container *ngTemplateOutlet="_footerTemplate() || footerTemplate"></ng-container>
                            </div>
                        </ng-template>
                    </div>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [DialogStyle, { provide: DIALOG_INSTANCE, useExisting: Dialog }, { provide: PARENT_INSTANCE, useExisting: Dialog }],
    hostDirectives: [Bind]
})
export class Dialog extends BaseComponent<DialogPassThrough> implements OnInit, AfterContentInit, OnDestroy {
    componentName = 'Dialog';

    @Input() hostName: string = '';

    $pcDialog: Dialog | undefined = inject(DIALOG_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Title text of the dialog.
     * @group Props
     */
    @Input() header: string | undefined;
    /**
     * Enables dragging to change the position using header.
     *
     * Accessibility, a known limit: the dialog moves with the pointer only, and no key moves it.
     * Everything inside it works from the keyboard, and nothing depends on where it sits, so a
     * keyboard user loses a convenience, not a function.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) draggable: boolean = true;
    /**
     * Enables resizing of the content.
     *
     * Accessibility, a known limit: the dialog resizes with the pointer only, and no key resizes it.
     * Give it a size that fits its content; `maximizable` adds a button, which the keyboard reaches,
     * that makes it fill the viewport.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) resizable: boolean = true;
    /**
     * Style of the content section.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) contentStyle: any;
    /**
     * Style class of the content.
     * @group Props
     */
    @Input() contentStyleClass: string | undefined;
    /**
     * Defines if background should be blocked when dialog is displayed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) modal: boolean = false;
    /**
     * Specifies if pressing escape key should hide the dialog.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) closeOnEscape: boolean = true;
    /**
     * Specifies if clicking the modal background should hide the dialog.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dismissableMask: boolean = false;
    /**
     * When enabled dialog is displayed in RTL direction.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) rtl: boolean = false;
    /**
     * Adds a close icon to the header to hide the dialog.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) closable: boolean = true;
    /**
     * Object literal to define widths per screen size.
     * @group Props
     */
    @Input() breakpoints: any;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Style class of the mask.
     * @group Props
     */
    @Input() maskStyleClass: string | undefined;
    /**
     * Style of the mask.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) maskStyle: { [klass: string]: any } | null | undefined;
    /**
     * Whether to show the header or not.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showHeader: boolean = true;
    /**
     * Whether background scroll should be blocked when dialog is visible.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) blockScroll: boolean = false;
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
     * Minimum value for the left coordinate of dialog in dragging.
     * @group Props
     */
    @Input({ transform: numberAttribute }) minX: number = 0;
    /**
     * Minimum value for the top coordinate of dialog in dragging.
     * @group Props
     */
    @Input({ transform: numberAttribute }) minY: number = 0;
    /**
     * When enabled, focus moves into the dialog on show: to the `initialFocus` target, else an element
     * marked `autofocus` in the content, else the first focusable element.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusOnShow: boolean = true;
    /**
     * Names the element that receives focus when the dialog opens: a CSS selector matched inside the
     * dialog. Use it when the first field is not the one to type into, or when a lint rule forbids the
     * `autofocus` attribute. It may name a component or a group of fields: the first control in it gets
     * focus. Applies with `focusOnShow`.
     * @group Props
     */
    @Input() initialFocus: string | undefined;
    /**
     * Whether the dialog can be displayed full screen.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) maximizable: boolean = false;
    /**
     * Keeps dialog in the viewport.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) keepInViewport: boolean = true;
    /**
     * When enabled, can only focus on elements inside the dialog.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusTrap: boolean = true;
    /**
     * Transition options of the animation.
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     * @group Props
     */
    @Input() transitionOptions: string = '150ms cubic-bezier(0, 0, 0.2, 1)';
    /**
     * The motion options for the mask.
     * @group Props
     */
    maskMotionOptions = input<MotionOptions | undefined>(undefined);

    computedMaskMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('maskMotion'),
            ...this.maskMotionOptions()
        };
    });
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
     * Name of the close icon.
     * @group Props
     */
    @Input() closeIcon: string | undefined;
    /**
     * Defines a string that labels the close button for accessibility.
     * @group Props
     */
    @Input() closeAriaLabel: string | undefined;
    /**
     * Index of the close button in tabbing order.
     * @group Props
     */
    @Input() closeTabindex: string = '0';
    /**
     * Name of the minimize icon.
     * @group Props
     */
    @Input() minimizeIcon: string | undefined;
    /**
     * Name of the maximize icon.
     * @group Props
     */
    @Input() maximizeIcon: string | undefined;
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    @Input() closeButtonProps: ButtonProps = {
        severity: 'secondary',
        variant: 'text',
        rounded: true
    };
    /**
     * Used to pass all properties of the ButtonProps to the Button component.
     * @group Props
     */
    @Input() maximizeButtonProps: ButtonProps = {
        severity: 'secondary',
        variant: 'text',
        rounded: true
    };
    /**
     * Specifies the visibility of the dialog.
     * @group Props
     */
    @Input() get visible(): boolean {
        return this._visible;
    }
    set visible(value: boolean) {
        this._visible = value;

        if (this._visible && !this.maskVisible) {
            this.maskVisible = true;
            this.renderMask.set(true);
            this.renderDialog.set(true);
        }
    }
    /**
     * Inline style of the component.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) get style(): any {
        return this._style;
    }
    set style(value: any) {
        if (value) {
            this._style = { ...value };
            this.originalStyle = value;
        }
    }
    /**
     * Position of the dialog.
     * @group Props
     */
    @Input() position: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright';
    /**
     * Role attribute of html element.
     * @group Emits
     */
    @Input() role: string = 'dialog';
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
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
     * This EventEmitter is used to notify changes in the visibility state of a component.
     * @param {boolean} value - New value.
     * @group Emits
     */
    @Output() visibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Callback to invoke when dialog resizing is initiated.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    @Output() onResizeInit: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();
    /**
     * Callback to invoke when dialog resizing is completed.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    @Output() onResizeEnd: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();
    /**
     * Callback to invoke when dialog dragging is completed.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDragEnd: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();
    /**
     * Callback to invoke when dialog maximized or unmaximized.
     * @group Emits
     */
    @Output() onMaximize: EventEmitter<any> = new EventEmitter<any>();

    @ViewChild('titlebar') headerViewChild: Nullable<ElementRef>;

    @ViewChild('content') contentViewChild: Nullable<ElementRef>;

    @ViewChild('footer') footerViewChild: Nullable<ElementRef>;
    /**
     * Header template.
     * @group Templates
     */
    @Input('content') headerTemplate: TemplateRef<void> | undefined;
    /**
     * Content template.
     * @group Templates
     */
    @Input() contentTemplate: TemplateRef<void> | undefined;
    /**
     * Footer template.
     * @group Templates
     */
    @Input() footerTemplate: TemplateRef<void> | undefined;
    /**
     * Close icon template.
     * @group Templates
     */
    @Input() closeIconTemplate: TemplateRef<void> | undefined;
    /**
     * Maximize icon template.
     * @group Templates
     */
    @Input() maximizeIconTemplate: TemplateRef<void> | undefined;
    /**
     * Minimize icon template.
     * @group Templates
     */
    @Input() minimizeIconTemplate: TemplateRef<void> | undefined;
    /**
     * Headless template.
     * @group Templates
     */
    @Input() headlessTemplate: TemplateRef<void> | undefined;

    /**
     * Custom header template.
     * @group Templates
     */
    _headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });

    /**
     * Custom content template.
     * @group Templates
     */
    _contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });

    /**
     * Custom footer template.
     * @group Templates
     */
    _footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });

    /**
     * Custom close icon template.
     * @group Templates
     */
    _closeiconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });

    /**
     * Custom maximize icon template.
     * @group Templates
     */
    _maximizeiconTemplate = contentChild<TemplateRef<void>>('maximizeicon', { descendants: false });

    /**
     * Custom minimize icon template.
     * @group Templates
     */
    _minimizeiconTemplate = contentChild<TemplateRef<void>>('minimizeicon', { descendants: false });

    /**
     * Custom headless template.
     * @group Templates
     */
    _headlessTemplate = contentChild<TemplateRef<void>>('headless', { descendants: false });

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    renderMask = signal<boolean>(false);

    renderDialog = signal<boolean>(false);

    _visible: boolean = false;

    maskVisible: boolean | undefined;

    container = signal<Nullable<HTMLElement>>(null);

    wrapper: Nullable<HTMLElement>;

    dragging: boolean | undefined;

    ariaLabelledBy: string | null = this.getAriaLabelledBy();

    documentDragListener: VoidListener;

    documentDragEndListener: VoidListener;

    resizing: boolean | undefined;

    documentResizeListener: VoidListener;

    documentResizeEndListener: VoidListener;

    documentEscapeListener: VoidListener;

    maskClickListener: VoidListener;

    lastPageX: number | undefined;

    lastPageY: number | undefined;

    preventVisibleChangePropagation: boolean | undefined;

    maximized: boolean | undefined;

    preMaximizeContentHeight: number | undefined;

    preMaximizeContainerWidth: number | undefined;

    preMaximizeContainerHeight: number | undefined;

    preMaximizePageX: number | undefined;

    preMaximizePageY: number | undefined;

    id: string = uuid('pn_id_');

    _style: any = {};

    originalStyle: any;

    transformOptions: any = 'scale(0.7)';

    styleElement: any;

    private window: Window;

    _componentStyle = inject(DialogStyle);







    private zIndexForLayering?: number;

    /**
     * The close button's accessible name when the app gives none: the `aria.close` translation.
     * Without it the button was announced as "button" (axe `button-name`, critical), in every dialog
     * and in every ConfirmDialog, which forwarded no label of its own.
     */
    get closeLabel(): string | undefined {
        return this.config.getTranslation(TranslationKeys.ARIA)?.['close'];
    }

    get maximizeLabel(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)['maximizeLabel'];
    }

    get minimizeLabel(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)['minimizeLabel'];
    }
    zone: NgZone = inject(NgZone);

    private overlayService: OverlayService = inject(OverlayService);

    get maskClass() {
        const positions = ['left', 'right', 'top', 'topleft', 'topright', 'bottom', 'bottomleft', 'bottomright'];
        const pos = positions.find((item) => item === this.position);

        return {
            'p-dialog-mask': true,
            'p-overlay-mask': this.modal || this.dismissableMask,
            [`p-dialog-${pos}`]: pos
        };
    }

    onInit() {
        if (this.breakpoints) {
            this.createStyle();
        }
        // Listening from now on: the press that opens the dialog comes before it does.
        isPlatformBrowser(this.platformId) && ɵfocusedOrPressed(this.document);
    }



    getAriaLabelledBy() {
        return this.header !== null ? uuid('pn_id_') + '_header' : null;
    }

    /**
     * @deprecated Not called: the opening focus no longer waits for `transitionOptions` once the dialog
     * has entered. Kept for a subclass that calls it.
     */
    parseDurationToMilliseconds(durationString: string): number | undefined {
        const transitionTimeRegex = /([\d\.]+)(ms|s)\b/g;
        let totalMilliseconds = 0;
        let match;
        while ((match = transitionTimeRegex.exec(durationString)) !== null) {
            const value = parseFloat(match[1]);
            const unit = match[2];
            if (unit === 'ms') {
                totalMilliseconds += value;
            } else if (unit === 's') {
                totalMilliseconds += value * 1000;
            }
        }
        if (totalMilliseconds === 0) {
            return undefined;
        }
        return totalMilliseconds;
    }

    _focus(focusParentElement?: HTMLElement): boolean {
        if (focusParentElement) {
            let _focusableElements = ɵgetFocusableElements(focusParentElement, ':not(.p-hidden-focusable)');
            if (_focusableElements && _focusableElements.length > 0) {
                this.zone.runOutsideAngular(() => {
                    // The dialog has entered: waiting `transitionOptions` out as well left focus
                    // on the page behind it for that long again (#272).
                    setTimeout(() => !this.focusIsInside() && _focusableElements[0].focus(), 5);
                });
                return true;
            }
        }

        return false;
    }

    /**
     * The element the app named (`initialFocus`), else one marked `autofocus` in the content (#187).
     * The dialog still renders hidden when the enter timer fires on a slow machine, and a control can
     * be disabled while its data loads, so focus is retried each frame until it lands, for at most
     * about a second. An element that cannot take focus leaves it to the usual order.
     */
    private _focusNamed(): boolean {
        const root = this.container();
        if (!root) {
            return false;
        }
        let named: HTMLElement | null = null;
        if (this.initialFocus) {
            try {
                named = root.querySelector<HTMLElement>(this.initialFocus);
            } catch {
                named = null;
            }
        }
        named ??= ((this.contentViewChild?.nativeElement as HTMLElement | undefined) ?? root).querySelector<HTMLElement>('[autofocus]');
        if (!named) {
            return false;
        }
        const target = named;
        const before = this.focused();
        this.zone.runOutsideAngular(() => {
            let tries = 0;
            const attempt = () => {
                if (this.focusIsInside()) {
                    return;
                }
                ɵfocusFirst(target);
                if (this.focusIsInside() || this.container() !== root) {
                    return;
                }
                if (++tries < 60 && target.isConnected && (target.matches(':disabled') || target.querySelector(':disabled,[aria-disabled=true]') || !target.offsetParent)) {
                    requestAnimationFrame(attempt);
                } else if (this.modal || this.focused() === before) {
                    // Beside a dialog without a mask the user may have gone on in the page meanwhile.
                    this._focusFirst();
                }
            };
            setTimeout(attempt, 5);
        });
        return true;
    }

    /** What has focus. In a shadow root the document only sees the host of the root. */
    private focused(): Element | null | undefined {
        return (this.container()?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement;
    }

    /**
     * Whether focus is already in the dialog when its opening focus comes due. That is a moment
     * after the dialog has finished entering, long enough to click a control in it: the dialog then
     * took focus away from the control the user had just chosen.
     */
    private focusIsInside(): boolean {
        return !!this.container()?.contains(this.focused() ?? null);
    }

    focus(focusParentElement: HTMLElement = this.contentViewChild?.nativeElement) {
        if (!this._focusNamed()) {
            this._focusFirst(focusParentElement);
        }
    }

    /** The first control of the content, else of the footer, else of the header. */
    private _focusFirst(parent: HTMLElement | undefined = this.contentViewChild?.nativeElement): void {
        const content = this.contentViewChild?.nativeElement as HTMLElement | undefined;
        if ([parent, this.footerViewChild?.nativeElement, this.headerViewChild?.nativeElement, content].some((el) => this._focus(el)) || !this.modal) {
            return;
        }
        // Behind a mask focus does not stay on the opener, where Enter presses it again. A headless
        // dialog has none of the three; a dialog of text alone, "Saving, please wait", takes it itself.
        const root = this.container();
        if (root && !this._focus(root)) {
            this.zone.runOutsideAngular(() => setTimeout(() => !this.focusIsInside() && ɵfocusText(root), 5));
        }
    }

    close(event: Event) {
        this.visible = false;
        this.visibleChange.emit(this.visible);
        event.preventDefault();
    }

    enableModality() {
        if (this.closable && this.dismissableMask) {
            this.maskClickListener = this.renderer.listen(this.wrapper, 'mousedown', (event: any) => {
                if (this.wrapper && this.wrapper.isSameNode(event.target)) {
                    this.close(event);
                }
            });
        }

        if (this.modal) {
            blockBodyScroll();
        }
    }

    disableModality() {
        if (this.wrapper) {
            if (this.dismissableMask) {
                this.unbindMaskClickListener();
            }

            // for nested dialogs w/modal
            const scrollBlockers = document.querySelectorAll('[data-p-scrollblocker-active="true"]');

            if (this.modal && scrollBlockers && scrollBlockers.length == 1) {
                unblockBodyScroll();
            }

            if (!(this.cd as ViewRef).destroyed) {
                this.cd.detectChanges();
            }
        }
    }

    maximize() {
        this.maximized = !this.maximized;

        if (!this.modal && !this.blockScroll) {
            if (this.maximized) {
                blockBodyScroll();
            } else {
                unblockBodyScroll();
            }
        }

        this.onMaximize.emit({ maximized: this.maximized });
    }

    unbindMaskClickListener() {
        if (this.maskClickListener) {
            this.maskClickListener();
            this.maskClickListener = null;
        }
    }

    moveOnTop() {
        if (this.autoZIndex) {
            ZIndexUtils.set('modal', this.container(), this.baseZIndex + this.config.zIndex.modal);
            (this.wrapper as HTMLElement).style.zIndex = String(parseInt((this.container() as HTMLDivElement).style.zIndex, 10) - 1);
        } else {
            this.zIndexForLayering = ZIndexUtils.generateZIndex('modal', (this.baseZIndex ?? 0) + this.config.zIndex.modal);
        }
    }

    createStyle() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.styleElement && !this.$unstyled()) {
                this.styleElement = this.renderer.createElement('style');
                this.styleElement.type = 'text/css';
                setAttribute(this.styleElement, 'nonce', this.config?.csp()?.nonce);
                this.renderer.appendChild(this.document.head, this.styleElement);
                let innerHTML = '';
                for (let breakpoint in this.breakpoints) {
                    innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-dialog[${this.id}]:not(.p-dialog-maximized) {
                                width: ${this.breakpoints[breakpoint]} !important;
                            }
                        }
                    `;
                }

                this.renderer.setProperty(this.styleElement, 'innerHTML', innerHTML);
                setAttribute(this.styleElement, 'nonce', this.config?.csp()?.nonce);
            }
        }
    }

    initDrag(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const closestDiv = target.closest('div');

        if (closestDiv?.getAttribute('data-pc-section') === 'headeractions') {
            return;
        }

        if (this.draggable) {
            this.dragging = true;
            this.lastPageX = event.pageX;
            this.lastPageY = event.pageY;

            (this.container() as HTMLDivElement).style.margin = '0';
            this.document.body.setAttribute('data-p-unselectable-text', 'true');
            !this.$unstyled() && addStyle(this.document.body, { 'user-select': 'none' });
        }
    }

    onDrag(event: MouseEvent) {
        if (this.dragging && this.container()) {
            const containerWidth = getOuterWidth(this.container() as HTMLDivElement);
            const containerHeight = getOuterHeight(this.container() as HTMLDivElement);
            const deltaX = event.pageX - (this.lastPageX as number);
            const deltaY = event.pageY - (this.lastPageY as number);
            const offset = this.container()!.getBoundingClientRect();

            const containerComputedStyle = getComputedStyle(this.container() as HTMLDivElement);

            const leftMargin = parseFloat(containerComputedStyle.marginLeft);
            const topMargin = parseFloat(containerComputedStyle.marginTop);

            const leftPos = offset.left + deltaX - leftMargin;
            const topPos = offset.top + deltaY - topMargin;
            const viewport = getViewport();

            this.container()!.style.position = 'fixed';

            if (this.keepInViewport) {
                if (leftPos >= this.minX && leftPos + containerWidth < viewport.width) {
                    this._style.left = `${leftPos}px`;
                    this.lastPageX = event.pageX;
                    this.container()!.style.left = `${leftPos}px`;
                }

                if (topPos >= this.minY && topPos + containerHeight < viewport.height) {
                    this._style.top = `${topPos}px`;
                    this.lastPageY = event.pageY;
                    this.container()!.style.top = `${topPos}px`;
                }
            } else {
                this.lastPageX = event.pageX;
                this.container()!.style.left = `${leftPos}px`;
                this.lastPageY = event.pageY;
                this.container()!.style.top = `${topPos}px`;
            }

            this.overlayService.emitParentDrag(this.container()!);
        }
    }

    endDrag(event: DragEvent) {
        if (this.dragging) {
            this.dragging = false;
            this.releaseText();
            this.cd.detectChanges();
            this.onDragEnd.emit(event);
        }
    }

    /** The text of the page can be selected again: a drag has ended, or the dialog closed in the middle of one. */
    private releaseText() {
        this.document.body.removeAttribute('data-p-unselectable-text');
        if (!this.$unstyled()) this.document.body.style.userSelect = '';
    }

    resetPosition() {
        (this.container() as HTMLDivElement).style.position = '';
        (this.container() as HTMLDivElement).style.left = '';
        (this.container() as HTMLDivElement).style.top = '';
        (this.container() as HTMLDivElement).style.margin = '';
    }

    //backward compatibility
    center() {
        this.resetPosition();
    }

    initResize(event: MouseEvent) {
        if (this.resizable) {
            this.resizing = true;
            this.lastPageX = event.pageX;
            this.lastPageY = event.pageY;

            this.document.body.setAttribute('data-p-unselectable-text', 'true');
            !this.$unstyled() && addStyle(this.document.body, { 'user-select': 'none' });
            this.onResizeInit.emit(event);
        }
    }

    onResize(event: MouseEvent) {
        if (this.resizing) {
            let deltaX = event.pageX - (this.lastPageX as number);
            let deltaY = event.pageY - (this.lastPageY as number);
            let containerWidth = getOuterWidth(this.container() as HTMLDivElement);
            let containerHeight = getOuterHeight(this.container() as HTMLDivElement);
            let contentHeight = getOuterHeight(this.contentViewChild?.nativeElement);
            let newWidth = containerWidth + deltaX;
            let newHeight = containerHeight + deltaY;
            let minWidth = (this.container() as HTMLDivElement).style.minWidth;
            let minHeight = (this.container() as HTMLDivElement).style.minHeight;
            let offset = (this.container() as HTMLDivElement).getBoundingClientRect();
            let viewport = getViewport();
            let hasBeenDragged = !parseInt((this.container() as HTMLDivElement).style.top) || !parseInt((this.container() as HTMLDivElement).style.left);

            if (hasBeenDragged) {
                newWidth += deltaX;
                newHeight += deltaY;
            }

            if ((!minWidth || newWidth > parseInt(minWidth)) && offset.left + newWidth < viewport.width) {
                this._style.width = newWidth + 'px';
                (this.container() as HTMLDivElement).style.width = this._style.width;
            }

            if ((!minHeight || newHeight > parseInt(minHeight)) && offset.top + newHeight < viewport.height) {
                (<ElementRef>this.contentViewChild).nativeElement.style.height = contentHeight + newHeight - containerHeight + 'px';

                if (this._style.height) {
                    this._style.height = newHeight + 'px';
                    (this.container() as HTMLDivElement).style.height = this._style.height;
                }
            }

            this.lastPageX = event.pageX;
            this.lastPageY = event.pageY;
        }
    }

    resizeEnd(event: MouseEvent) {
        if (this.resizing) {
            this.resizing = false;
            this.releaseText();
            this.onResizeEnd.emit(event);
        }
    }

    bindGlobalListeners() {
        if (this.draggable) {
            this.bindDocumentDragListener();
            this.bindDocumentDragEndListener();
        }

        if (this.resizable) {
            this.bindDocumentResizeListeners();
        }

        if (this.closeOnEscape && this.closable) {
            this.bindDocumentEscapeListener();
        }
    }

    unbindGlobalListeners() {
        this.releasePresses?.();
        this.unbindDocumentDragListener();
        this.unbindDocumentDragEndListener();
        this.unbindDocumentResizeListeners();
        this.unbindDocumentEscapeListener();
    }

    bindDocumentDragListener() {
        if (!this.documentDragListener) {
            this.zone.runOutsideAngular(() => {
                this.documentDragListener = this.renderer.listen(this.document.defaultView, 'mousemove', this.onDrag.bind(this));
            });
        }
    }

    unbindDocumentDragListener() {
        if (this.documentDragListener) {
            this.documentDragListener();
            this.documentDragListener = null;
        }
    }

    bindDocumentDragEndListener() {
        if (!this.documentDragEndListener) {
            this.zone.runOutsideAngular(() => {
                this.documentDragEndListener = this.renderer.listen(this.document.defaultView, 'mouseup', this.endDrag.bind(this));
            });
        }
    }

    unbindDocumentDragEndListener() {
        if (this.documentDragEndListener) {
            this.documentDragEndListener();
            this.documentDragEndListener = null;
        }
    }

    bindDocumentResizeListeners() {
        if (!this.documentResizeListener && !this.documentResizeEndListener) {
            this.zone.runOutsideAngular(() => {
                this.documentResizeListener = this.renderer.listen(this.document.defaultView, 'mousemove', this.onResize.bind(this));
                this.documentResizeEndListener = this.renderer.listen(this.document.defaultView, 'mouseup', this.resizeEnd.bind(this));
            });
        }
    }

    unbindDocumentResizeListeners() {
        if (this.documentResizeListener && this.documentResizeEndListener) {
            this.documentResizeListener();
            this.documentResizeEndListener();
            this.documentResizeListener = null;
            this.documentResizeEndListener = null;
        }
    }

    bindDocumentEscapeListener() {
        const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

        this.documentEscapeListener = this.renderer.listen(documentTarget, 'keydown', (event) => {
            if (event.key == 'Escape') {
                const container = this.container();
                if (!container) {
                    return;
                }
                if (this.isTopmost(container)) {
                    this.close(event);
                }
            }
        });
    }

    /**
     * Whether nothing that answers Escape itself is layered above this dialog. A toast and a
     * tooltip take a z-index too and answer no key, and a layer that is already leaving has had
     * its Escape: counting any of them left the dialog deaf to the key. With `autoZIndex` off the
     * dialog has no z-index on an element, and the layering number it took when it opened stands in.
     */
    private isTopmost(container: HTMLElement): boolean {
        const own = this.autoZIndex ? ZIndexUtils.get(container) : (this.zIndexForLayering ?? 0);
        return ![...this.document.querySelectorAll<HTMLElement>('[style*=z-index]:not(agl-toast,.p-tooltip,[data-phase=leave])')].some((layer) => ZIndexUtils.get(layer) > own);
    }

    unbindDocumentEscapeListener() {
        if (this.documentEscapeListener) {
            this.documentEscapeListener();
            this.documentEscapeListener = null;
        }
    }

    appendContainer() {
        const target = this.$appendTo();
        if (target !== 'self') {
            // An element target is honoured, as appendTo's own documentation says it is (#168).
            // Every value other than 'self' used to go to body, so [appendTo]="mydiv" placed the
            // dialog under body with nothing reported. 'body', and no value at all, still mean body.
            appendChild(target && target !== 'body' ? target : this.document.body, this.wrapper as HTMLElement);
        }
    }

    restoreAppend() {
        if (this.container() && this.$appendTo() !== 'self') {
            this.renderer.appendChild(this.el.nativeElement, this.wrapper);
        }
    }

    /**
     * The element that had focus when the dialog opened. Focus goes back to it when the dialog closes,
     * as the dialog pattern expects (WCAG 2.4.3); without this it fell to the page body, and the next
     * Tab started from the top of the page.
     */
    private opener: HTMLElement | null = null;

    private rememberOpener() {
        const active = ɵfocusedOrPressed(this.document);

        this.opener = active && active !== this.document.body && !this.container()?.contains(active) ? active : null;
    }

    /**
     * Only when focus is lost: still in the closing dialog, or already on the body. Focus the user has
     * put somewhere else while the dialog was open stays there.
     */
    private restoreOpenerFocus() {
        const opener = this.opener;
        const active = this.document.activeElement;

        this.opener = null;
        if (opener?.isConnected && (!active || active === this.document.body || this.container()?.contains(active))) {
            opener.focus();
        }
    }

    /** Ends the hold on Enter and Space behind a modal dialog while it enters. */
    private releasePresses: (() => void) | undefined;

    onBeforeEnter(event: MotionEvent) {
        this.rememberOpener();
        this.container.set(event.element as HTMLDivElement);
        this.wrapper = this.container()?.parentElement;
        this.$attrSelector && this.container()?.setAttribute(this.$attrSelector, '');
        this.appendContainer();
        this.moveOnTop();
        this.bindGlobalListeners();
        this.container()?.setAttribute(this.id, '');

        if (this.modal) {
            this.enableModality();
            this.releasePresses?.();
            this.releasePresses = ɵholdPressesBehind(event.element as HTMLElement);
        }
    }

    onAfterEnter() {
        this.releasePresses?.();
        if (this.focusOnShow) {
            this.focus();
        }

        this.onShow.emit({});
    }

    onBeforeLeave() {
        if (this.modal) {
            this.maskVisible = false;
        }
    }

    onAfterLeave() {
        // Before the container goes, so focus still inside it counts as lost.
        this.restoreOpenerFocus();
        this.onContainerDestroy();
        this.renderDialog.set(false);

        if (this.modal) {
            this.renderMask.set(false);
        } else {
            this.maskVisible = false;
        }

        this.onHide.emit({});
        this.cd.markForCheck();
    }

    onMaskAfterLeave() {
        if (!this.renderDialog()) {
            this.renderMask.set(false);
        }
    }

    onContainerDestroy() {
        this.unbindGlobalListeners();
        if (this.dragging || this.resizing) this.releaseText();
        this.dragging = this.resizing = false;

        if (this.maximized) {
            removeClass(this.document.body, 'p-overflow-hidden');
            this.document.body.style.removeProperty('--scrollbar-width');
            this.maximized = false;
        }

        if (this.modal) {
            this.disableModality();
        }

        if (hasClass(this.document.body, 'p-overflow-hidden')) {
            removeClass(this.document.body, 'p-overflow-hidden');
        }

        if (this.container() && this.autoZIndex) {
            ZIndexUtils.clear(this.container());
        }
        if (this.zIndexForLayering) {
            ZIndexUtils.revertZIndex(this.zIndexForLayering);
        }

        this.container.set(null);
        this.wrapper = null;

        this._style = this.originalStyle ? { ...this.originalStyle } : {};
    }

    destroyStyle() {
        if (this.styleElement) {
            this.renderer.removeChild(this.document.head, this.styleElement);
            this.styleElement = null;
        }
    }

    onDestroy() {
        if (this.container()) {
            this.restoreAppend();
            this.onContainerDestroy();
        }

        this.destroyStyle();
    }

    get dataP() {
        return this.cn({
            maximized: this.maximized,
            modal: this.modal
        });
    }
}

@NgModule({
    imports: [Dialog, SharedModule],
    exports: [Dialog, SharedModule]
})
export class DialogModule {}
