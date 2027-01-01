import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, EventEmitter, forwardRef, inject, input, Input, NgModule, numberAttribute, Output, Provider, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { SharedModule } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { InputText } from '@anguless/angulux/inputtext';
import type { InputOtpChangeEvent, InputOtpInputTemplateContext, InputOtpPassThrough, InputOtpTemplateEvents } from '@anguless/angulux/types/inputotp';
import { InputOtpStyle } from './style/inputotpstyle';

export type { InputOtpChangeEvent, InputOtpInputTemplateContext, InputOtpTemplateEvents } from '@anguless/angulux/types/inputotp';

export const INPUT_OTP_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputOtp),
    multi: true
};

/**
 * InputOtp takes a code that is sent to the reader, one character in each field. The whole code can
 * be pasted into any of them, and a phone that finds it in a message offers it.
 *
 * An `aria-label` or an `aria-labelledby` on it says what the code is for.
 * @group Components
 */
@Component({
    selector: 'agl-inputOtp, agl-inputotp, agl-input-otp',
    imports: [NgTemplateOutlet, InputText, AutoFocus],
    template: `
        @for (index of range(); track index) {
            @if (inputTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { $implicit: token(index), events: templateEvents(index), index: index + 1 }" />
            } @else {
                <input
                    aglInputText
                    [value]="token(index)"
                    [attr.maxlength]="index === 0 ? length : 1"
                    [attr.type]="mask ? 'password' : 'text'"
                    [class]="cn(cx('pcInputText'), styleClass)"
                    [aglSize]="size()"
                    [variant]="$variant()"
                    [invalid]="$invalid()"
                    [attr.inputmode]="integerOnly ? 'numeric' : 'text'"
                    [attr.autocomplete]="index === 0 ? 'one-time-code' : 'off'"
                    [attr.aria-label]="index + 1 + ' / ' + length"
                    [attr.name]="name()"
                    [attr.tabindex]="tabindex"
                    [attr.required]="$required() ? '' : undefined"
                    [attr.readonly]="readonly ? '' : undefined"
                    [attr.disabled]="$disabled() ? '' : undefined"
                    (input)="onInput($event, index)"
                    (focus)="onInputFocus($event)"
                    (blur)="onInputBlur($event)"
                    (paste)="onPaste($event)"
                    (keydown)="onKeyDown($event)"
                    [aglAutoFocus]="index === 0 && autofocus"
                    [pt]="ptm('pcInputText')"
                    [unstyled]="unstyled()"
                />
            }
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [INPUT_OTP_VALUE_ACCESSOR, InputOtpStyle, { provide: PARENT_INSTANCE, useExisting: InputOtp }],
    hostDirectives: [Bind],
    host: {
        '[class]': "cx('root')",
        role: 'group'
    }
})
export class InputOtp extends BaseEditableHolder<InputOtpPassThrough> {
    componentName = 'InputOtp';

    _componentStyle = inject(InputOtpStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Whether the code is shown and cannot be changed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Place of the fields in the order of Tab.
     * @group Props
     */
    @Input() tabindex: number | null = null;
    /**
     * Number of characters.
     * @defaultValue 4
     * @group Props
     */
    @Input({ transform: numberAttribute }) length: number = 4;
    /**
     * Style class of each field.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether the characters are hidden.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) mask: boolean = false;
    /**
     * Whether only digits are let in.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) integerOnly: boolean = false;
    /**
     * Whether the first field gets focus when it is drawn.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * Variant of the fields.
     * @defaultValue undefined
     * @group Props
     */
    variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Size of the fields.
     * @defaultValue undefined
     * @group Props
     */
    size = input<'large' | 'small' | undefined>();
    /**
     * Emitted when the reader changes the code.
     * @group Emits
     */
    @Output() onChange: EventEmitter<InputOtpChangeEvent> = new EventEmitter<InputOtpChangeEvent>();
    /**
     * Emitted when a field receives focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<Event> = new EventEmitter();
    /**
     * Emitted when a field loses focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<Event> = new EventEmitter();
    /**
     * In place of a field.
     * @param {InputOtpInputTemplateContext} context - context of the template
     * @see {@link InputOtpInputTemplateContext}
     * @group Templates
     */
    inputTemplate = contentChild<TemplateRef<InputOtpInputTemplateContext>>('input', { descendants: false });

    $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    /** What each field holds. */
    private tokens = signal<string[]>([]);

    protected range(): number[] {
        return Array.from({ length: this.length }, (_, index) => index);
    }

    protected token(index: number): string {
        return this.tokens()[index] || '';
    }

    protected templateEvents(index: number): InputOtpTemplateEvents {
        return {
            input: (event) => this.onInput(event, index),
            keydown: (event) => this.onKeyDown(event as KeyboardEvent),
            focus: (event) => this.onFocus.emit(event),
            blur: (event) => this.onInputBlur(event),
            paste: (event) => this.onPaste(event as ClipboardEvent)
        };
    }

    protected onInput(event: Event, index: number) {
        const field = event.target as HTMLInputElement;
        const text = this.clean(field.value);

        if (field.value && !text) {
            field.value = this.token(index);
        } else if (text.length > 1) {
            // A phone writes the whole code into the first field.
            this.fill(event, index, text);
        } else {
            this.update(event, Object.assign([], this.tokens(), { [index]: text }));

            if (text || (event as InputEvent).inputType === 'deleteContentForward') {
                this.move(field, 1);
            } else if ((event as InputEvent).inputType === 'deleteContentBackward') {
                this.move(field, -1);
            }
        }
    }

    protected onInputFocus(event: Event) {
        (event.target as HTMLInputElement).select();
        this.onFocus.emit(event);
    }

    protected onInputBlur(event: Event) {
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    protected onKeyDown(event: KeyboardEvent) {
        if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        const field = event.target as HTMLInputElement;
        const next = getComputedStyle(field).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowRight':
                this.move(field, event.key === next ? 1 : -1);
                event.preventDefault();
                break;

            case 'ArrowUp':
            case 'ArrowDown':
                event.preventDefault();
                break;

            case 'Backspace':
                if (!field.value) {
                    this.move(field, -1);
                    event.preventDefault();
                }
                break;
        }
    }

    protected onPaste(event: ClipboardEvent) {
        const pasted = event.clipboardData?.getData('text');

        if (!pasted) return;
        event.preventDefault();

        if (!this.$disabled() && !this.readonly) {
            const text = this.clean(pasted);

            if (text) {
                this.tokens.set([]);
                this.fill(event, 0, text);
            }
        }
    }

    /** Without what a message puts between the characters of a code. */
    private clean(text: string): string {
        return text.replace(this.integerOnly ? /\D/g : /\s/g, '');
    }

    private fill(event: Event, from: number, text: string) {
        const added = text.slice(0, this.length - from);

        this.update(event, Object.assign([], this.tokens(), Object.fromEntries([...added].map((character, index) => [from + index, character]))));

        const fields = this.fields();

        fields[Math.min(from + added.length, fields.length - 1)]?.focus();
    }

    private update(event: Event, tokens: string[]) {
        this.tokens.set(tokens);
        // What is typed is in the field already, and a value that is the same is not written again.
        (event.target as HTMLInputElement).value = this.token(this.fields().indexOf(event.target as HTMLInputElement));

        const value = this.range()
            .map((index) => this.token(index))
            .join('');

        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ originalEvent: event, value });
    }

    private fields(): HTMLInputElement[] {
        return [...this.el.nativeElement.querySelectorAll('input')];
    }

    private move(field: HTMLInputElement, step: 1 | -1) {
        const fields = this.fields();
        const next = fields[fields.indexOf(field) + step];

        next?.focus();
        next?.select();
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    override writeControlValue(value: string | number | (string | number)[] | null | undefined, setModelValue: (value: unknown) => void): void {
        const tokens = (Array.isArray(value) ? value.map(String) : [...String(value ?? '')]).slice(0, this.length);

        this.tokens.set(tokens);
        setModelValue(tokens.join(''));
    }
}

@NgModule({
    imports: [InputOtp, SharedModule],
    exports: [InputOtp, SharedModule]
})
export class InputOtpModule {}
