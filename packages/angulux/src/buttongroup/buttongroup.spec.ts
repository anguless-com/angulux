import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonModule } from '@anguless/angulux/button';
import { ButtonGroup } from './buttongroup';

@Component({
    imports: [ButtonModule, ButtonGroup],
    template: `
        <agl-buttongroup aria-label="Order" class="mine">
            <agl-button label="Save" />
            <button type="button" aglButton>Copy</button>
            <agl-button label="Delete" />
        </agl-buttongroup>
        <agl-button-group><agl-button label="Alone" /></agl-button-group>
    `
})
class Host {}

describe('ButtonGroup', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();

        return fixture.nativeElement as HTMLElement;
    }

    it('is a group with the name the application gives it', async () => {
        const group = (await setup()).querySelector('agl-buttongroup') as HTMLElement;

        expect(group.getAttribute('role')).toBe('group');
        expect(group.getAttribute('aria-label')).toBe('Order');
        expect(group.className).toBe('mine p-buttongroup p-component');
    });

    it('is round only at its two ends, for a button of each kind', async () => {
        const element = await setup();
        element.style.setProperty('--p-button-border-radius', '6px');
        const corners = [...element.querySelectorAll('button')].map((button) => {
            const style = getComputedStyle(button);

            return [style.borderStartStartRadius, style.borderStartEndRadius].map((radius) => radius !== '0px');
        });

        expect(corners).toEqual([
            [true, false],
            [false, false],
            [false, true],
            [true, true]
        ]);
    });
});
