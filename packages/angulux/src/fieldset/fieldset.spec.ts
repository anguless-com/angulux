import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FieldsetAfterToggleEvent, FieldsetBeforeToggleEvent } from '@anguless/angulux/types/fieldset';
import { settled } from '../spec-helpers';
import { Fieldset } from './fieldset';

@Component({
    imports: [Fieldset],
    template: `
        <form (submit)="submitted.set(true); $event.preventDefault()">
            <agl-fieldset [legend]="legend()" [toggleable]="toggleable()" [(collapsed)]="collapsed" (onBeforeToggle)="log.push(['before', $event])" (onAfterToggle)="log.push(['after', $event])" styleClass="mine" [style]="{ width: '300px' }" [pt]="{ root: { 'data-test': 'root' } }">
                @if (header()) {
                    <ng-template #header><b>Written header</b></ng-template>
                }
                @if (icons()) {
                    <ng-template #expandicon>open</ng-template>
                    <ng-template #collapseicon>close</ng-template>
                }
                <input class="first" tabindex="3" />
                <ng-template #content><p>From a template</p></ng-template>
            </agl-fieldset>
        </form>
    `
})
class Host {
    legend = signal<string | undefined>('Address');
    toggleable = signal(true);
    collapsed = signal(false);
    header = signal(false);
    icons = signal(false);
    submitted = signal(false);
    log: [string, FieldsetBeforeToggleEvent | FieldsetAfterToggleEvent][] = [];
    fieldset = viewChild.required(Fieldset);
}

describe('Fieldset', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const box: HTMLFieldSetElement = fixture.nativeElement.querySelector('fieldset');

        return { fixture, host: fixture.componentInstance, box, button: () => box.querySelector('button') as HTMLButtonElement, content: box.querySelector('[id$=_content]') as HTMLElement };
    }

    it('is a fieldset whose legend names it', async () => {
        const { box, button } = await setup((host) => host.toggleable.set(false));

        expect(box.firstElementChild?.tagName).toBe('LEGEND');
        expect(box.firstElementChild?.textContent?.trim()).toBe('Address');
        expect(button()).toBeNull();
        expect(box.querySelector('[role=region]')).toBeNull();
        expect(box.textContent).toContain('From a template');
    });

    it('has no legend when nothing is written for one', async () => {
        const { box } = await setup((host) => {
            host.toggleable.set(false);
            host.legend.set(undefined);
        });

        expect(box.querySelector('legend')).toBeNull();
    });

    it('closes and opens with its button, which submits no form', async () => {
        const { fixture, host, button, content } = await setup();

        expect(button().getAttribute('aria-controls')).toBe(content.id);
        expect(button().getAttribute('aria-expanded')).toBe('true');

        button().click();
        await settled(fixture);
        expect(host.collapsed()).toBeTrue();
        expect(button().getAttribute('aria-expanded')).toBe('false');
        expect(getComputedStyle(content).display).toBe('none');

        button().click();
        await settled(fixture);
        expect(host.collapsed()).toBeFalse();
        expect(getComputedStyle(content).display).not.toBe('none');
        expect(host.submitted()).toBeFalse();
        expect(host.log.map(([name, { collapsed }]) => [name, collapsed])).toEqual([
            ['before', false],
            ['after', true],
            ['before', true],
            ['after', false]
        ]);
    });

    it('leaves the place of a field in the order of Tab as the application wrote it', async () => {
        const { fixture, box, button } = await setup();
        const field = box.querySelector('.first') as HTMLElement;

        for (let times = 0; times < 2; times++) {
            button().click();
            await settled(fixture);
            expect(field.getAttribute('tabindex')).toBe('3');
        }
    });

    it('does not close and open for as long as a key is held', async () => {
        const { button } = await setup();
        const [first, held] = [false, true].map((repeat) => new KeyboardEvent('keydown', { key: 'Enter', repeat, cancelable: true }));

        button().dispatchEvent(first);
        button().dispatchEvent(held);
        expect([first.defaultPrevented, held.defaultPrevented]).toEqual([false, true]);
    });

    it('shows its content when it is collapsed and has no button', async () => {
        const { content } = await setup((host) => {
            host.toggleable.set(false);
            host.collapsed.set(true);
        });

        expect(getComputedStyle(content).display).not.toBe('none');
    });

    it('calls the button by the header that is written, and by a word where there is none', async () => {
        const { fixture, host, button } = await setup((host) => {
            host.legend.set(undefined);
            host.header.set(true);
        });

        expect(button().textContent?.trim()).toBe('Written header');
        expect(button().hasAttribute('aria-label')).toBeFalse();

        host.header.set(false);
        await fixture.whenStable();
        expect(button().getAttribute('aria-label')).toBeTruthy();
    });

    it('draws the icons of the application', async () => {
        const { fixture, button } = await setup((host) => host.icons.set(true));
        const icon = () => button().querySelector('[aria-hidden=true]')?.textContent?.trim();

        expect(icon()).toBe('close');
        button().click();
        await fixture.whenStable();
        expect(icon()).toBe('open');
    });

    it('takes class, style and attributes on the fieldset, which a BlockUI covers', async () => {
        const { host, box } = await setup();

        expect(box.classList).toContain('mine');
        expect(box.style.width).toBe('300px');
        expect(box.dataset['test']).toBe('root');
        expect(host.fieldset().getBlockableElement()).toBe(box);
    });
});
