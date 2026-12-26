import { CommonModule } from '@angular/common';
import { AfterViewChecked, booleanAttribute, ChangeDetectionStrategy, Component, computed, ElementRef, EventEmitter, forwardRef, inject, InjectionToken, input, Input, NgModule, Output, signal, TemplateRef, ViewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MotionOptions } from '@anguless/angulux-motion';
import { OverlayOptions, OverlayService, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { AutoFocusModule } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { ConnectedOverlayScrollHandler } from '@anguless/angulux/dom';
import { OverlayModule } from '@anguless/angulux/overlay';
import { Nullable, VoidListener } from '@anguless/angulux/ts-helpers';
import type { ColorPickerChangeEvent } from '@anguless/angulux/types/colorpicker';
import { ColorPickerPassThrough } from '@anguless/angulux/types/colorpicker';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { ColorPickerStyle } from './style/colorpickerstyle';

export const COLORPICKER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => ColorPicker),
    multi: true
};

/** A handle key's step on the colour area's saturation and brightness, and on the hue bar. */
const HANDLE_KEYS: Record<string, number[]> = {
    ArrowRight: [1, 0, 1],
    ArrowLeft: [-1, 0, -1],
    ArrowUp: [0, 1, 1],
    ArrowDown: [0, -1, -1],
    PageUp: [0, 10, 10],
    PageDown: [0, -10, -10],
    Home: [-100, 0, -360],
    End: [100, 0, 360]
};

const COLORPICKER_INSTANCE = new InjectionToken<ColorPicker>('COLORPICKER_INSTANCE');

/**
 * ColorPicker is an input to choose a colour, in a popup panel or inline.
 *
 * Keyboard: on the input, Space opens or closes the panel, ArrowDown opens it and then moves into
 * it, and Escape or Tab closes it. The colour area is a slider: ArrowLeft and ArrowRight set the
 * saturation, ArrowUp and ArrowDown the brightness, by 1 or by 10 with Shift. The hue bar is a
 * vertical slider: the arrow keys move the hue by 1, or by 10 with Shift, and Home and End go to
 * 0 and 360. In the popup panel, Tab goes between the two, and Escape closes it with focus back
 * on the input.
 * @group Components
 */
@Component({
    selector: 'agl-colorPicker, agl-colorpicker, agl-color-picker',
    standalone: true,
    imports: [CommonModule, AutoFocusModule, Bind, OverlayModule],
    hostDirectives: [Bind],
    template: `
        <input
            *ngIf="!inline"
            #input
            type="text"
            [class]="cx('preview')"
            readonly
            [attr.tabindex]="tabindex"
            [attr.disabled]="$disabled() ? '' : undefined"
            [attr.aria-invalid]="$invalid() || undefined"
            (click)="onInputClick()"
            (keydown)="onInputKeydown($event)"
            (focus)="onInputFocus()"
            [attr.id]="inputId"
            [style.backgroundColor]="inputBgColor"
            [attr.aria-label]="labelled() ? null : ariaLabel"
            [aglAutoFocus]="autofocus"
            [aglBind]="ptm('preview')"
        />

        <agl-overlay
            #overlay
            [hostAttrSelector]="$attrSelector"
            [(visible)]="overlayVisible"
            [options]="overlayOptions()"
            [target]="'@parent'"
            [inline]="inline"
            [appendTo]="$appendTo()"
            [unstyled]="unstyled()"
            [pt]="ptm('pcOverlay')"
            [motionOptions]="motionOptions()"
            (onBeforeEnter)="onOverlayBeforeEnter()"
            (onAfterLeave)="onOverlayAfterLeave()"
            (onHide)="hide()"
        >
            <ng-template #content>
                <div [class]="cx('panel')" [aglBind]="ptm('panel')">
                    <div [class]="cx('content')" [aglBind]="ptm('content')">
                        <div #colorSelector [class]="cx('colorSelector')" (touchstart)="onColorDragStart($event)" (touchmove)="onDrag($event)" (touchend)="onDragEnd()" (mousedown)="onColorMousedown($event)" [aglBind]="ptm('colorSelector')">
                            <div [class]="cx('colorBackground')" [aglBind]="ptm('colorBackground')">
                                <!-- Both handles are sliders the keyboard can reach; without them the colour
                                     area and the hue bar took the pointer only (WCAG 2.1.1). The area moves on
                                     two axes, so its value is read as the colour it gives, as a hex code
                                     that reads the same in any language. -->
                                <div
                                    #colorHandle
                                    [class]="cx('colorHandle')"
                                    [aglBind]="ptm('colorHandle')"
                                    role="slider"
                                    [attr.tabindex]="$disabled() ? null : 0"
                                    [attr.aria-label]="saturationBrightnessLabel"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    [attr.aria-valuenow]="value.s"
                                    [attr.aria-valuetext]="inputBgColor"
                                    [attr.aria-disabled]="$disabled() || null"
                                    [attr.aria-readonly]="readonly() || null"
                                    (keydown)="onHandleKeydown($event, false)"
                                ></div>
                            </div>
                        </div>
                        <div #hue [class]="cx('hue')" (mousedown)="onHueMousedown($event)" (touchstart)="onHueDragStart($event)" (touchmove)="onDrag($event)" (touchend)="onDragEnd()" [aglBind]="ptm('hue')">
                            <div
                                #hueHandle
                                [class]="cx('hueHandle')"
                                [aglBind]="ptm('hueHandle')"
                                role="slider"
                                aria-orientation="vertical"
                                [attr.tabindex]="$disabled() ? null : 0"
                                [attr.aria-label]="hueLabel"
                                aria-valuemin="0"
                                aria-valuemax="360"
                                [attr.aria-valuenow]="hueValue"
                                [attr.aria-disabled]="$disabled() || null"
                                [attr.aria-readonly]="readonly() || null"
                                (keydown)="onHandleKeydown($event, true)"
                            ></div>
                        </div>
                    </div>
                </div>
            </ng-template>
        </agl-overlay>
    `,
    providers: [COLORPICKER_VALUE_ACCESSOR, ColorPickerStyle, { provide: COLORPICKER_INSTANCE, useExisting: ColorPicker }, { provide: PARENT_INSTANCE, useExisting: ColorPicker }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    }
})
export class ColorPicker extends BaseEditableHolder<ColorPickerPassThrough> implements AfterViewChecked {
    componentName = 'ColorPicker';

    $pcColorPicker: ColorPicker | undefined = inject(COLORPICKER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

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
     * Transition options of the show animation.
     * @group Props
     * @deprecated since v21.0.0, use `motionOptions` instead.
     */
    @Input() showTransitionOptions: string = '.12s cubic-bezier(0, 0, 0.2, 1)';
    /**
     * Transition options of the hide animation.
     * @group Props
     * @deprecated since v21.0.0, use `motionOptions` instead.
     */
    @Input() hideTransitionOptions: string = '.1s linear';
    /**
     * Whether to display as an overlay or not.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) inline: boolean | undefined;
    /**
     * When present, the colour cannot be changed: the panel does not open, and an inline picker takes no drag and no arrow key.
     * @group Props
     */
    readonly = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Format to use in value binding.
     * @group Props
     */
    @Input() format: 'hex' | 'rgb' | 'hsb' = 'hex';
    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    @Input() tabindex: string | undefined;
    /**
     * Identifier of the focus input to match a label defined for the dropdown.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * Default color to display initially when model value is not present.
     * @group Props
     */
    @Input() defaultColor: string | undefined = 'ff0000';
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Whether to use overlay API feature. The properties of overlay API can be used like an object in it.
     * @group Props
     */
    overlayOptions = input<OverlayOptions | undefined>(undefined);
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Callback to invoke on value change.
     * @param {ColorPickerChangeEvent} event - Custom value change event.
     * @group Emits
     */
    @Output() onChange: EventEmitter<ColorPickerChangeEvent> = new EventEmitter<ColorPickerChangeEvent>();
    /**
     * Callback to invoke on panel is shown.
     * @group Emits
     */
    @Output() onShow: EventEmitter<any> = new EventEmitter<any>();
    /**
     * Callback to invoke on panel is hidden.
     * @group Emits
     */
    @Output() onHide: EventEmitter<any> = new EventEmitter<any>();

    @ViewChild('input') inputViewChild: Nullable<ElementRef>;

    @ViewChild('overlay') overlayViewChild!: ElementRef<HTMLDivElement>;

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    value: any = { h: 0, s: 100, b: 100 };

    inputBgColor: string | undefined;

    shown: Nullable<boolean>;

    overlayVisible: Nullable<boolean>;

    documentMousemoveListener: VoidListener;

    documentMouseupListener: VoidListener;

    documentHueMoveListener: VoidListener;

    scrollHandler: Nullable<ConnectedOverlayScrollHandler>;

    colorDragging: Nullable<boolean>;

    hueDragging: Nullable<boolean>;

    overlay: Nullable<HTMLDivElement>;

    colorSelectorViewChild: Nullable<ElementRef>;

    colorHandleViewChild: Nullable<ElementRef>;

    hueViewChild: Nullable<ElementRef>;

    hueHandleViewChild: Nullable<ElementRef>;

    _componentStyle = inject(ColorPickerStyle);

    constructor(public overlayService: OverlayService) {
        super();
    }

    @ViewChild('colorSelector') set colorSelector(element: ElementRef) {
        this.colorSelectorViewChild = element;
    }

    @ViewChild('colorHandle') set colorHandle(element: ElementRef) {
        this.colorHandleViewChild = element;
    }

    @ViewChild('hue') set hue(element: ElementRef) {
        this.hueViewChild = element;
    }

    @ViewChild('hueHandle') set hueHandle(element: ElementRef) {
        this.hueHandleViewChild = element;
    }

    get ariaLabel() {
        return this.config?.getTranslation(TranslationKeys.ARIA)[TranslationKeys.SELECT_COLOR];
    }

    // The English fallbacks live here rather than in the shared default translation, which every
    // entry point ships: an app translates them with aria.saturationBrightness and aria.hue.
    get saturationBrightnessLabel(): string {
        return this.config?.getTranslation(TranslationKeys.ARIA)?.saturationBrightness ?? 'Saturation and brightness';
    }

    get hueLabel(): string {
        return this.config?.getTranslation(TranslationKeys.ARIA)?.hue ?? 'Hue';
    }

    get hueValue(): number {
        return Math.round(this.value.h);
    }

    private translationSubscription: Subscription | undefined;

    onInit() {
        // The labels come from the translation; OnPush needs telling when it changes.
        this.translationSubscription = this.config.translationObserver.subscribe(() => this.cd.markForCheck());
    }

    onHueMousedown(event: MouseEvent) {
        if (this.$disabled() || this.readonly()) {
            return;
        }

        this.bindDocumentMousemoveListener();
        this.bindDocumentMouseupListener();

        this.hueDragging = true;
        this.pickHue(event);
    }

    onHueDragStart(event: TouchEvent) {
        if (this.$disabled() || this.readonly()) {
            return;
        }

        this.hueDragging = true;
        this.pickHue(event, (event as TouchEvent).changedTouches[0]);
    }

    onColorDragStart(event: TouchEvent) {
        if (this.$disabled() || this.readonly()) {
            return;
        }

        this.colorDragging = true;
        this.pickColor(event, (event as TouchEvent).changedTouches[0]);
        this.el.nativeElement.setAttribute('p-colorpicker-dragging', 'true');
    }

    pickHue(event: MouseEvent | TouchEvent, position?: any) {
        let pageY = position ? position.pageY : (event as MouseEvent).pageY;
        let top: number = this.hueViewChild?.nativeElement.getBoundingClientRect().top + ((this.document as any).defaultView.pageYOffset || this.document.documentElement.scrollTop || this.document.body.scrollTop || 0);
        this.value = this.validateHSB({
            h: Math.floor((360 * (150 - Math.max(0, Math.min(150, pageY - top)))) / 150),
            s: this.value.s,
            b: this.value.b
        });

        this.updateColorSelector();
        this.updateUI();
        this.updateModel();
        this.onChange.emit({ originalEvent: event, value: this.getValueToUpdate() });
    }

    onColorMousedown(event: MouseEvent) {
        if (this.$disabled() || this.readonly()) {
            return;
        }

        this.bindDocumentMousemoveListener();
        this.bindDocumentMouseupListener();

        this.colorDragging = true;
        this.pickColor(event);
    }

    onDrag(event: TouchEvent) {
        if (this.colorDragging) {
            this.pickColor(event, event.changedTouches[0]);
            event.preventDefault();
        }

        if (this.hueDragging) {
            this.pickHue(event, event.changedTouches[0]);
            event.preventDefault();
        }
    }

    onDragEnd() {
        this.colorDragging = false;
        this.hueDragging = false;
        this.el.nativeElement.setAttribute('p-colorpicker-dragging', 'false');
        this.unbindDocumentMousemoveListener();
        this.unbindDocumentMouseupListener();
    }

    pickColor(event: MouseEvent | TouchEvent, position?: any) {
        let pageX = position ? position.pageX : (event as MouseEvent).pageX;
        let pageY = position ? position.pageY : (event as MouseEvent).pageY;
        let rect = this.colorSelectorViewChild?.nativeElement.getBoundingClientRect();
        let top = rect.top + ((this.document as any).defaultView.pageYOffset || this.document.documentElement.scrollTop || this.document.body.scrollTop || 0);
        let left = rect.left + this.document.body.scrollLeft;
        let saturation = Math.floor((100 * Math.max(0, Math.min(150, pageX - left))) / 150);
        let brightness = Math.floor((100 * (150 - Math.max(0, Math.min(150, pageY - top)))) / 150);
        this.value = this.validateHSB({
            h: this.value.h,
            s: saturation,
            b: brightness
        });

        this.updateUI();
        this.updateModel();
        this.onChange.emit({ originalEvent: event, value: this.getValueToUpdate() });
    }

    getValueToUpdate() {
        let val: any;
        switch (this.format) {
            case 'hex':
                val = '#' + this.HSBtoHEX(this.value);
                break;

            case 'rgb':
                val = this.HSBtoRGB(this.value);
                break;

            case 'hsb':
                val = this.value;
                break;
        }

        return val;
    }

    updateModel(): void {
        this.onModelChange(this.getValueToUpdate());
        this.cd.markForCheck();
    }

    updateColorSelector() {
        if (this.colorSelectorViewChild) {
            const hsb: any = {};
            hsb.s = 100;
            hsb.b = 100;
            hsb.h = this.value.h;

            this.colorSelectorViewChild.nativeElement.style.backgroundColor = '#' + this.HSBtoHEX(hsb);
        }
    }

    updateUI() {
        if (this.colorHandleViewChild && this.hueHandleViewChild?.nativeElement) {
            // Saturation runs left to right in any page, as the area's gradient does. Right to left,
            // the handle's stylesheet offset is a right one, which wins over left, so the handle
            // never moved, from the mouse or the keys (upstream).
            this.colorHandleViewChild.nativeElement.style.right = 'auto';
            this.colorHandleViewChild.nativeElement.style.left = Math.floor((150 * this.value.s) / 100) + 'px';
            this.colorHandleViewChild.nativeElement.style.top = Math.floor((150 * (100 - this.value.b)) / 100) + 'px';
            this.hueHandleViewChild.nativeElement.style.top = Math.floor(150 - (150 * this.value.h) / 360) + 'px';
        }

        this.inputBgColor = '#' + this.HSBtoHEX(this.value);
    }

    onInputFocus() {
        this.onModelTouched();
    }

    show() {
        if (this.readonly()) return;
        this.overlayVisible = true;
        this.cd.markForCheck();
    }

    onOverlayBeforeEnter() {
        if (!this.inline) {
            this.updateColorSelector();
            this.updateUI();
            this.onShow.emit({});
        }
    }

    onOverlayAfterLeave() {
        if (!this.inline) {
            this.onHide.emit({});
        }
    }

    hide() {
        this.overlayVisible = false;
        this.cd.markForCheck();
    }

    onInputClick() {
        this.togglePanel();
    }

    togglePanel() {
        if (!this.overlayVisible) this.show();
        else this.hide();
    }

    onInputKeydown(event: KeyboardEvent) {
        switch (event.code) {
            case 'Space':
                this.togglePanel();
                event.preventDefault();
                break;

            // As in DatePicker: ArrowDown opens the panel, and once it is open moves into it.
            case 'ArrowDown':
                if (this.overlayVisible) {
                    this.colorHandleViewChild?.nativeElement.focus();
                } else {
                    this.show();
                }
                event.preventDefault();
                break;

            case 'Tab':
                // The panel sits right after the input unless it is appended elsewhere, and the
                // browser's Tab went into it while it closed: focus fell to the page body when it
                // was removed. Its handles leave the tab order first, as in DatePicker.
                this.colorHandleViewChild && (this.colorHandleViewChild.nativeElement.tabIndex = -1);
                this.hueHandleViewChild && (this.hueHandleViewChild.nativeElement.tabIndex = -1);
                this.hide();
                break;

            case 'Escape':
                // The panel's own Escape, as on its handles; with the panel closed the key is the page's.
                if (this.overlayVisible) {
                    this.hide();
                    event.preventDefault();
                    event.stopPropagation();
                }
                break;

            default:
                //NoOp
                break;
        }
    }

    /**
     * The colour area and the hue bar from the keyboard. On the area, ArrowLeft and ArrowRight set
     * the saturation, ArrowUp and ArrowDown the brightness; on the hue bar, the arrow keys move the
     * hue, up and right raising it. A step is 1, or 10 with Shift; PageUp and PageDown move 10, and
     * Home and End go to the ends. In the popup panel, Escape closes it with focus back on the input,
     * and Tab and Shift+Tab go from one handle to the other, so focus stays in the open panel
     * wherever it is attached. An inline picker leaves those two keys alone.
     */
    onHandleKeydown(event: KeyboardEvent, hue: boolean) {
        const move = HANDLE_KEYS[event.key];

        if (this.$disabled()) {
            return;
        }

        if (move && !this.readonly()) {
            const n = event.shiftKey ? 10 : 1;
            const { h, s, b } = this.value;
            this.value = this.validateHSB(hue ? { h: h + move[2] * n, s, b } : { h, s: s + move[0] * n, b: b + move[1] * n });
            hue && this.updateColorSelector();
            this.updateUI();
            this.updateModel();
            this.onChange.emit({ originalEvent: event, value: this.getValueToUpdate() });
            event.preventDefault();
        } else if (!this.inline && event.key === 'Escape') {
            this.hide();
            this.inputViewChild?.nativeElement.focus();
            event.preventDefault();
            event.stopPropagation();
        } else if (!this.inline && event.key === 'Tab') {
            (hue ? this.colorHandleViewChild : this.hueHandleViewChild)?.nativeElement.focus();
            event.preventDefault();
        }
    }

    onOverlayClick(event: MouseEvent) {
        this.overlayService.add({
            originalEvent: event,
            target: this.el.nativeElement
        });
    }

    bindDocumentMousemoveListener() {
        if (!this.documentMousemoveListener) {
            const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

            this.documentMousemoveListener = this.renderer.listen(documentTarget, 'mousemove', (event: MouseEvent) => {
                if (this.colorDragging) {
                    this.pickColor(event);
                }

                if (this.hueDragging) {
                    this.pickHue(event);
                }
            });
        }
    }

    unbindDocumentMousemoveListener() {
        if (this.documentMousemoveListener) {
            this.documentMousemoveListener();
            this.documentMousemoveListener = null;
        }
    }

    bindDocumentMouseupListener() {
        if (!this.documentMouseupListener) {
            const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

            this.documentMouseupListener = this.renderer.listen(documentTarget, 'mouseup', () => {
                this.colorDragging = false;
                this.hueDragging = false;
                this.unbindDocumentMousemoveListener();
                this.unbindDocumentMouseupListener();
            });
        }
    }

    unbindDocumentMouseupListener() {
        if (this.documentMouseupListener) {
            this.documentMouseupListener();
            this.documentMouseupListener = null;
        }
    }

    validateHSB(hsb: { h: number; s: number; b: number }) {
        return {
            h: Math.min(360, Math.max(0, hsb.h)),
            s: Math.min(100, Math.max(0, hsb.s)),
            b: Math.min(100, Math.max(0, hsb.b))
        };
    }

    validateRGB(rgb: { r: number; g: number; b: number }) {
        return {
            r: Math.min(255, Math.max(0, rgb.r)),
            g: Math.min(255, Math.max(0, rgb.g)),
            b: Math.min(255, Math.max(0, rgb.b))
        };
    }

    validateHEX(hex: string) {
        var len = 6 - hex.length;
        if (len > 0) {
            var o: any = [];
            for (var i = 0; i < len; i++) {
                o.push('0');
            }
            o.push(hex);
            hex = o.join('');
        }
        return hex;
    }

    HEXtoRGB(hex: string) {
        if (!hex || typeof hex !== 'string') {
            return { r: 0, g: 0, b: 0 };
        }
        let hexValue = parseInt(hex.indexOf('#') > -1 ? hex.substring(1) : hex, 16);
        return { r: hexValue >> 16, g: (hexValue & 0x00ff00) >> 8, b: hexValue & 0x0000ff };
    }

    HEXtoHSB(hex: string) {
        return this.RGBtoHSB(this.HEXtoRGB(hex));
    }

    RGBtoHSB(rgb: { r: number; g: number; b: number }) {
        var hsb = {
            h: 0,
            s: 0,
            b: 0
        };
        var min = Math.min(rgb.r, rgb.g, rgb.b);
        var max = Math.max(rgb.r, rgb.g, rgb.b);
        var delta = max - min;
        hsb.b = max;
        hsb.s = max != 0 ? (255 * delta) / max : 0;
        if (hsb.s != 0) {
            if (rgb.r == max) {
                hsb.h = (rgb.g - rgb.b) / delta;
            } else if (rgb.g == max) {
                hsb.h = 2 + (rgb.b - rgb.r) / delta;
            } else {
                hsb.h = 4 + (rgb.r - rgb.g) / delta;
            }
        } else {
            hsb.h = -1;
        }
        hsb.h *= 60;
        if (hsb.h < 0) {
            hsb.h += 360;
        }
        hsb.s *= 100 / 255;
        hsb.b *= 100 / 255;
        return hsb;
    }

    HSBtoRGB(hsb: { h: number; s: number; b: number }) {
        var rgb = {
            r: 0,
            g: 0,
            b: 0
        };
        let h: number = hsb.h;
        let s: number = (hsb.s * 255) / 100;
        let v: number = (hsb.b * 255) / 100;
        if (s == 0) {
            rgb = {
                r: v,
                g: v,
                b: v
            };
        } else {
            let t1: number = v;
            let t2: number = ((255 - s) * v) / 255;
            let t3: number = ((t1 - t2) * (h % 60)) / 60;
            if (h == 360) h = 0;
            if (h < 60) {
                rgb.r = t1;
                rgb.b = t2;
                rgb.g = t2 + t3;
            } else if (h < 120) {
                rgb.g = t1;
                rgb.b = t2;
                rgb.r = t1 - t3;
            } else if (h < 180) {
                rgb.g = t1;
                rgb.r = t2;
                rgb.b = t2 + t3;
            } else if (h < 240) {
                rgb.b = t1;
                rgb.r = t2;
                rgb.g = t1 - t3;
            } else if (h < 300) {
                rgb.b = t1;
                rgb.g = t2;
                rgb.r = t2 + t3;
            } else if (h < 360) {
                rgb.r = t1;
                rgb.g = t2;
                rgb.b = t1 - t3;
            } else {
                rgb.r = 0;
                rgb.g = 0;
                rgb.b = 0;
            }
        }
        return { r: Math.round(rgb.r), g: Math.round(rgb.g), b: Math.round(rgb.b) };
    }

    RGBtoHEX(rgb: { r: number; g: number; b: number }) {
        var hex = [rgb.r.toString(16), rgb.g.toString(16), rgb.b.toString(16)];

        for (var key in hex) {
            if (hex[key].length == 1) {
                hex[key] = '0' + hex[key];
            }
        }

        return hex.join('');
    }

    HSBtoHEX(hsb: { h: number; s: number; b: number }) {
        return this.RGBtoHEX(this.HSBtoRGB(hsb));
    }

    onAfterViewInit() {
        if (this.inline) {
            this.updateColorSelector();
            this.updateUI();
        }
        this.labelled.set(!!this.inputViewChild?.nativeElement.labels?.length);
    }

    /**
     * Whether a label of the app's own names the input, with for= or around it. The default
     * aria-label then stays off: it won over the label, so every ColorPicker was read as "Select a
     * color" whatever its label said (upstream).
     */
    labelled = signal(false);

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any): void {
        if (value) {
            switch (this.format) {
                case 'hex':
                    this.value = this.HEXtoHSB(value);
                    break;

                case 'rgb':
                    this.value = this.RGBtoHSB(value);
                    break;

                case 'hsb':
                    this.value = value;
                    break;
            }
        } else {
            this.value = this.HEXtoHSB(this.defaultColor as string);
        }

        this.updateColorSelector();
        this.updateUI();
        this.cd.markForCheck();
    }

    onDestroy() {
        this.translationSubscription?.unsubscribe();

        if (this.scrollHandler) {
            this.scrollHandler.destroy();
            this.scrollHandler = null;
        }

        if (this.overlayViewChild?.nativeElement && this.autoZIndex) {
            ZIndexUtils.clear(this.overlayViewChild?.nativeElement);
        }
    }
}

@NgModule({
    imports: [ColorPicker, SharedModule],
    exports: [ColorPicker, SharedModule]
})
export class ColorPickerModule {}
