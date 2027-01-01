import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, Directive, effect, ElementRef, EventEmitter, forwardRef, inject, Input, input, NgModule, Output, output, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { SharedModule } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseInput } from '@anguless/angulux/baseinput';
import { Bind } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { InputText } from '@anguless/angulux/inputtext';
import type { InputMaskPassThrough } from '@anguless/angulux/types/inputmask';
import { Mask, MaskedField } from './mask';
import { InputMaskStyle } from './style/inputmaskstyle';

/**
 * InputMaskDirective puts a mask on a text field, or on the field inside a component such as DatePicker.
 * The value is what the field shows, with the characters of the mask.
 * @group Components
 */
@Directive({
    selector: '[aglInputMask]',
    providers: [InputMaskStyle, { provide: PARENT_INSTANCE, useExisting: InputMaskDirective }],
    host: {
        '[class.p-inputmask]': '!$unstyled()'
    }
})
export class InputMaskDirective extends BaseComponent<InputMaskPassThrough> {
    _componentStyle = inject(InputMaskStyle);

    /**
     * Used to pass attributes to DOM elements inside the InputMask component.
     * @group Props
     */
    aglInputMaskPT = input<InputMaskPassThrough>();
    /**
     * Indicates whether the component should be rendered without styles.
     * @group Props
     */
    aglInputMaskUnstyled = input<boolean | undefined>();
    /**
     * The mask: `9` takes a digit, `a` a letter, `*` either, and what comes after `?` may be left empty.
     * @group Props
     */
    aglInputMask = input<string>();
    /**
     * Character of an empty place, or one for each place of the mask.
     * @defaultValue _
     * @group Props
     */
    slotChar = input<string>('_');
    /**
     * Whether a value that is not complete is taken out when the field is left.
     * @defaultValue true
     * @group Props
     */
    autoClear = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * What a letter is, as a regular expression.
     * @defaultValue [A-Za-z]
     * @group Props
     */
    characterPattern = input<string>('[A-Za-z]');
    /**
     * Whether a value that is not complete stays when the field is left. It is the opposite of `autoClear`, and wins.
     * @defaultValue false
     * @group Props
     */
    keepBuffer = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Emits when the last required place is filled.
     * @group Emits
     */
    onCompleteEvent = output<void>({ alias: 'onComplete' });
    /**
     * Emits what was typed, without the characters of the mask.
     * @group Emits
     */
    onUnmaskedChange = output<string>();

    private readonly mask = computed(() => {
        const mask = this.aglInputMask();

        return mask ? new Mask(mask, this.slotChar(), this.characterPattern()) : null;
    });

    private field: MaskedField | undefined;

    private stop: (() => void) | undefined;

    constructor() {
        super();
        effect(() => {
            const pt = this.aglInputMaskPT();

            if (pt) this.directivePT.set(pt);
        });
        effect(() => {
            if (this.aglInputMaskUnstyled()) this.directiveUnstyled.set(true);
        });
        afterNextRender(() => {
            const host = this.el.nativeElement as HTMLElement;
            // Of a component with several fields the one that says so, or else the first that is seen.
            const field = host.matches('input') ? host : (host.querySelector('[data-p-maskable]') ?? [...host.querySelectorAll('input')].find((field) => field.checkVisibility()));

            if (field) this.listen(field as HTMLInputElement);
        });
    }

    private listen(input: HTMLInputElement): void {
        this.field = new MaskedField(input, { mask: this.mask, keeps: () => this.keepBuffer() || !this.autoClear(), completed: () => this.onCompleteEvent.emit() });
        this.stop = this.renderer.listen(input, 'input', () => {
            const mask = this.mask();

            if (mask) this.onUnmaskedChange.emit(mask.typed);
        });
    }

    onDestroy(): void {
        this.field?.destroy();
        this.stop?.();
    }
}

export const INPUTMASK_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputMask),
    multi: true
};

/**
 * InputMask is a text field for a value with a fixed form, such as a phone number or a date.
 *
 * The characters of the mask are there already, and only what fits in a place can be typed there.
 * @group Components
 */
@Component({
    selector: 'agl-inputmask, agl-inputMask, agl-input-mask',
    imports: [NgTemplateOutlet, AutoFocus, Bind, InputText, TimesIcon],
    template: `
        <input
            #input
            aglInputText
            [pt]="ptm('pcInputText', ptmParams())"
            [unstyled]="unstyled()"
            [attr.id]="inputId"
            [attr.type]="type"
            [attr.name]="name()"
            [invalid]="$invalid()"
            [class]="styleClass"
            [style]="style"
            [attr.placeholder]="placeholder"
            [attr.title]="title"
            [aglSize]="size()"
            [attr.size]="inputSize()"
            [attr.inputmode]="digits ? 'numeric' : null"
            [attr.autocomplete]="autocomplete"
            [attr.maxlength]="maxlength()"
            [attr.minlength]="minlength()"
            [attr.tabindex]="tabindex"
            [attr.aria-label]="ariaLabel"
            [attr.aria-labelledby]="ariaLabelledBy"
            [attr.aria-required]="ariaRequired"
            [attr.required]="$required() ? '' : undefined"
            [attr.readonly]="readonly ? '' : undefined"
            [attr.disabled]="$disabled() ? '' : undefined"
            (focus)="onFocus.emit($event)"
            (blur)="onInputBlur($event)"
            (keydown)="onKeydown.emit($event)"
            (input)="onInputChange($event)"
            [variant]="$variant()"
            [aglAutoFocus]="autofocus"
            [fluid]="hasFluid"
        />
        @if (showClear && $filled() && !$disabled() && !readonly) {
            <button type="button" tabindex="-1" [class]="cx('clearIcon')" [attr.aria-label]="config.translation.clear" (click)="clear()" [aglBind]="ptm('clearIcon')">
                @if (clearIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="times" aria-hidden="true" />
                }
            </button>
        }
    `,
    providers: [INPUTMASK_VALUE_ACCESSOR, InputMaskStyle, { provide: PARENT_INSTANCE, useExisting: InputMask }],
    encapsulation: ViewEncapsulation.None,
    hostDirectives: [Bind],
    host: {
        '[class]': "cx('root')"
    }
})
export class InputMask extends BaseInput<InputMaskPassThrough> {
    componentName = 'InputMask';

    _componentStyle = inject(InputMaskStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['root', 'host']));
    }

    protected readonly ptmParams = computed(() => ({ context: { filled: this.$variant() === 'filled' } }));

    /**
     * Type of the field.
     * @defaultValue text
     * @group Props
     */
    @Input() type: string = 'text';
    /**
     * Character of an empty place, or one for each place of the mask.
     * @defaultValue _
     * @group Props
     */
    @Input() slotChar: string = '_';
    /**
     * Whether a value that is not complete is taken out when the field is left.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoClear: boolean = true;
    /**
     * Whether a button to empty the field is shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showClear: boolean = false;
    /**
     * Inline style of the field.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Id of the field, for a label.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Style class of the field.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Text in the field while it is empty.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * Place of the field in the order of Tab.
     * @group Props
     */
    @Input() tabindex: string | undefined;
    /**
     * Title of the field.
     * @group Props
     */
    @Input() title: string | undefined;
    /**
     * What the field is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Whether a screen reader says that the field is required.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) ariaRequired: boolean | undefined;
    /**
     * Whether the field can only be read.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Whether the value is only what was typed, without the characters of the mask.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) unmask: boolean | undefined;
    /**
     * What a letter is, as a regular expression.
     * @defaultValue [A-Za-z]
     * @group Props
     */
    @Input() characterPattern: string = '[A-Za-z]';
    /**
     * Whether the field gets the focus when it is shown.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * What the browser may fill in.
     * @group Props
     */
    @Input() autocomplete: string | undefined;
    /**
     * Whether a value that is not complete stays when the field is left. It is the opposite of `autoClear`, and wins.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) keepBuffer: boolean = false;
    /**
     * The mask: `9` takes a digit, `a` a letter, `*` either, and what comes after `?` may be left empty.
     * @group Props
     */
    @Input() mask: string | undefined | null;
    /**
     * Emits when the last required place is filled.
     * @group Emits
     */
    @Output() onComplete: EventEmitter<void> = new EventEmitter<void>();
    /**
     * Emits when the field gets the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when it loses the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when something is typed.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onInput: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when a key is pressed.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onKeydown: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when the field is emptied with its button.
     * @group Emits
     */
    @Output() onClear: EventEmitter<void> = new EventEmitter<void>();
    /**
     * Icon of the button that empties the field.
     * @group Templates
     */
    clearIconTemplate = contentChild<TemplateRef<void>>('clearicon', { descendants: false });

    inputViewChild = viewChild.required<ElementRef<HTMLInputElement>>('input');

    value: string | null | undefined;

    private current: Mask | null = null;

    private field: MaskedField | undefined;

    constructor() {
        super();
        afterNextRender(() => {
            this.field = new MaskedField(this.inputViewChild().nativeElement, { mask: () => this.current, keeps: () => this.keepBuffer || !this.autoClear, completed: () => this.onComplete.emit() });
            this.field.show(this.value);
        });
    }

    /** Whether only digits can be typed: a phone shows the keys for them. */
    protected get digits(): boolean {
        return !!this.current?.numeric;
    }

    onChanges({ mask, slotChar, characterPattern }: SimpleChanges): void {
        if (!mask && !slotChar && !characterPattern) return;
        this.current = this.mask ? new Mask(this.mask, this.slotChar, this.characterPattern) : null;
        // With another mask the value is written in that one.
        this.field?.show(this.value);
    }

    protected onInputChange(event: Event): void {
        const { value } = this.inputViewChild().nativeElement;

        this.update(this.unmask && this.current ? this.current.typed : value);
        this.onInput.emit(event);
    }

    protected onInputBlur(event: Event): void {
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    private update(value: string | null): void {
        this.value = value;
        this.writeModelValue(value);
        this.onModelChange(value);
    }

    /**
     * Gives the focus to the field.
     * @group Method
     */
    focus(): void {
        this.inputViewChild().nativeElement.focus();
    }

    /**
     * Empties the field.
     * @group Method
     */
    clear(): void {
        this.field?.show(null);
        this.update(null);
        this.onClear.emit();
        this.focus();
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: string | null | undefined, setModelValue: (value: unknown) => void): void {
        this.value = value;
        setModelValue(value);
        this.field?.show(value);
        this.cd.markForCheck();
    }
}

@NgModule({
    imports: [InputMask, InputMaskDirective, SharedModule],
    exports: [InputMask, InputMaskDirective, SharedModule]
})
export class InputMaskModule {}
