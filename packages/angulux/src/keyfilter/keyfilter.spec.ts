import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule, NgModel } from '@angular/forms';
import { KeyFilter, KeyFilterPattern } from './keyfilter';

@Component({
    imports: [FormsModule, KeyFilter],
    template: `<input [aglKeyFilter]="pattern()" [aglValidateOnly]="validateOnly()" [(ngModel)]="value" />`
})
class Host {
    pattern = signal<RegExp | KeyFilterPattern | null>('int');
    validateOnly = signal(false);
    value = signal('');
    model = viewChild.required(NgModel);
}

describe('KeyFilter', () => {
    async function setup(pattern: RegExp | KeyFilterPattern | null, value = '', validateOnly = false) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        const host = fixture.componentInstance;
        host.pattern.set(pattern);
        host.value.set(value);
        host.validateOnly.set(validateOnly);
        await fixture.whenStable();
        await fixture.whenStable();
        const field: HTMLInputElement = fixture.nativeElement.querySelector('input');

        /** What a browser does with text that is typed or pasted at a place. */
        const put = async (data: string, { at = field.value.length, to = at, cancelable = true, inputType = 'insertText', isComposing = false } = {}) => {
            field.setSelectionRange(at, to);
            const goesIn = field.dispatchEvent(new InputEvent('beforeinput', { data, cancelable, inputType, isComposing, bubbles: true }));

            if (goesIn) {
                field.setRangeText(data, at, to, 'end');
                field.dispatchEvent(new InputEvent('input', { data, inputType, isComposing, bubbles: true }));
            }
            await fixture.whenStable();

            return field.value;
        };

        return { fixture, host, field, put };
    }

    it('keeps out what does not fit the pattern of a name', async () => {
        const cases: [KeyFilterPattern, string, string][] = [
            ['pint', '7', '-'],
            ['int', '-', 'a'],
            ['pnum', '.', '-'],
            ['num', '-', 'e'],
            ['money', ',', 'x'],
            ['hex', 'F', 'g'],
            ['email', '@', ' '],
            ['alpha', 'z', '1'],
            ['alphanum', '1', '-']
        ];

        for (const [pattern, fits, not] of cases) {
            const { put } = await setup(pattern);

            expect(await put(fits)).withContext(`${pattern} ${fits}`).toBe(fits);
            expect(await put(not)).withContext(`${pattern} ${not}`).toBe(fits);
            TestBed.resetTestingModule();
        }
    });

    it('holds a whole pattern against the text as it will be, wherever it is put', async () => {
        const { put } = await setup('int', '12');

        expect(await put('-')).toBe('12');
        expect(await put('-', { at: 0 })).toBe('-12');
        expect(await put('7', { at: 0, to: 3 })).toBe('7');
    });

    it('holds any other pattern against each character, also with the flag g', async () => {
        const { put } = await setup(/[0-9]/g);

        expect(await put('1')).toBe('1');
        expect(await put('a')).toBe('1');
        expect(await put('2')).toBe('12');
        expect(await put('3')).toBe('123');
        expect(await put('4x', { inputType: 'insertFromPaste' })).toBe('123');
    });

    it('takes out again what could not be stopped, and tells the form', async () => {
        const { host, put } = await setup('int', '12');

        expect(await put('ab', { cancelable: false, inputType: 'insertFromPaste' })).toBe('12');
        expect(host.value()).toBe('12');
        expect(await put('34', { cancelable: false, inputType: 'insertFromPaste' })).toBe('1234');
        expect(host.value()).toBe('1234');
    });

    it('waits for a word that is being composed', async () => {
        const { field, put } = await setup(/^[\u4e00-\u9fff]*$/);

        expect(await put('ni', { cancelable: false, inputType: 'insertCompositionText', isComposing: true })).toBe('ni');
        expect(await put('\u4f60', { at: 0, to: 2, cancelable: false, inputType: 'insertCompositionText', isComposing: true })).toBe('\u4f60');
        field.dispatchEvent(new CompositionEvent('compositionend', { data: '\u4f60' }));
        expect(field.value).toBe('\u4f60');

        await put('ni', { cancelable: false, inputType: 'insertCompositionText', isComposing: true });
        field.dispatchEvent(new CompositionEvent('compositionend', { data: 'ni' }));
        expect(field.value).toBe('\u4f60');
    });

    it('lets a text be made shorter that does not fit', async () => {
        const { field } = await setup('int', 'ab1');

        field.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward', cancelable: true }));
        field.value = 'ab';
        field.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
        expect(field.value).toBe('ab');
    });

    it('lets everything in without a pattern', async () => {
        const { put } = await setup(null);

        expect(await put('a-1 ')).toBe('a-1 ');
    });

    it('only makes the control invalid where that is asked for, also when the pattern changes', async () => {
        const { fixture, host, put } = await setup('int', '', true);

        expect(await put('1a')).toBe('1a');
        expect(host.model().errors).toEqual({ validatePattern: false });
        host.pattern.set('alphanum');
        await fixture.whenStable();
        expect(host.model().errors).toBeNull();
    });
});
