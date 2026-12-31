import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Panel } from '@anguless/angulux/panel';
import { waitUntil } from '../spec-helpers';
import { BlockUI } from './blockui';

@Component({
    imports: [BlockUI, Panel],
    template: `
        <agl-panel #panel header="Orders"><input class="field" /></agl-panel>
        @if (there()) {
            <agl-blockui class="part" [target]="panel" [blocked]="part()"><b>Saving</b></agl-blockui>
        }
        <agl-blockui class="page" [blocked]="page()"><ng-template #content>Please wait</ng-template></agl-blockui>
    `
})
class Host {
    there = signal(true);
    part = signal(false);
    page = signal(false);
}

describe('BlockUI', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        const [panel, part, page] = ['agl-panel', '.part', '.page'].map((selector) => fixture.nativeElement.querySelector(selector) as HTMLElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const mask = (name: string) => document.querySelector(name) as HTMLElement;
        const gone = (element: HTMLElement) => waitUntil(() => element.style.display === 'none', fixture);

        return { fixture, host: fixture.componentInstance, panel: panel ?? mask('agl-panel'), part, page, mask, gone };
    }

    it('is not drawn while nothing is blocked', async () => {
        const { mask } = await setup();

        expect(getComputedStyle(mask('.part')).display).toBe('none');
        expect(getComputedStyle(mask('.page')).display).toBe('none');
    });

    it('covers a component, which takes no focus until the mask is gone', async () => {
        const { fixture, host, panel, mask, gone } = await setup();
        const field = panel.querySelector('.field') as HTMLElement;

        field.focus();
        host.part.set(true);
        await fixture.whenStable();
        expect(mask('.part').parentElement).toBe(panel);
        expect(mask('.part').style.display).toBe('flex');
        expect(panel.getAttribute('aria-busy')).toBe('true');
        expect(field.closest('[inert]')).not.toBeNull();
        field.blur();

        host.part.set(false);
        await fixture.whenStable();
        expect(field.closest('[inert]')).toBeNull();
        expect(document.activeElement).toBe(field);
        await gone(mask('.part'));
        expect(mask('.part').style.display).toBe('none');
        expect(panel.hasAttribute('aria-busy')).toBeFalse();
        expect([panel.style.position, panel.style.isolation]).toEqual(['', '']);
    });

    it('covers the page, which does not scroll until the mask is gone', async () => {
        const { fixture, host, mask, gone } = await setup();
        const page = mask('.page');

        host.page.set(true);
        await fixture.whenStable();
        expect(page.parentElement).toBe(document.body);
        expect(page.textContent?.trim()).toBe('Please wait');
        expect((fixture.nativeElement as HTMLElement).inert).toBeTrue();
        expect(document.body.classList).toContain('p-overflow-hidden');

        host.page.set(false);
        await fixture.whenStable();
        expect((fixture.nativeElement as HTMLElement).inert).toBeFalse();
        await gone(page);
        expect(page.isConnected).toBeFalse();
        expect(document.body.classList).not.toContain('p-overflow-hidden');
    });

    it('stays when it is asked for again while it fades', async () => {
        const { fixture, host, panel, mask } = await setup();

        host.part.set(true);
        await fixture.whenStable();
        host.part.set(false);
        await fixture.whenStable();
        host.part.set(true);
        await fixture.whenStable();
        mask('.part').dispatchEvent(new AnimationEvent('animationend'));
        await fixture.whenStable();
        expect(mask('.part').style.display).toBe('flex');
        expect(panel.querySelector('.field')?.closest('[inert]')).not.toBeNull();
    });

    it('blocks from the start where that is asked for', async () => {
        const { panel, mask } = await setup((host) => host.part.set(true));

        expect(mask('.part').parentElement).toBe(panel);
    });

    it('gives the component back when it is taken away while it blocks', async () => {
        const { fixture, host, panel } = await setup();

        host.part.set(true);
        await fixture.whenStable();
        host.there.set(false);
        await fixture.whenStable();
        expect(panel.querySelector('.part')).toBeNull();
        expect(panel.querySelector('[inert]')).toBeNull();
        expect(panel.hasAttribute('aria-busy')).toBeFalse();
        expect(panel.style.position).toBe('');
    });

    it('leaves inert what the application made inert', async () => {
        const { fixture, host, panel } = await setup();
        const own = panel.firstElementChild as HTMLElement;

        own.inert = true;
        host.part.set(true);
        await fixture.whenStable();
        host.part.set(false);
        await fixture.whenStable();
        expect(own.inert).toBeTrue();
    });
});
