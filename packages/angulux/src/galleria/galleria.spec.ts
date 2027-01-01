import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { settled, waitUntil } from '../spec-helpers';
import { Galleria } from './galleria';

@Component({
    imports: [Galleria],
    template: `
        <button type="button" class="opener" (click)="visible.set(true)">Open</button>
        <div [dir]="dir()">
            <agl-galleria
                aria-label="Holiday"
                [value]="value()"
                [(activeIndex)]="index"
                [(visible)]="visible"
                [fullScreen]="fullScreen()"
                [circular]="circular()"
                [autoPlay]="autoPlay()"
                [transitionInterval]="20"
                [numVisible]="3"
                [showItemNavigators]="true"
                [showIndicators]="true"
            >
                <ng-template #item let-item><span class="shown">{{ item }}</span></ng-template>
                <ng-template #thumbnail let-item>{{ item }}</ng-template>
                <ng-template #caption let-item>About {{ item }}</ng-template>
            </agl-galleria>
        </div>
    `
})
class Host {
    dir = signal<'ltr' | 'rtl'>('ltr');
    value = signal<string[] | undefined>(['one', 'two', 'three', 'four', 'five']);
    index = signal(0);
    visible = signal(false);
    fullScreen = signal(false);
    circular = signal(false);
    autoPlay = signal(false);
    galleria = viewChild.required(Galleria);
}

describe('Galleria', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const all = (selector: string) => [...fixture.nativeElement.querySelectorAll(selector)] as HTMLElement[];
        const shown = () => all('span.shown')[0]?.textContent;
        const button = (name: string) => all('[class~=p-galleria-nav-button]')[name === 'back' ? 0 : 1];
        const click = async (element: HTMLElement) => {
            element.click();
            await fixture.whenStable();
        };
        const press = async (key: string) => {
            document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };

        return { fixture, host, all, shown, button, click, press };
    }

    it('shows an item, what is said about it, and the one after it', async () => {
        const { host, all, shown, button, click } = await setup();

        expect(shown()).toBe('one');
        expect(all('[class~=p-galleria-caption]')[0].textContent).toBe('About one');
        expect(button('back').getAttribute('aria-disabled')).toBe('true');
        await click(button('back'));
        expect(host.index()).toBe(0);
        await click(button('on'));
        expect(shown()).toBe('two');
        expect(host.index()).toBe(1);
    });

    it('gives its element, for an application that puts it on the full screen', async () => {
        const { host, all } = await setup();

        expect(host.galleria().element.nativeElement).toBe(all('agl-galleria')[0]);
    });

    it('comes to the first item after the last when it goes round', async () => {
        const { host, button, click } = await setup((host) => {
            host.circular.set(true);
            host.index.set(4);
        });

        await click(button('on'));
        expect(host.index()).toBe(0);
        await click(button('back'));
        expect(host.index()).toBe(4);
    });

    it('is gone through from small picture to small picture, one of them in the order of Tab', async () => {
        const { host, all, press } = await setup();
        const pictures = all('[class~=p-galleria-thumbnail]');

        expect(pictures.map(({ tabIndex }) => tabIndex)).toEqual([0, -1, -1, -1, -1]);
        pictures[0].focus();
        await press('ArrowRight');
        expect(document.activeElement).toBe(pictures[1]);
        expect(pictures[1].getAttribute('aria-current')).toBe('true');
        await press('End');
        expect(host.index()).toBe(4);
        expect(all('[data-p-active="true"]').length).toBe(2);
    });

    it('turns the arrows round where text goes from right to left', async () => {
        const { host, all, press } = await setup((host) => host.dir.set('rtl'));

        all('[class~=p-galleria-thumbnail]')[0].focus();
        await press('ArrowLeft');
        expect(host.index()).toBe(1);
    });

    it('stays on an item that is there when there are fewer of them', async () => {
        const { fixture, host, shown } = await setup((host) => host.index.set(4));

        host.value.set(['one', 'two']);
        await fixture.whenStable();
        expect(shown()).toBe('two');
        host.value.set(undefined);
        await fixture.whenStable();
        expect(shown()).toBeUndefined();
    });

    it('goes on by itself until somebody uses it', async () => {
        spyOn(window, 'matchMedia').and.returnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} } as unknown as MediaQueryList);

        const { fixture, host, all, click } = await setup((host) => host.autoPlay.set(true));
        const live = () => all('[aria-live]')[0].getAttribute('aria-live');

        expect(live()).toBe('off');
        await waitUntil(() => host.index() > 1, fixture);
        expect(host.index()).toBeGreaterThan(1);
        await click(all('[class~=p-galleria-thumbnail]')[0]);
        expect(host.index()).toBe(0);
        expect(live()).toBe('polite');
    });

    it('does not go on by itself for those who asked for less motion', async () => {
        spyOn(window, 'matchMedia').and.returnValue({ matches: true, addEventListener: () => {}, removeEventListener: () => {} } as unknown as MediaQueryList);

        const { all } = await setup((host) => host.autoPlay.set(true));

        expect(all('[aria-live]')[0].getAttribute('aria-live')).toBe('polite');
    });

    it('lies over the page as a dialog, and gives the focus back', async () => {
        const { fixture, host, all, press } = await setup((host) => host.fullScreen.set(true));
        const opener = all('button.opener')[0];

        expect(all('[role=dialog]')).toEqual([]);
        opener.focus();
        opener.click();
        await settled(fixture);

        const [dialog] = all('[role=dialog]');

        expect(dialog.getAttribute('aria-modal')).toBe('true');
        expect(dialog.getAttribute('aria-label')).toBe('Holiday');
        expect(document.activeElement).toBe(all('[class~=p-galleria-close-button]')[0]);
        await press('Escape');
        expect(host.visible()).toBeFalse();
        expect(document.activeElement).toBe(opener);
        await waitUntil(() => !all('[role=dialog]').length, fixture);
        expect(all('[role=dialog]')).toEqual([]);
    });

    it('closes with a click beside it, not on it', async () => {
        const { fixture, host, all } = await setup((host) => {
            host.fullScreen.set(true);
            host.visible.set(true);
        });

        await settled(fixture);
        all('span.shown')[0].click();
        expect(host.visible()).toBeTrue();
        all('[role=dialog]')[0].click();
        expect(host.visible()).toBeFalse();
    });
});
