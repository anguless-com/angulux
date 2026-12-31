import { booleanAttribute, Directive, ElementRef, forwardRef, inject, Input, NgModule, Provider } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import { isAndroid } from '@anguless/angulux-utils';

export type KeyFilterPattern = 'pint' | 'int' | 'pnum' | 'money' | 'num' | 'hex' | 'email' | 'alpha' | 'alphanum';

export const KEYFILTER_VALIDATOR: Provider = {
    provide: NG_VALIDATORS,
    useExisting: forwardRef(() => KeyFilter),
    multi: true
};

const DEFAULT_MASKS: Record<KeyFilterPattern, RegExp> = {
    pint: /^[\d]*$/,
    int: /^[-]?[\d]*$/,
    pnum: /^[\d\.]*$/,
    money: /^[\d\.\s,]*$/,
    num: /^[-]?[\d\.]*$/,
    hex: /^[0-9a-f]*$/i,
    email: /^[a-z0-9_\.\-@]*$/i,
    alpha: /^[a-z_]*$/i,
    alphanum: /^[a-z0-9_]*$/i
};

/**
 * KeyFilter keeps out of a field what does not fit a pattern, whether it is typed, pasted or
 * dropped, and wherever in the text it is put.
 *
 * A pattern with `^` or `$` is held against the whole text, so it has to fit a text that is only
 * begun. Any other pattern is held against each character.
 * @group Components
 */
@Directive({
    selector: '[aglKeyFilter]',
    providers: [KEYFILTER_VALIDATOR],
    host: {
        '(beforeinput)': 'onBeforeInput($event)',
        '(input)': 'onInput($event)',
        '(compositionend)': 'onInput($event)'
    }
})
export class KeyFilter implements Validator {
    /**
     * Lets everything in and makes the control invalid instead, with the error `validatePattern`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) aglValidateOnly: boolean | undefined;
    /**
     * The pattern: a regular expression, or the name of one that is ready.
     * @group Props
     */
    @Input('aglKeyFilter') set pattern(pattern: RegExp | KeyFilterPattern | null | undefined | '') {
        this._pattern = pattern;
        this.regex = pattern instanceof RegExp ? pattern : pattern ? DEFAULT_MASKS[pattern] : undefined;
        this.validatorChange?.();
    }
    get pattern(): RegExp | KeyFilterPattern | null | undefined | '' {
        return this._pattern;
    }

    private _pattern: RegExp | KeyFilterPattern | null | undefined | '';

    private regex: RegExp | undefined;

    private field: HTMLInputElement | HTMLTextAreaElement = inject(ElementRef).nativeElement;

    /** What the field held before the text that is on its way in. */
    private before: string | undefined;

    private validatorChange: (() => void) | undefined;

    protected onBeforeInput(event: InputEvent) {
        if (!event.isComposing || this.before === undefined) {
            this.before = this.field.value;
        }

        if (event.data && event.cancelable && !this.aglValidateOnly) {
            const { value, selectionStart, selectionEnd } = this.field;
            const text = value.slice(0, selectionStart ?? value.length) + event.data + value.slice(selectionEnd ?? value.length);

            if (!this.fits(text, event.data)) {
                event.preventDefault();
            }
        }
    }

    /** What could not be stopped on its way is taken out again: a keyboard on a phone writes whole words, a paste says nothing of what it holds. */
    protected onInput(event: Event) {
        const { inputType, isComposing } = event as InputEvent;

        // A word that is still being composed is not the text yet. A keyboard on Android composes every word.
        if (this.aglValidateOnly || (isComposing && !isAndroid())) {
            return;
        }

        const { before, field } = this;
        const text = field.value;

        this.before = undefined;

        if (before !== undefined && before !== text && !inputType?.startsWith('delete') && !this.fits(text, text) && this.fits(before, before)) {
            field.value = before;
            field.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    private fits(text: string, added: string): boolean {
        const regex = this.regex;

        if (!regex) {
            return true;
        }

        // A pattern with the flag g goes on where it stopped the last time.
        const test = (part: string) => ((regex.lastIndex = 0), regex.test(part));

        return /^\^|\$$/.test(regex.source) ? !text || test(text) : [...added].every(test);
    }

    validate(control: AbstractControl): ValidationErrors | null {
        const text = String(control.value ?? '');

        return this.aglValidateOnly && !this.fits(text, text) ? { validatePattern: false } : null;
    }

    registerOnValidatorChange(change: () => void) {
        this.validatorChange = change;
    }
}

@NgModule({
    imports: [KeyFilter],
    exports: [KeyFilter]
})
export class KeyFilterModule {}
