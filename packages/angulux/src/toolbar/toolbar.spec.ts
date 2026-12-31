import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Toolbar } from './toolbar';

@Component({
    imports: [Toolbar],
    template: `
        <agl-toolbar aria-label="Text" [ariaLabelledBy]="name()" [styleClass]="styleClass()" [pt]="{ root: { 'data-test': 'root' }, start: 'my-start' }">
            <span class="own">Own</span>
            <ng-template #start>Start</ng-template>
            <ng-template #end>End</ng-template>
            @if (center()) {
                <ng-template #center>Center</ng-template>
            }
        </agl-toolbar>
    `
})
class Host {
    name = signal<string | undefined>(undefined);
    styleClass = signal<string | undefined>('mine');
    center = signal(true);
    toolbar = viewChild.required(Toolbar);
}

describe('Toolbar', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();
        const bar: HTMLElement = fixture.nativeElement.querySelector('agl-toolbar');
        const parts = () => ([...bar.querySelectorAll('div')] as HTMLElement[]).map((part) => [part.dataset['pcSection'], part.textContent?.trim()]);

        return { fixture, bar, parts };
    }

    it('is a toolbar with a name', async () => {
        const { fixture, bar } = await setup();

        expect(bar.getAttribute('role')).toBe('toolbar');
        expect(bar.getAttribute('aria-label')).toBe('Text');
        expect(bar.hasAttribute('aria-labelledby')).toBeFalse();

        fixture.componentInstance.name.set('heading');
        await fixture.whenStable();
        expect(bar.getAttribute('aria-labelledby')).toBe('heading');
    });

    it('draws a part for each template there is, in their order, after its own content', async () => {
        const { fixture, bar, parts } = await setup();

        expect(bar.firstElementChild?.className).toBe('own');
        expect(parts()).toEqual([
            ['start', 'Start'],
            ['center', 'Center'],
            ['end', 'End']
        ]);

        fixture.componentInstance.center.set(false);
        await fixture.whenStable();
        expect(parts().map(([name]) => name)).toEqual(['start', 'end']);
    });

    it('is covered whole by a BlockUI', async () => {
        const { fixture, bar } = await setup();

        expect(fixture.componentInstance.toolbar().getBlockableElement()).toBe(bar);
    });

    it('takes classes and attributes for its parts', async () => {
        const { bar } = await setup();

        expect([...bar.classList].sort()).toEqual(['mine', 'p-component', 'p-toolbar']);
        expect(bar.dataset['test']).toBe('root');
        expect(bar.querySelector('div')?.className).toBe('p-toolbar-start my-start');
    });
});
