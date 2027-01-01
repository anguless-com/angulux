import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputOtp, type InputOtpChangeEvent } from './inputotp';

@Component({
    imports: [FormsModule, InputOtp],
    template: `
        <agl-inputotp aria-label="Code" [(ngModel)]="value" [length]="length()" [integerOnly]="integerOnly()" [mask]="mask()" [readonly]="readonly()" [disabled]="disabled()" (onChange)="changed($event)">
            @if (template()) {
                <ng-template #input let-token let-events="events" let-index="index">
                    <input class="own" [value]="token" [attr.data-index]="index" (input)="events.input($event)" (keydown)="events.keydown($event)" (focus)="events.focus($event)" (blur)="events.blur($event)" (paste)="events.paste($event)" />
                </ng-template>
            }
        </agl-inputotp>
    `
})
class Host {
    value = signal<string | number | null>(null);
    length = signal(4);
    integerOnly = signal(false);
    mask = signal(false);
    readonly = signal(false);
    disabled = signal(false);
    template = signal(false);
    changes: string[] = [];

    changed(event: InputOtpChangeEvent) {
        this.changes.push(event.value);
    }
}

@Component({
    imports: [ReactiveFormsModule, InputOtp],
    template: `<agl-inputotp [formControl]="control" />`
})
class FormHost {
    control = new FormControl('', Validators.required);
}

describe('InputOtp', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        await fixture.whenStable();
        const group: HTMLElement = fixture.nativeElement.querySelector('agl-inputotp');
        const fields = () => [...group.querySelectorAll('input')];
        const texts = () => fields().map((field) => field.value);
        const at = () => fields().indexOf(document.activeElement as HTMLInputElement);
        /** What a browser does with text that is typed into the field that is in use. */
        const type = async (text: string, inputType = 'insertText') => {
            const field = document.activeElement as HTMLInputElement;

            field.value = text;
            field.dispatchEvent(new InputEvent('input', { data: text, inputType, bubbles: true }));
            await fixture.whenStable();
        };
        const key = (key: string) => {
            const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });

            document.activeElement?.dispatchEvent(event);

            return event.defaultPrevented;
        };
        const paste = async (text: string) => {
            const clipboardData = new DataTransfer();

            clipboardData.setData('text', text);
            document.activeElement?.dispatchEvent(new ClipboardEvent('paste', { clipboardData, cancelable: true, bubbles: true }));
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, group, fields, texts, at, type, key, paste };
    }

    it('is a named group of fields, each with its place, the first one ready for a code from a message', async () => {
        const { group, fields } = await setup();

        expect(group.getAttribute('role')).toBe('group');
        expect(fields().map((field) => field.getAttribute('aria-label'))).toEqual(['1 / 4', '2 / 4', '3 / 4', '4 / 4']);
        expect(fields().map((field) => field.autocomplete)).toEqual(['one-time-code', 'off', 'off', 'off']);
    });

    it('goes on with each character, and back with each that is taken away', async () => {
        const { host, fields, at, type, key } = await setup();

        fields()[0].focus();
        for (const character of '12') await type(character);
        expect([at(), host.value()]).toEqual([2, '12']);

        expect(key('Backspace')).toBeTrue();
        expect(at()).toBe(1);
        await type('', 'deleteContentBackward');
        expect([at(), host.value()]).toEqual([0, '1']);
    });

    it('moves with the arrow keys, the way the text runs', async () => {
        const { group, fields, at, key } = await setup();

        fields()[1].focus();
        key('ArrowRight');
        expect(at()).toBe(2);
        key('ArrowLeft');
        expect(at()).toBe(1);
        group.dir = 'rtl';
        key('ArrowLeft');
        expect(at()).toBe(2);
    });

    it('leaves Tab, Enter and the shortcuts of the browser alone', async () => {
        const { fields, key } = await setup((host) => host.integerOnly.set(true));

        fields()[0].focus();
        expect(['Tab', 'Enter', 'Escape', 'Home', '5'].map(key)).toEqual([false, false, false, false, false]);
    });

    it('takes a code that is pasted into any field, without what stands between its characters, and no more of it than fits', async () => {
        const { host, fields, texts, at, paste } = await setup((host) => host.integerOnly.set(true));

        fields()[2].focus();
        await paste(' 12 3-456');
        expect([texts(), host.value(), at()]).toEqual([['1', '2', '3', '4'], '1234', 3]);
        await paste('abc');
        expect(host.value()).toBe('1234');
        await paste('98');
        expect([texts(), host.value(), at()]).toEqual([['9', '8', '', ''], '98', 2]);
    });

    it('takes a code that a phone writes into the first field', async () => {
        const { host, fields, texts, type } = await setup();

        fields()[0].focus();
        await type('9876', 'insertReplacementText');
        expect([texts(), host.value()]).toEqual([['9', '8', '7', '6'], '9876']);
        expect(host.changes).toEqual(['9876']);
    });

    it('lets only digits in where that is asked for', async () => {
        const { host, fields, texts, at, type } = await setup((host) => host.integerOnly.set(true));

        expect(fields()[0].inputMode).toBe('numeric');
        fields()[0].focus();
        await type('a');
        expect([texts()[0], at(), host.value()]).toEqual(['', 0, null]);
        await type('7');
        expect([texts()[0], at(), host.value()]).toEqual(['7', 1, '7']);
    });

    it('draws the value the application gives it, and nothing for none', async () => {
        const { fixture, host, texts } = await setup((host) => host.value.set(123456));

        expect(texts()).toEqual(['1', '2', '3', '4']);
        host.value.set(null);
        await fixture.whenStable();
        await fixture.whenStable();
        expect(texts()).toEqual(['', '', '', '']);
    });

    it('is hidden, only to be read or out of use', async () => {
        const { fixture, host, fields, paste } = await setup((host) => host.mask.set(true));

        expect(fields()[0].type).toBe('password');
        host.readonly.set(true);
        await fixture.whenStable();
        expect(fields()[0].readOnly).toBeTrue();
        fields()[0].focus();
        await paste('1234');
        expect(host.value()).toBeNull();
        host.disabled.set(true);
        await fixture.whenStable();
        expect(fields().every((field) => field.disabled)).toBeTrue();
    });

    it('works the same with fields of the application', async () => {
        const { host, fields, at, type } = await setup((host) => host.template.set(true));

        expect(fields().map((field) => field.dataset['index'])).toEqual(['1', '2', '3', '4']);
        fields()[0].focus();
        await type('5');
        expect([at(), host.value()]).toEqual([1, '5']);
    });

    it('tells a form that it was visited, and shows that the code is missing', async () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(FormHost);
        await fixture.whenStable();
        const field: HTMLInputElement = fixture.nativeElement.querySelector('input');

        field.dispatchEvent(new FocusEvent('blur'));
        await fixture.whenStable();
        expect(fixture.componentInstance.control.touched).toBeTrue();
        expect(field.getAttribute('aria-invalid')).toBe('true');
        expect(field.required).toBeTrue();
    });
});
