import { booleanAttribute, Component, EventEmitter, forwardRef, inject, Input, NgModule, numberAttribute, Output, Provider, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { $dt } from '@anguless/angulux-styled';
import { SharedModule } from '@anguless/angulux/api';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind, BindModule } from '@anguless/angulux/bind';
import type { KnobPassThrough } from '@anguless/angulux/types/knob';
import { KnobStyle } from './style/knobstyle';

export const KNOB_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Knob),
    multi: true
};

const RADIUS = 40;
const CENTER = 50;
/** Where the dial begins and where it ends, against the clock from three o'clock. */
const FIRST = (4 * Math.PI) / 3;
const LAST = -Math.PI / 3;

/**
 * Knob takes a number on a dial. It is a slider for the keyboard and for a screen reader: the arrow
 * keys go one step, Page Up and Page Down ten, Home and End to the ends.
 * @group Components
 */
@Component({
    selector: 'agl-knob',
    imports: [BindModule],
    template: `
        <svg
            viewBox="0 0 100 100"
            role="slider"
            [style.width.px]="size"
            [style.height.px]="size"
            (keydown)="onKeyDown($event)"
            (pointerdown)="onPointerDown($event)"
            (pointermove)="onPointerMove($event)"
            (lostpointercapture)="dragging = false"
            (blur)="onModelTouched()"
            [attr.aria-valuemin]="min"
            [attr.aria-valuemax]="max"
            [attr.aria-valuenow]="current()"
            [attr.aria-valuetext]="display()"
            [attr.aria-labelledby]="ariaLabelledBy"
            [attr.aria-label]="ariaLabel"
            [attr.aria-disabled]="$disabled() || null"
            [attr.aria-readonly]="readonly || null"
            [attr.aria-invalid]="$invalid() || null"
            [attr.tabindex]="$disabled() ? null : tabindex"
            [aglBind]="ptm('svg')"
        >
            <path [attr.d]="arc(min, max)" [attr.stroke-width]="strokeWidth" [attr.stroke]="rangeColor" [class]="cx('range')" [aglBind]="ptm('range')"></path>
            <path [attr.d]="arc(zero(), current())" [attr.stroke-width]="strokeWidth" [attr.stroke]="valueColor" [class]="cx('value')" [aglBind]="ptm('value')"></path>
            @if (showValue) {
                <text x="50" y="57" text-anchor="middle" [attr.fill]="textColor" [class]="cx('text')" [aglBind]="ptm('text')">{{ display() }}</text>
            }
        </svg>
    `,
    providers: [KNOB_VALUE_ACCESSOR, KnobStyle, { provide: PARENT_INSTANCE, useExisting: Knob }],
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class Knob extends BaseEditableHolder<KnobPassThrough> {
    componentName = 'Knob';

    _componentStyle = inject(KnobStyle);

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
     * What it is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names it for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Place in the order of Tab.
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number = 0;
    /**
     * Color of the value.
     * @group Props
     */
    @Input() valueColor: string = $dt('knob.value.background').variable;
    /**
     * Color of the dial under it.
     * @group Props
     */
    @Input() rangeColor: string = $dt('knob.range.background').variable;
    /**
     * Color of the text of the value.
     * @group Props
     */
    @Input() textColor: string = $dt('knob.text.color').variable;
    /**
     * How the value is written: `{value}` stands for the number.
     * @group Props
     */
    @Input() valueTemplate: string = '{value}';
    /**
     * Size in pixels.
     * @group Props
     */
    @Input({ transform: numberAttribute }) size: number = 100;
    /**
     * The lowest value.
     * @group Props
     */
    @Input({ transform: numberAttribute }) min: number = 0;
    /**
     * The highest value.
     * @group Props
     */
    @Input({ transform: numberAttribute }) max: number = 100;
    /**
     * How far one step goes.
     * @group Props
     */
    @Input({ transform: numberAttribute }) step: number = 1;
    /**
     * Width of the line of the dial, on a dial of 100.
     * @group Props
     */
    @Input({ transform: numberAttribute }) strokeWidth: number = 14;
    /**
     * Whether the value is written in the middle.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showValue: boolean = true;
    /**
     * Whether the value is shown and cannot be changed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean = false;
    /**
     * Emitted when the reader changes the value.
     * @param {number} value - New value
     * @group Emits
     */
    @Output() onChange: EventEmitter<number> = new EventEmitter<number>();

    protected dragging = false;

    protected current(): number {
        return this.modelValue() ?? this.min;
    }

    protected display(): string {
        return this.valueTemplate.replace('{value}', String(this.current()));
    }

    protected onPointerDown(event: PointerEvent) {
        if (event.button === 0 && !this.$disabled() && !this.readonly) {
            const svg = event.currentTarget as SVGElement;

            // The text in the middle is not to be marked by a drag, and the arrow keys go on from here.
            event.preventDefault();
            svg.focus({ preventScroll: true });
            svg.setPointerCapture(event.pointerId);
            this.dragging = true;
            this.point(event);
        }
    }

    protected onPointerMove(event: PointerEvent) {
        if (this.dragging) {
            this.point(event);
        }
    }

    /** The value that lies where the pointer is, seen from the middle of the dial. */
    private point(event: PointerEvent) {
        const { left, top, width, height } = (event.currentTarget as SVGElement).getBoundingClientRect();
        const angle = Math.atan2(top + height / 2 - event.clientY, event.clientX - left - width / 2);
        const turned = angle < LAST ? angle + 2 * Math.PI : angle;

        // Between the two ends of the dial there is no value.
        if (turned <= FIRST) {
            this.change(this.min + ((FIRST - turned) / (FIRST - LAST)) * (this.max - this.min));
        }
    }

    protected onKeyDown(event: KeyboardEvent) {
        const { step } = this;
        const next = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 10 * step, PageDown: -10 * step, Home: -Infinity, End: Infinity }[event.key];

        if (next && !this.$disabled() && !this.readonly) {
            event.preventDefault();
            this.change(this.current() + next);
        }
    }

    private change(wanted: number) {
        const { min, max, step } = this;
        const steps = Math.round((Math.max(min, Math.min(max, wanted)) - min) / step);
        // The sum of small steps is written with as many digits as a step has.
        const digits = Math.max(...[min, step].map((part) => String(part).split('.')[1]?.length ?? 0));
        const value = wanted >= max ? max : Math.min(max, +(min + steps * step).toFixed(digits));

        if (value !== this.modelValue()) {
            this.writeModelValue(value);
            this.onModelChange(value);
            this.onChange.emit(value);
        }
    }

    /** Where the value begins: at zero, or at the end that is nearest to it. */
    protected zero(): number {
        return Math.max(this.min, Math.min(this.max, 0));
    }

    private angle(value: number): number {
        return FIRST - ((value - this.min) / (this.max - this.min)) * (FIRST - LAST);
    }

    protected arc(from: number, to: number): string {
        const [start, end] = [this.angle(from), this.angle(Math.max(this.min, Math.min(this.max, to)))];
        const point = (angle: number) => `${CENTER + Math.cos(angle) * RADIUS} ${CENTER - Math.sin(angle) * RADIUS}`;

        return `M ${point(start)} A ${RADIUS} ${RADIUS} 0 ${Math.abs(start - end) < Math.PI ? 0 : 1} ${end > start ? 0 : 1} ${point(end)}`;
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    override writeControlValue(value: number | null | undefined, setModelValue: (value: number | null | undefined) => void): void {
        setModelValue(value);
    }
}

@NgModule({
    imports: [Knob, SharedModule],
    exports: [Knob, SharedModule]
})
export class KnobModule {}
