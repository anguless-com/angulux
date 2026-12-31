import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { waitUntil } from '../spec-helpers';
import { InputMask, InputMaskDirective } from './inputmask';
import { Mask } from './mask';

@Component({
    imports: [InputMask, InputMaskDirective, ReactiveFormsModule],
    template: `
        <label for="phone">Phone</label>
        <agl-inputmask
            inputId="phone"
            [mask]="mask()"
            [unmask]="unmask()"
            [autoClear]="autoClear()"
            [showClear]="true"
            [formControl]="control"
            (onComplete)="log.push('complete')"
            (onClear)="log.push('clear')"
            (onKeydown)="log.push('key')"
        />
        <input class="plain" aria-label="Date" aglInputMask="99/99" (onUnmaskedChange)="log.push($event)" (onComplete)="log.push('complete')" />
    `
})
class Host {
    log: string[] = [];
    mask = signal('(999) 999-9999');
    unmask = signal(false);
    autoClear = signal(true);
    control = new FormControl<string | null>(null);
}

describe('InputMask', () => {
    describe('its mask', () => {
        const mask = (text: string) => new Mask(text, '_', '[A-Za-z]');

        it('takes a value with its characters or without', () => {
            const phone = mask('(999) 999-9999');

            phone.set('(123) 456-7890');
            expect(phone.typed).toBe('1234567890');
            phone.set('1234567890');
            expect(phone.value).toBe('(123) 456-7890');
        });

        it('tells a digit of its own from one that was typed', () => {
            const code = mask('+1 999');

            code.set('+1 234');
            expect(code.typed).toBe('234');
            code.set('123');
            expect(code.typed).toBe('123');
        });

        it('may be left empty after a question mark', () => {
            const phone = mask('999-999? x99');

            phone.set('123456');
            expect(phone.complete).toBeTrue();
            expect(phone.value).toBe('123-456');
            phone.set('1234567');
            expect(phone.value).toBe('123-456 x7');
        });

        it('knows letters, digits and either', () => {
            const code = mask('a*-99');

            code.set('x7-12');
            expect(code.value).toBe('x7-12');
            code.set('77-12');
            expect(code.typed).not.toContain('77');
            expect(code.numeric).toBeFalse();
            expect(mask('99/99').numeric).toBeTrue();
        });
    });

    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const field = (selector = 'agl-inputmask input') => fixture.nativeElement.querySelector(selector) as HTMLInputElement;
        // Focus, and the caret where it belongs: the field puts it there after the browser has.
        const enter = async (input = field()) => {
            input.focus();
            await waitUntil(() => input.value !== '', fixture);
        };
        const send = async (inputType: string, data: string | null = null, input = field()) => {
            input.dispatchEvent(new InputEvent('beforeinput', { inputType, data, bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };
        const type = async (text: string, input = field()) => {
            for (const char of text) await send('insertText', char, input);
        };

        return { fixture, host, field, enter, send, type };
    }

    afterEach(() => document.querySelectorAll('[id^="root"]').forEach((root) => root.remove()));

    it('shows the mask when it gets the focus, and puts what is typed in its places', async () => {
        const { host, field, enter, type } = await setup();

        expect(field().value).toBe('');
        expect(field().getAttribute('inputmode')).toBe('numeric');
        await enter();
        expect(field().value).toBe('(___) ___-____');
        expect(field().selectionStart).toBe(1);
        await type('12x3');
        expect(field().value).toBe('(123) ___-____');
        expect(field().selectionStart).toBe(6);
        await type('4567890');
        expect(host.control.value).toBe('(123) 456-7890');
        expect(host.log).toEqual(['complete']);
    });

    it('leaves the caret after what was typed at once, as a scanner does', async () => {
        const { field, fixture } = await setup();
        const input = field();
        const clock = jasmine.clock().install();

        try {
            input.focus();
            for (const data of '0912345678') input.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data, bubbles: true, cancelable: true }));
            const value = input.value;

            expect(value).toMatch(/\d/);
            clock.tick(100);
            expect(input.value).toBe(value);
        } finally {
            clock.uninstall();
        }
        await fixture.whenStable();
        expect([input.selectionStart, input.selectionEnd]).toEqual([input.value.length, input.value.length]);
    });

    it('takes out what is not complete when it is left, unless it is to stay', async () => {
        const { fixture, host, field, enter, type } = await setup();

        await enter();
        await type('123');
        field().blur();
        expect(field().value).toBe('');
        expect(host.control.value).toBe('');

        host.autoClear.set(false);
        await fixture.whenStable();
        await enter();
        await type('123');
        field().blur();
        expect(field().value).toBe('(123) ___-____');
    });

    it('takes characters out, and moves what is after them up', async () => {
        const { host, field, enter, send } = await setup((host) => host.control.setValue('(123) 456-7890'));

        await enter();
        field().setSelectionRange(6, 6);
        await send('deleteContentBackward');
        expect(field().value).toBe('(124) 567-890_');
        expect(field().selectionStart).toBe(3);
        await send('deleteContentForward');
        expect(field().value).toBe('(125) 678-90__');
        field().select();
        await send('deleteContentBackward');
        expect(field().value).toBe('(___) ___-____');
        expect(host.control.value).toBe('(___) ___-____');
    });

    it('takes a value that is pasted', async () => {
        const { host, field, enter, send } = await setup();

        await enter();
        await send('insertFromPaste', '(987) 654-3210');
        expect(host.control.value).toBe('(987) 654-3210');
        field().select();
        await send('insertFromPaste', '555 123 4567');
        expect(host.control.value).toBe('(555) 123-4567');
    });

    it('puts right what a phone or the browser wrote without asking', async () => {
        const { fixture, host, field, enter } = await setup();

        await enter();
        field().value = '(1___) ___-____';
        field().setSelectionRange(2, 2);
        field().dispatchEvent(new InputEvent('input', { inputType: 'insertCompositionText', data: '1', bubbles: true }));
        await fixture.whenStable();
        expect(field().value).toBe('(1__) ___-____');
        field().value = '1234567890';
        field().dispatchEvent(new Event('input', { bubbles: true }));
        await fixture.whenStable();
        expect(host.control.value).toBe('(123) 456-7890');
    });

    it('goes back to what it was with Escape', async () => {
        const { host, field, enter, type } = await setup((host) => host.control.setValue('(123) 456-7890'));
        const outside = jasmine.createSpy();

        document.addEventListener('keydown', outside);
        await enter();
        field().select();
        await type('9');
        expect(field().value).toBe('(9__) ___-____');
        field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(field().value).toBe('(123) 456-7890');
        expect(host.control.value).toBe('(123) 456-7890');
        expect(outside).not.toHaveBeenCalled();
        // With nothing to go back to the key is for whatever the field is in.
        field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(outside).toHaveBeenCalledTimes(1);
        document.removeEventListener('keydown', outside);
    });

    it('gives only what was typed, and is emptied with its button', async () => {
        const { fixture, host, field, enter, type } = await setup((host) => host.unmask.set(true));

        await enter();
        await type('1234567890');
        expect(host.control.value).toBe('1234567890');

        const button = fixture.nativeElement.querySelector('agl-inputmask button') as HTMLButtonElement;

        expect(button.getAttribute('aria-label')).toBeTruthy();
        button.click();
        await fixture.whenStable();
        expect(host.control.value).toBeNull();
        expect(host.log).toContain('clear');
        expect(document.activeElement).toBe(field());
        expect(fixture.nativeElement.querySelector('agl-inputmask button')).toBeNull();
    });

    it('writes its value in another mask, and cannot be typed into when it is disabled', async () => {
        const { fixture, host, field, send } = await setup((host) => host.control.setValue('1234567890'));

        expect(field().value).toBe('(123) 456-7890');
        host.mask.set('999.999.9999');
        await fixture.whenStable();
        expect(field().value).toBe('123.456.7890');
        host.control.disable();
        await fixture.whenStable();
        expect(field().disabled).toBeTrue();
        await send('insertText', '9');
        expect(field().value).toBe('123.456.7890');
    });

    it('is put on a field of its own as a directive', async () => {
        const { host, field, enter, type } = await setup();
        const plain = field('input.plain');

        await enter(plain);
        await type('1231', plain);
        expect(plain.value).toBe('12/31');
        expect(host.log).toEqual(['1', '12', '123', '1231', 'complete']);
    });
});
