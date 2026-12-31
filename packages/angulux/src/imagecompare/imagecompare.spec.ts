import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ImageCompare } from './imagecompare';

@Component({
    imports: [ImageCompare],
    template: `
        <agl-imagecompare class="mine" ariaLabel="Before and after" tabindex="-1" [pt]="{ root: { 'data-test': 'root' }, slider: 'my-slider' }">
            <ng-template #left><img class="under" alt="Before" /></ng-template>
            <ng-template #right><img class="over" alt="After" /></ng-template>
        </agl-imagecompare>
    `
})
class Host {}

describe('ImageCompare', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const element: HTMLElement = fixture.nativeElement.querySelector('agl-imagecompare');
        const slider = element.querySelector('input') as HTMLInputElement;
        const move = async (value: string) => {
            slider.value = value;
            slider.dispatchEvent(new Event('input'));
            await fixture.whenStable();
        };

        return { element, slider, move, clip: () => getComputedStyle(element.querySelector('.over') as HTMLElement).clipPath };
    }

    it('shows half of the image on top, and as much of it as the handle says', async () => {
        const { move, clip } = await setup();

        expect(clip()).toBe('polygon(0px 0px, 50% 0px, 50% 100%, 0px 100%)');
        await move('80');
        expect(clip()).toBe('polygon(0px 0px, 80% 0px, 80% 100%, 0px 100%)');
    });

    it('shows it from the right where text runs that way, also when that changes later', async () => {
        const { element, move, clip } = await setup();

        await move('80');
        element.dir = 'rtl';
        expect(clip()).toBe('polygon(20% 0px, 100% 0px, 100% 100%, 20% 100%)');
    });

    it('has one stop for Tab, the handle, with its name and its value', async () => {
        const { element, slider, move } = await setup();

        await move('30');
        expect([slider.type, slider.getAttribute('aria-label'), slider.getAttribute('aria-valuetext'), slider.tabIndex]).toEqual(['range', 'Before and after', '30%', -1]);
        expect(element.hasAttribute('aria-label')).toBeFalse();
        expect(element.hasAttribute('tabindex')).toBeTrue();
    });

    it('takes classes and attributes for its parts', async () => {
        const { element, slider } = await setup();

        expect(element.className).toBe('mine p-imagecompare');
        expect(element.dataset['test']).toBe('root');
        expect(slider.className).toBe('p-imagecompare-slider my-slider');
    });
});
