import { booleanAttribute, Component, ElementRef, EventEmitter, forwardRef, inject, InjectionToken, input, Input, NgModule, numberAttribute, Output, signal, ViewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { getWindowScrollLeft, getWindowScrollTop, isRTL } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { Nullable, VoidListener } from '@anguless/angulux/ts-helpers';
import type { SliderChangeEvent, SliderPassThrough, SliderSlideEndEvent } from '@anguless/angulux/types/slider';
import { SliderStyle } from './style/sliderstyle';

const SLIDER_INSTANCE = new InjectionToken<Slider>('SLIDER_INSTANCE');

export const SLIDER_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Slider),
    multi: true
};

/**
 * Slider picks a number, or the two ends of a range, with a handle on a bar.
 *
 * Pointer: a press on the bar brings the nearest handle there, and a handle follows the pointer
 * until it is let go. A handle of a range that is dragged past the other one goes on as the other,
 * so the first value is never above the second.
 *
 * Keyboard: ArrowRight and ArrowUp raise the value by `step`, or by 1 without one, and ArrowLeft and
 * ArrowDown lower it. On a horizontal slider in a right-to-left page ArrowLeft raises it, as the
 * handle then goes that way. PageUp and PageDown move by a tenth of the bar, or by `step` where that
 * is more, and Home and End go to the ends. A handle of a range stops at the other one.
 *
 * Name it with `ariaLabel` or `ariaLabelledBy`. The two handles of a range are two controls to a
 * screen reader: `startAriaLabel` and `endAriaLabel` tell them apart.
 * @group Components
 */
@Component({
    selector: 'agl-slider',
    imports: [AutoFocus, Bind],
    template: `
        <span
            [class]="cx('range')"
            [style]="sx('range')"
            [style.inset-inline-start]="isVertical() ? undefined : offset + '%'"
            [style.width]="isVertical() ? undefined : diff + '%'"
            [style.bottom]="isVertical() ? offset + '%' : undefined"
            [style.height]="isVertical() ? diff + '%' : undefined"
            [attr.data-p]="dataP"
            [aglBind]="ptm('range')"
        ></span>
        <span
            #sliderHandle
            [class]="cn(cx('handle'), range && handleIndex === 0 && 'p-slider-handle-active')"
            [style]="sx('handle')"
            [style.inset-inline-start]="rangeStartLeft"
            [style.bottom]="rangeStartBottom"
            (mousedown)="onMouseDown($event, 0)"
            (keydown)="onKeyDown($event, 0)"
            [attr.tabindex]="$disabled() ? null : tabindex"
            role="slider"
            [attr.aria-valuemin]="min"
            [attr.aria-valuenow]="shown(0)"
            [attr.aria-valuemax]="range ? shown(1) : max"
            [attr.aria-labelledby]="labelledBy(startAriaLabel())"
            [attr.aria-label]="label(startAriaLabel())"
            [attr.aria-orientation]="orientation"
            [attr.aria-disabled]="$disabled() || null"
            [attr.aria-readonly]="readonly() || null"
            [attr.aria-invalid]="$invalid() || null"
            [aglAutoFocus]="autofocus"
            [aglBind]="ptm(range ? 'startHandler' : 'handle')"
            [attr.data-p]="dataP"
        ></span>
        @if (range) {
            <span
                #sliderHandleEnd
                [class]="cn(cx('handle'), handleIndex === 1 && 'p-slider-handle-active')"
                [style]="sx('handle')"
                [style.inset-inline-start]="rangeEndLeft"
                [style.bottom]="rangeEndBottom"
                (mousedown)="onMouseDown($event, 1)"
                (keydown)="onKeyDown($event, 1)"
                [attr.tabindex]="$disabled() ? null : tabindex"
                role="slider"
                [attr.aria-valuemin]="shown(0)"
                [attr.aria-valuenow]="shown(1)"
                [attr.aria-valuemax]="max"
                [attr.aria-labelledby]="labelledBy(endAriaLabel())"
                [attr.aria-label]="label(endAriaLabel())"
                [attr.aria-orientation]="orientation"
                [attr.aria-disabled]="$disabled() || null"
                [attr.aria-readonly]="readonly() || null"
                [attr.aria-invalid]="$invalid() || null"
                [aglBind]="ptm('endHandler')"
                [attr.data-p]="dataP"
            ></span>
        }
    `,
    providers: [SLIDER_VALUE_ACCESSOR, SliderStyle, { provide: SLIDER_INSTANCE, useExisting: Slider }, { provide: PARENT_INSTANCE, useExisting: Slider }],
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP',
        '[attr.data-p-sliding]': 'sliding()',
        '(touchstart)': 'onTouchStart($event)',
        '(touchmove)': 'onDrag($event)',
        '(touchend)': 'onDragEnd($event)',
        '(touchcancel)': 'onDragEnd($event)',
        '(mousedown)': 'onBarMouseDown($event)',
        '(click)': 'onHostClick($event)',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class Slider extends BaseEditableHolder<SliderPassThrough> {
    componentName = 'Slider';

    $pcSlider: Slider | undefined = inject(SLIDER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * When enabled, the handle glides to where the bar is pressed. It jumps there for a person who asked the system for less motion.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) animate: boolean | undefined;
    /**
     * Minimum boundary value. Anything that is not a number is read as 0.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: (value: unknown) => numberAttribute(value, 0) }) get min(): number {
        return this._min();
    }
    set min(value: number) {
        this._min.set(value);
        this.refresh();
    }
    /**
     * Maximum boundary value. Anything that is not a number is read as 100.
     * @defaultValue 100
     * @group Props
     */
    @Input({ transform: (value: unknown) => numberAttribute(value, 100) }) get max(): number {
        return this._max();
    }
    set max(value: number) {
        this._max.set(value);
        this.refresh();
    }
    // Signal Forms' min and max rules set these outside a template binding, which leaves this OnPush
    // view unchecked. Held in a signal, the template redraws whoever sets them, and the handle moves
    // to where its value is between the new ends.
    private _min = signal(0);

    private _max = signal(100);
    /**
     * Orientation of the slider.
     * @defaultValue 'horizontal'
     * @group Props
     */
    @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
    /**
     * Step factor to increment/decrement the value. The steps are counted from `min`, and `max` can be reached where it is not one of them.
     * @defaultValue undefined
     * @group Props
     */
    @Input({ transform: numberAttribute }) step: number | undefined;
    /**
     * When specified, allows two boundary values to be picked.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) get range(): boolean | undefined {
        return this._range;
    }
    set range(value: boolean | undefined) {
        this._range = value;
        if (this.model === undefined) this.refresh();
        else this.writeControlValue(this.model);
    }
    private _range: boolean | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @defaultValue undefined
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Defines a string that labels the input for accessibility.
     * @defaultValue undefined
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @defaultValue undefined
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * With `range`, the name of the handle of the lower value, in place of `ariaLabel` and `ariaLabelledBy`.
     * @defaultValue undefined
     * @group Props
     */
    startAriaLabel = input<string | undefined>();
    /**
     * With `range`, the name of the handle of the upper value, in place of `ariaLabel` and `ariaLabelledBy`.
     * @defaultValue undefined
     * @group Props
     */
    endAriaLabel = input<string | undefined>();
    /**
     * Index of the element in tabbing order.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number = 0;
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * When present, the value cannot be changed: the handles take the focus, and no drag, press or key.
     * @defaultValue false
     * @group Props
     */
    readonly = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Callback to invoke on value change.
     * @param {SliderChangeEvent} event - Custom value change event.
     * @group Emits
     */
    @Output() onChange: EventEmitter<SliderChangeEvent> = new EventEmitter<SliderChangeEvent>();
    /**
     * Callback to invoke when slide ended.
     * @param {SliderSlideEndEvent} event - Custom slide end event.
     * @group Emits
     */
    @Output() onSlideEnd: EventEmitter<SliderSlideEndEvent> = new EventEmitter<SliderSlideEndEvent>();

    /** The handle, or with `range` the one of the lower value. */
    @ViewChild('sliderHandle') sliderHandle: Nullable<ElementRef>;

    @ViewChild('sliderHandle') sliderHandleStart: Nullable<ElementRef>;

    @ViewChild('sliderHandleEnd') sliderHandleEnd: Nullable<ElementRef>;

    _componentStyle = inject(SliderStyle);

    public value: Nullable<number>;

    public values: Nullable<number[]>;

    /** Where the handles are, in percent of the bar. */
    public handleValue: Nullable<number>;

    public handleValues: number[] = [];

    /** How long the filled part of the bar is, and where it begins, in percent of the bar. */
    diff: Nullable<number>;

    offset: Nullable<number>;

    public dragging: Nullable<boolean>;

    /** A handle follows the pointer. */
    sliding = signal(false);

    public dragListener: VoidListener;

    public mouseupListener: VoidListener;

    public initX: Nullable<number>;

    public initY: Nullable<number>;

    public barWidth: Nullable<number>;

    public barHeight: Nullable<number>;

    /** The press that began on a handle, or on the bar, is dealt with: the click that ends it is not another one. */
    public sliderHandleClick: Nullable<boolean>;

    public handleIndex: number = 0;

    public startHandleValue: Nullable<number>;

    public startx: Nullable<number>;

    public starty: Nullable<number>;

    /** The finger that drags. Another one on the other handle would move this one. */
    private touchId: number | undefined;

    /** The value as the form holds it: `null` is not 0, which the handle shows for it. */
    private model: unknown;

    onInit() {
        this.refresh();
    }

    onHostClick(event: MouseEvent) {
        this.onBarClick(event);
    }

    onMouseDown(event: MouseEvent, index: number = 0) {
        if (this.locked() || event.button) {
            return;
        }

        this.handleIndex = index;
        this.sliderHandleClick = true;
        this.startDrag(event);
        this.bindDragListeners();
        (event.target as HTMLElement).focus();
        event.preventDefault();
    }

    /** A press on the bar brings the nearest handle there, and it follows the pointer from then on. */
    onBarMouseDown(event: MouseEvent) {
        if (this.locked() || event.button || this.isHandle(event.target)) {
            return;
        }

        this.sliderHandleClick = true;
        this.updateDomData();
        this.handleChange(event);
        this.startDrag(event);
        this.bindDragListeners();
        event.preventDefault();
    }

    /** A finger on a handle, or on the bar within 22px of one, takes it. Elsewhere it may be scrolling the page. */
    onTouchStart(event: TouchEvent) {
        const touch = event.changedTouches[0];

        this.updateDomData();

        const at = this.calculateHandleValue(touch);
        const index = this.range ? this.nearestHandle(at) : 0;
        const away = Math.abs(at - (index ? this.handleValues[1] : (this.startPosition() ?? 0)));
        const length = (this.isVertical() ? this.barHeight : this.barWidth) ?? 0;

        if (this.isHandle(event.target) || (away * length) / 100 <= 22) {
            this.onDragStart(event, index);
        }
    }

    onDragStart(event: TouchEvent, index: number = 0) {
        if (this.locked()) {
            return;
        }

        if (!this.dragging) {
            const touch = event.changedTouches[0];

            this.touchId = touch.identifier;
            this.handleIndex = index;
            this.startDrag(touch);
            this.sliding.set(true);
        }

        event.preventDefault();
    }

    onDrag(event: TouchEvent) {
        const touch = this.dragTouch(event);

        if (touch) {
            this.dragTo(event, touch);
            event.preventDefault();
        }
    }

    onDragEnd(event: TouchEvent) {
        if (this.dragTouch(event)) {
            this.endDrag(event);
            event.preventDefault();
        }
    }

    onBarClick(event: Event) {
        if (this.locked()) {
            return;
        }

        if (!this.sliderHandleClick && !this.isHandle(event.target)) {
            this.updateDomData();
            this.handleChange(event);
            this.emitSlideEnd(event);
        }

        this.sliderHandleClick = false;
    }

    onKeyDown(event: KeyboardEvent, index: number = 0) {
        // With a modifier the key is the browser's: Alt and ArrowLeft go a page back.
        if (this.locked() || event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        this.handleIndex = index;

        // Right to left the bar begins on the right, so the arrow that points to its end is the left one.
        const forward = !this.isVertical() && isRTL(this.el.nativeElement) ? 'ArrowLeft' : 'ArrowRight';

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowRight':
                if (event.key === forward) this.incrementValue(event, index);
                else this.decrementValue(event, index);
                break;

            case 'ArrowDown':
                this.decrementValue(event, index);
                break;

            case 'ArrowUp':
                this.incrementValue(event, index);
                break;

            case 'PageDown':
                this.decrementValue(event, index, true);
                break;

            case 'PageUp':
                this.incrementValue(event, index, true);
                break;

            case 'Home':
                this.moveTo(this.min, event);
                break;

            case 'End':
                this.moveTo(this.max, event);
                break;

            default:
                break;
        }
    }

    decrementValue(event: Event, index: number = 0, pageKey = false) {
        const target = this.shown(index) - this.keyDistance(pageKey);

        this.moveTo(this.min + Math.ceil(this.stepsTo(target) - 1e-9) * this.stepSize(), event);
    }

    incrementValue(event: Event, index: number = 0, pageKey = false) {
        const target = this.shown(index) + this.keyDistance(pageKey);

        this.moveTo(this.min + Math.floor(this.stepsTo(target) + 1e-9) * this.stepSize(), event);
    }

    /** A key's way to a value: a handle of a range stops at the other one. */
    private moveTo(value: number, event: Event) {
        if (this.range) {
            value = this.handleIndex ? Math.max(value, this.shown(0)) : Math.min(value, this.shown(1));
        }

        this.changeTo(value, event);
        event.preventDefault();
    }

    /** Sets a value that differs from the form's. A drag within one step, or a key at the end of the bar, is no change. */
    private changeTo(value: number, event: Event) {
        const held = this.model === null || this.model === undefined ? undefined : this.range ? this.values?.[this.handleIndex] : this.value;

        if (this.getNormalizedValue(this.clamp(value)) === held) this.focusHandle();
        else this.updateValue(value, event);
    }

    private stepSize(): number {
        return this.step && this.step > 0 ? this.step : 1;
    }

    private stepsTo(value: number): number {
        return (value - this.min) / this.stepSize();
    }

    private keyDistance(pageKey: boolean): number {
        return pageKey ? Math.max(this.stepSize(), (this.max - this.min) / 10) : this.stepSize();
    }

    /** The pointer is on the bar: the handle nearest to it goes there. */
    handleChange(event: Event) {
        const handleValue = this.calculateHandleValue(event as MouseEvent);

        if (this.range) {
            this.handleIndex = this.nearestHandle(handleValue);
        }

        this.setValueFromHandle(event, handleValue);
    }

    private nearestHandle(handleValue: number): number {
        const [start, end] = this.handleValues;
        const nearer = Math.abs(handleValue - start) - Math.abs(handleValue - end);

        // Where both are in one place, the one on the pointer's side.
        return nearer < 0 || (nearer === 0 && handleValue < start) ? 0 : 1;
    }

    private isHandle(target: EventTarget | null): boolean {
        return !!(target as Element | null)?.closest?.('[role="slider"]');
    }

    private locked(): boolean {
        return this.$disabled() || !!this.readonly();
    }

    private startDrag(point: { clientX: number; clientY: number }) {
        this.updateDomData();
        this.dragging = true;
        this.startx = point.clientX;
        this.starty = point.clientY;
        this.startHandleValue = this.range ? this.handleValues[this.handleIndex] : this.handleValue;
    }

    /** The handle goes as far as the pointer has gone since the drag began. */
    private dragTo(event: Event, point: { clientX: number; clientY: number }) {
        const length = this.isVertical() ? this.barHeight : this.barWidth;

        if (!this.dragging || this.locked() || !length) {
            return;
        }

        let way = this.isVertical() ? (this.starty ?? 0) - point.clientY : point.clientX - (this.startx ?? 0);

        if (!this.isVertical() && isRTL(this.el.nativeElement)) {
            way = -way;
        }

        this.sliding.set(true);
        this.setValueFromHandle(event, (this.startHandleValue ?? 0) + (way * 100) / length);
    }

    private dragTouch(event: TouchEvent): Touch | undefined {
        return this.dragging ? Array.from(event.changedTouches).find((touch) => touch.identifier === this.touchId) : undefined;
    }

    private endDrag(event: Event) {
        this.dragging = false;
        this.sliding.set(false);
        this.unbindDragListeners();

        // Let go outside the slider, the press ends with no click here, and the next one was taken for it.
        if (!this.el.nativeElement.contains(event.target)) {
            this.sliderHandleClick = false;
        }

        this.emitSlideEnd(event);
    }

    private emitSlideEnd(event: Event) {
        this.onSlideEnd.emit(this.range ? { originalEvent: event, values: [this.shown(0), this.shown(1)] } : { originalEvent: event, value: this.shown(0) });
    }

    /** For as long as the button is down. */
    bindDragListeners() {
        const documentTarget = this.el.nativeElement.ownerDocument;

        this.unbindDragListeners();
        this.dragListener = this.renderer.listen(documentTarget, 'mousemove', (event: MouseEvent) => this.dragTo(event, event));
        this.mouseupListener = this.renderer.listen(documentTarget, 'mouseup', (event: MouseEvent) => this.endDrag(event));
    }

    unbindDragListeners() {
        this.dragListener?.();
        this.dragListener = null;
        this.mouseupListener?.();
        this.mouseupListener = null;
    }

    setValueFromHandle(event: Event, handleValue: number) {
        if (Number.isFinite(handleValue)) {
            this.handleStepChange(this.getValueFromHandle(handleValue), this.shown(this.handleIndex), event);
        }
    }

    /** The step nearest to a place on the bar. Halfway between two, the one the handle comes from. */
    handleStepChange(newValue: number, oldValue: number, event: Event) {
        const value = this.clamp(newValue);
        const below = this.min + Math.floor(this.stepsTo(value) + 1e-9) * this.stepSize();
        const above = Math.min(below + this.stepSize(), this.max);
        const nearer = value - below - (above - value);

        this.changeTo(nearer < 0 || (nearer === 0 && oldValue <= below) ? below : above, event);
    }

    get rangeStartLeft() {
        return this.isVertical() ? null : this.startPosition() + '%';
    }

    get rangeStartBottom() {
        return this.isVertical() ? this.startPosition() + '%' : 'auto';
    }

    get rangeEndLeft() {
        return this.isVertical() ? null : this.handleValues[1] + '%';
    }

    get rangeEndBottom() {
        return this.isVertical() ? this.handleValues[1] + '%' : 'auto';
    }

    private startPosition() {
        return this.range ? this.handleValues[0] : this.handleValue;
    }

    isVertical(): boolean {
        return this.orientation === 'vertical';
    }

    updateDomData(): void {
        const rect = this.el.nativeElement.getBoundingClientRect();

        this.initX = rect.left + getWindowScrollLeft();
        this.initY = rect.top + getWindowScrollTop();
        this.barWidth = this.el.nativeElement.offsetWidth;
        this.barHeight = this.el.nativeElement.offsetHeight;
    }

    calculateHandleValue(point: { pageX: number; pageY: number }): number {
        const [initX, initY, barWidth, barHeight] = [this.initX ?? 0, this.initY ?? 0, this.barWidth ?? 0, this.barHeight ?? 0];

        if (this.isVertical()) {
            return ((initY + barHeight - point.pageY) * 100) / barHeight;
        }

        return ((isRTL(this.el.nativeElement) ? initX + barWidth - point.pageX : point.pageX - initX) * 100) / barWidth;
    }

    /** The value a handle shows: the form's, brought between the ends of the bar. */
    shown(index: number): number {
        return this.clamp(Number(this.range ? this.values?.[index] : this.value) || 0);
    }

    private clamp(value: number): number {
        return Math.max(this.min, Math.min(this.max, value));
    }

    /** Puts the handles and the filled part where the value is. */
    private refresh() {
        this.updateHandleValue();
        this.updateDiffAndOffset();
        this.cd.markForCheck();
    }

    updateHandleValue(): void {
        const position = (index: number) => (this.max > this.min ? ((this.shown(index) - this.min) * 100) / (this.max - this.min) : 0);

        if (this.range) this.handleValues = [position(0), position(1)];
        else this.handleValue = position(0);
    }

    updateDiffAndOffset(): void {
        this.diff = this.range ? this.getDiff() : this.handleValue;
        this.offset = this.range ? this.getOffset() : 0;
    }

    getDiff(): number {
        return Math.abs(this.handleValues[0] - this.handleValues[1]);
    }

    getOffset(): number {
        return Math.min(this.handleValues[0], this.handleValues[1]);
    }

    updateValue(val: number, event?: Event): void {
        const value = this.getNormalizedValue(this.clamp(val));

        if (this.range) {
            const other = this.shown(1 - this.handleIndex);

            // Past the other handle this one goes on as the other. The two changed places before, and
            // the lower value was then on the handle that a screen reader calls the upper one.
            if (this.handleIndex ? value < other : value > other) {
                this.handleIndex = 1 - this.handleIndex;
            }

            // A new array each time: the form's own was written into.
            this.values = this.handleIndex ? [other, value] : [value, other];
            this.model = this.values;
            this.refresh();
            this.onModelChange([this.minVal, this.maxVal]);
            this.onChange.emit({ event: event as Event, values: this.values });
        } else {
            this.value = this.model = value;
            this.refresh();
            this.onModelChange(value);
            this.onChange.emit({ event: event as Event, value });
        }

        this.focusHandle();
    }

    private focusHandle() {
        const handle = !this.range ? this.sliderHandle : this.handleIndex ? this.sliderHandleEnd : this.sliderHandleStart;

        handle?.nativeElement.focus();
    }

    getValueFromHandle(handleValue: number): number {
        return (this.max - this.min) * (handleValue / 100) + this.min;
    }

    getDecimalsCount(value: Nullable<number>): number {
        // 0.0000001 is written 1e-7.
        const [digits, exponent] = String(value ?? 0).split('e-');

        return (digits.split('.')[1]?.length ?? 0) + Number(exponent ?? 0);
    }

    getNormalizedValue(val: number): number {
        const decimalsCount = Math.max(...[this.step, this.min, this.max].map((value) => this.getDecimalsCount(value)));

        return decimalsCount > 0 ? +val.toFixed(decimalsCount) : Math.floor(val);
    }

    onFocusOut(event: FocusEvent) {
        if (!this.el.nativeElement.contains(event.relatedTarget)) {
            this.onModelTouched();
        }
    }

    onDestroy() {
        this.unbindDragListeners();
    }

    get minVal() {
        const [start, end] = this.values as number[];

        return Math.min(start, end);
    }

    get maxVal() {
        const [start, end] = this.values as number[];

        return Math.max(start, end);
    }

    /** The name of a handle: its own where the slider has two, or that of the slider. */
    label(own: string | undefined): string | null {
        return (this.range && own) || this.ariaLabel || null;
    }

    labelledBy(own: string | undefined): string | null {
        return this.range && own ? null : this.ariaLabelledBy || null;
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: unknown): void {
        this.model = value ?? null;

        if (this.range) {
            const [start = 0, end = start] = (Array.isArray(value) ? value : [value || 0]) as number[];

            this.values = start > end ? [end, start] : [start, end];
        } else {
            this.value = (Array.isArray(value) ? value[0] : value) || 0;
        }

        this.updateHandleValue();
        this.updateDiffAndOffset();
        this.cd.markForCheck();
    }

    get dataP() {
        return this.cn({
            [this.orientation as string]: this.orientation
        });
    }
}

@NgModule({
    imports: [Slider, SharedModule],
    exports: [Slider, SharedModule]
})
export class SliderModule {}
