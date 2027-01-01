import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, EventEmitter, forwardRef, inject, Input, NgModule, numberAttribute, Output, Provider, TemplateRef, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { StarFillIcon, StarIcon } from '@anguless/angulux/icons';
import type { RatingIconTemplateContext, RatingPassThrough, RatingRateEvent } from '@anguless/angulux/types/rating';
import { RatingStyle } from './style/ratingstyle';

export const RATING_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Rating),
    multi: true
};

/**
 * Rating asks for a number of stars.
 *
 * The stars are radio buttons: Tab reaches them once, the arrow keys go from one to the next. The
 * star that is chosen is taken back when it is pressed again, with Space too. An `aria-label` or
 * an `aria-labelledby` on the rating says what is rated.
 * @group Components
 */
@Component({
    selector: 'agl-rating',
    imports: [NgTemplateOutlet, AutoFocus, StarFillIcon, StarIcon, BindModule],
    template: `
        @for (star of range(); track star) {
            <label [class]="cx('option', { star })" [aglBind]="ptm('option')">
                <span class="p-hidden-accessible" [attr.data-p-hidden-accessible]="true" [aglBind]="ptm('hiddenOptionInputContainer')">
                    <input
                        type="radio"
                        [value]="star"
                        [attr.name]="name() || fallbackName"
                        [required]="!!$required()"
                        [disabled]="!!$disabled()"
                        [checked]="modelValue() === star"
                        [attr.aria-label]="starAriaLabel(star)"
                        (click)="onOptionClick($event, star)"
                        (keydown.space)="onOptionSpace($event, star)"
                        (focus)="onFocus.emit($event)"
                        (blur)="onInputBlur($event)"
                        (change)="onOptionSelect($event, star)"
                        [aglAutoFocus]="!!autofocus && star === (modelValue() || 1)"
                        [aglBind]="ptm('hiddenOptionInput')"
                    />
                </span>
                @if (star <= (modelValue() ?? 0)) {
                    @if (onIconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { $implicit: star, class: cx('onIcon') }" />
                    } @else if (iconOnClass) {
                        <span [class]="cn(cx('onIcon'), iconOnClass)" [style]="iconOnStyle" [aglBind]="ptm('onIcon')"></span>
                    } @else {
                        <svg data-p-icon="star-fill" [style]="iconOnStyle" [class]="cx('onIcon')" [aglBind]="ptm('onIcon')" />
                    }
                } @else {
                    @if (offIconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { $implicit: star, class: cx('offIcon') }" />
                    } @else if (iconOffClass) {
                        <span [class]="cn(cx('offIcon'), iconOffClass)" [style]="iconOffStyle" [aglBind]="ptm('offIcon')"></span>
                    } @else {
                        <svg data-p-icon="star" [style]="iconOffStyle" [class]="cx('offIcon')" [aglBind]="ptm('offIcon')" />
                    }
                }
            </label>
        }
    `,
    providers: [RATING_VALUE_ACCESSOR, RatingStyle, { provide: PARENT_INSTANCE, useExisting: Rating }],
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        role: 'radiogroup',
        '[attr.aria-readonly]': 'readonly || null',
        '[attr.aria-disabled]': '$disabled() || null',
        '[attr.aria-required]': '$required() || null',
        '[attr.aria-invalid]': '$invalid() || null',
        '[attr.data-p]': 'dataP'
    },
    hostDirectives: [Bind]
})
export class Rating extends BaseEditableHolder<RatingPassThrough> {
    componentName = 'Rating';

    _componentStyle = inject(RatingStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Whether the value is shown and cannot be changed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Number of stars.
     * @defaultValue 5
     * @group Props
     */
    @Input({ transform: numberAttribute }) stars: number = 5;
    /**
     * Style class of the icon of a star that is given.
     * @group Props
     */
    @Input() iconOnClass: string | undefined;
    /**
     * Inline style of the icon of a star that is given.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) iconOnStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the icon of a star that is not given.
     * @group Props
     */
    @Input() iconOffClass: string | undefined;
    /**
     * Inline style of the icon of a star that is not given.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) iconOffStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Whether the rating gets focus when it is drawn.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * Emitted when the reader gives stars, or takes them back.
     * @param {RatingRateEvent} value - Custom rate event.
     * @group Emits
     */
    @Output() onRate: EventEmitter<RatingRateEvent> = new EventEmitter<RatingRateEvent>();
    /**
     * Emitted when a star receives focus.
     * @param {Event} value - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emitted when a star loses focus.
     * @param {Event} value - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Icon of a star that is given.
     * @param {RatingIconTemplateContext} context - icon context.
     * @see {@link RatingIconTemplateContext}
     * @group Templates
     */
    onIconTemplate = contentChild<TemplateRef<RatingIconTemplateContext>>('onicon', { descendants: false });
    /**
     * Icon of a star that is not given.
     * @param {RatingIconTemplateContext} context - icon context.
     * @see {@link RatingIconTemplateContext}
     * @group Templates
     */
    offIconTemplate = contentChild<TemplateRef<RatingIconTemplateContext>>('officon', { descendants: false });

    protected fallbackName = uuid('pn_id_') + '_name';

    protected range(): number[] {
        return Array.from({ length: this.stars }, (_, index) => index + 1);
    }

    /** Comes before the change, for a click, for Space and for the arrow keys alike. */
    protected onOptionClick(event: Event, star: number) {
        if (this.readonly) {
            event.preventDefault();
        } else if (this.modelValue() === star) {
            this.updateModel(event, null);
        }

        // Safari on a Mac leaves focus where it was, and the arrow keys with it.
        (event.target as HTMLElement).focus();
    }

    /** A browser does nothing for Space on the radio button that is chosen. */
    protected onOptionSpace(event: Event, star: number) {
        if (!this.readonly && this.modelValue() === star) {
            event.preventDefault();
            this.updateModel(event, null);
        }
    }

    protected onOptionSelect(event: Event, star: number) {
        if (!this.readonly && !this.$disabled()) {
            this.updateModel(event, star);
        }
    }

    protected onInputBlur(event: FocusEvent) {
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    private updateModel(event: Event, value: number | null) {
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onRate.emit({ originalEvent: event, value });
    }

    protected starAriaLabel(star: number): string | undefined {
        const aria = this.config.translation.aria;

        return star === 1 ? aria?.star : aria?.stars?.replace(/{star}/g, String(star));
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

    get dataP() {
        return this.cn({
            readonly: this.readonly,
            disabled: this.$disabled()
        });
    }
}

@NgModule({
    imports: [Rating, SharedModule],
    exports: [Rating, SharedModule]
})
export class RatingModule {}
