import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ClassNames, PClassValue } from './classnames';

@Component({
    imports: [ClassNames],
    template: `<div class="mine" [class.on]="on()" [aglClass]="value()"></div>`
})
class Host {
    value = signal<PClassValue>('a b');
    on = signal(true);
}

describe('ClassNames', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();
        const classes = async (value: PClassValue) => {
            fixture.componentInstance.value.set(value);
            await fixture.whenStable();

            return [...fixture.nativeElement.firstElementChild.classList].sort().join(' ');
        };

        return { fixture, classes };
    }

    it('takes strings, arrays and objects, mixed and nested', async () => {
        const { classes } = await setup();

        expect(await classes('a b')).toBe('a b mine on');
        expect(await classes(['a', { b: true, c: false }, ['d', ['e']]])).toBe('a b d e mine on');
        expect(await classes({ a: 1, b: 0, c: null, d: 'yes' })).toBe('a d mine on');
    });

    it('takes back what it gave, and nothing of anybody else', async () => {
        const { fixture, classes } = await setup();

        await classes(['a', 'b']);
        expect(await classes(undefined)).toBe('mine on');
        fixture.componentInstance.on.set(false);
        expect(await classes(false)).toBe('mine');
    });
});
