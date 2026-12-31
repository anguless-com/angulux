import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { waitUntil } from '../spec-helpers';
import { StyleClass } from './styleclass';

@Component({
    imports: [StyleClass],
    styles: `
        @keyframes spec-fade {
            from {
                opacity: 0;
            }
        }
        .hidden {
            display: none;
        }
        .fade {
            animation: spec-fade 40ms;
        }
        .none {
            animation: none;
        }
    `,
    template: `
        <button
            type="button"
            class="press"
            [aglStyleClass]="selector()"
            [toggleClass]="toggleClass()"
            enterFromClass="hidden"
            [enterActiveClass]="active()"
            [leaveActiveClass]="active()"
            leaveToClass="hidden"
            hideOnOutsideClick
            hideOnEscape
            [hideOnResize]="!!watched()"
            [resizeSelector]="watched()"
        >
            <span class="icon">Menu</span>
        </button>
        <div class="menu hidden" [style.position]="position()"><input class="field" /></div>
        <div class="watched" [style.width.px]="width()">Outside</div>
    `
})
class Host {
    selector = signal('@next');
    toggleClass = signal<string | undefined>(undefined);
    active = signal<string | undefined>(undefined);
    position = signal('absolute');
    watched = signal<string | undefined>(undefined);
    width = signal(100);
}

describe('StyleClass', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const find = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
        const menu = find('.menu');

        return { fixture, host: fixture.componentInstance, find, menu, press: () => find('.icon').click(), shown: () => !menu.classList.contains('hidden') };
    }

    it('shows the element that is named, and hides it', async () => {
        for (const position of ['absolute', 'fixed', 'static']) {
            const { press, shown } = await setup((host) => host.position.set(position));

            press();
            expect(shown()).withContext(position).toBeTrue();
            press();
            expect(shown()).withContext(position).toBeFalse();
            TestBed.resetTestingModule();
        }
    });

    it('has a class for as long as the animation runs', async () => {
        const { fixture, menu, press, shown } = await setup((host) => host.active.set('fade'));

        press();
        expect(menu.classList).toContain('fade');
        await waitUntil(() => !menu.classList.contains('fade'), fixture);
        expect(shown()).toBeTrue();
        press();
        expect(menu.classList).toContain('fade');
        await waitUntil(() => !shown(), fixture);
        expect(menu.className).toBe('menu hidden');
    });

    it('answers each press, also while it moves and where nothing moves', async () => {
        for (const active of ['fade', 'none']) {
            const { fixture, menu, press, shown } = await setup((host) => host.active.set(active));

            press();
            press();
            await waitUntil(() => !shown(), fixture);
            expect(menu.className).withContext(active).toBe('menu hidden');
            press();
            await waitUntil(() => !menu.classList.contains(active), fixture);
            expect(menu.className).withContext(active).toBe('menu');
            TestBed.resetTestingModule();
        }
    });

    it('is hidden by a click outside, and not by one inside', async () => {
        const { find, press, shown } = await setup();

        press();
        find('.field').click();
        expect(shown()).toBeTrue();
        find('.watched').click();
        expect(shown()).toBeFalse();
    });

    it('is hidden by Escape, and focus goes back to the button', async () => {
        const { find, press, shown } = await setup();

        press();
        find('.field').focus();
        find('.field').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(shown()).toBeFalse();
        expect(document.activeElement).toBe(find('.press'));
    });

    it('stays where it is part of the page', async () => {
        const { find, press, shown } = await setup((host) => host.position.set('static'));

        press();
        find('.watched').click();
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(shown()).toBeTrue();
    });

    it('is hidden when what it watches changes its size', async () => {
        const { fixture, host, press, shown } = await setup((host) => host.watched.set('.watched'));

        press();
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        expect(shown()).toBeTrue();
        host.width.set(150);
        await waitUntil(() => !shown(), fixture);
        expect(shown()).toBeFalse();
    });

    it('puts a class on the element and takes it back', async () => {
        const { menu, press } = await setup((host) => host.toggleClass.set('one two'));

        press();
        expect(menu.className).toBe('menu hidden one two');
        press();
        expect(menu.className).toBe('menu hidden');
    });

    it('does nothing where there is no such element', async () => {
        const { press } = await setup((host) => host.selector.set('#nobody'));

        expect(press).not.toThrow();
    });
});
