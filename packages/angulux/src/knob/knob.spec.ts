import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Knob } from './knob';

@Component({
    imports: [FormsModule, Knob],
    template: `<agl-knob ariaLabel="Volume" [(ngModel)]="value" [min]="min()" [max]="max()" [step]="step()" [readonly]="readonly()" [disabled]="disabled()" valueTemplate="{value} dB" (onChange)="changes.push($event)" />`
})
class Host {
    value = signal<number | null>(50);
    min = signal(0);
    max = signal(100);
    step = signal(1);
    readonly = signal(false);
    disabled = signal(false);
    changes: number[] = [];
}

@Component({
    imports: [ReactiveFormsModule, Knob],
    template: `<agl-knob [formControl]="control" />`
})
class FormHost {
    control = new FormControl<number | null>(null);
}

describe('Knob', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        await fixture.whenStable();
        const dial: SVGElement = fixture.nativeElement.querySelector('svg');
        const key = async (key: string) => {
            dial.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
            await fixture.whenStable();

            return fixture.componentInstance.value();
        };
        /** The pointer at a place on the dial, seen from its middle. */
        const point = async (type: string, x: number, y: number) => {
            const { left, top, width, height } = dial.getBoundingClientRect();

            dial.dispatchEvent(new PointerEvent(type, { clientX: left + width / 2 + x, clientY: top + height / 2 + y, pointerId: 1 }));
            await fixture.whenStable();

            return fixture.componentInstance.value();
        };
        spyOn(dial, 'setPointerCapture');

        return { fixture, host: fixture.componentInstance, dial, key, point, read: (...names: string[]) => names.map((name) => dial.getAttribute(name)) };
    }

    it('is a slider with a name, a value and its text', async () => {
        const { dial, read } = await setup();

        expect(read('role', 'aria-label', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'tabindex')).toEqual(['slider', 'Volume', '0', '100', '50', '50 dB', '0']);
        expect(dial.querySelector('text')?.textContent).toBe('50 dB');
    });

    it('goes by its step with the keys, and not over its ends', async () => {
        const { host, key } = await setup((host) => host.step.set(5));

        expect(await key('ArrowUp')).toBe(55);
        expect(await key('ArrowLeft')).toBe(50);
        expect(await key('PageUp')).toBe(100);
        expect(await key('ArrowRight')).toBe(100);
        expect(await key('Home')).toBe(0);
        expect(await key('ArrowDown')).toBe(0);
        expect(await key('End')).toBe(100);
        expect(host.changes).toEqual([55, 50, 100, 0, 100]);
    });

    it('writes small steps with as many digits as they have', async () => {
        const { key } = await setup((host) => {
            host.max.set(1);
            host.step.set(0.1);
            host.value.set(0.2);
        });

        expect(await key('ArrowUp')).toBe(0.3);
        expect(await key('ArrowUp')).toBe(0.4);
    });

    it('follows the pointer around the dial, also outside of it', async () => {
        const { dial, point } = await setup();

        expect(await point('pointerdown', 0, -40)).toBe(50);
        expect(document.activeElement).toBe(dial);
        expect(await point('pointermove', 40, 0)).toBe(80);
        expect(await point('pointermove', -400, 0)).toBe(20);
        // Between the two ends there is no value.
        expect(await point('pointermove', 0, 40)).toBe(20);
        dial.dispatchEvent(new PointerEvent('lostpointercapture'));
        expect(await point('pointermove', 40, 0)).toBe(20);
    });

    it('fills the dial from zero, wherever that is', async () => {
        const { fixture, host, dial } = await setup((host) => {
            host.min.set(-50);
            host.max.set(50);
            host.value.set(0);
        });
        const path = () => dial.querySelector('path.p-knob-value')?.getAttribute('d') ?? '';

        expect(path()).toMatch(/^M 50 10 A 40 40 0 0 1 50 10$/);
        host.value.set(-50);
        await fixture.whenStable();
        await fixture.whenStable();
        expect(path()).toMatch(/^M 50 10 A 40 40 0 0 0 (30|29\.9)/);
        host.min.set(-90);
        host.max.set(-10);
        host.value.set(-90);
        await fixture.whenStable();
        await fixture.whenStable();
        expect(path()).not.toContain('NaN');
    });

    it('does not change when it is only to be read, or out of use', async () => {
        const { fixture, host, key, point, read } = await setup((host) => host.readonly.set(true));

        expect(await key('ArrowUp')).toBe(50);
        expect(await point('pointerdown', 40, 0)).toBe(50);
        expect(read('aria-readonly', 'tabindex')).toEqual(['true', '0']);
        host.readonly.set(false);
        host.disabled.set(true);
        await fixture.whenStable();
        expect(await key('ArrowUp')).toBe(50);
        expect(await point('pointerdown', 40, 0)).toBe(50);
        expect(read('aria-disabled', 'tabindex')).toEqual(['true', null]);
    });

    it('tells a form that it was visited, and stands at its lowest without a value', async () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(FormHost);
        await fixture.whenStable();
        const dial: SVGElement = fixture.nativeElement.querySelector('svg');

        expect(dial.getAttribute('aria-valuenow')).toBe('0');
        dial.dispatchEvent(new FocusEvent('blur'));
        expect(fixture.componentInstance.control.touched).toBeTrue();
        fixture.componentInstance.control.disable();
        await fixture.whenStable();
        expect(dial.getAttribute('aria-disabled')).toBe('true');
    });
});
