import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { Dock } from './dock';

@Component({ template: '' })
class Page {}

@Component({
    imports: [Dock],
    template: `
        <div [dir]="dir()">
            <agl-dock id="dock" ariaLabel="Programs" [model]="model" [position]="position()">
                @if (template()) {
                    <ng-template #item let-item
                        ><b>{{ item.label }}</b></ng-template
                    >
                }
            </agl-dock>
        </div>
    `
})
class Host {
    dir = signal<'ltr' | 'rtl'>('ltr');
    position = signal<'bottom' | 'left'>('bottom');
    template = signal(false);
    log: string[] = [];
    model: MenuItem[] = [
        { label: 'Files', icon: 'pi pi-folder', badge: '3', command: () => this.log.push('files') },
        { label: 'Nothing', icon: 'pi pi-ban', disabled: true, url: 'https://example.com', command: () => this.log.push('nothing') },
        { label: 'Hidden', visible: false },
        { label: 'Mail', icon: 'pi pi-envelope', id: 'mail', routerLink: '/mail', command: () => this.log.push('mail') },
        { label: 'Photos', icon: 'pi pi-image', command: () => this.log.push('photos') }
    ];
}

describe('Dock', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideRouter([{ path: 'mail', component: Page }])] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const menu: HTMLElement = fixture.nativeElement.querySelector('[role=menu]');
        const items = [...menu.querySelectorAll<HTMLElement>('[role=menuitem]')];
        const key = async (key: string) => {
            const event = new KeyboardEvent('keydown', { key, cancelable: true });

            menu.dispatchEvent(event);
            await fixture.whenStable();

            return event.defaultPrevented;
        };
        const active = () => document.getElementById(menu.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');

        return { fixture, host: fixture.componentInstance, menu, items, key, active };
    }

    it('is a menu with a name for each item, also where only a picture is seen', async () => {
        const { menu, items } = await setup();

        expect([menu.getAttribute('aria-label'), menu.getAttribute('aria-orientation')]).toEqual(['Programs', 'horizontal']);
        expect(items.map((item) => [item.id, item.getAttribute('aria-label'), item.getAttribute('aria-disabled')])).toEqual([
            ['dock_0', 'Files 3', null],
            ['dock_1', 'Nothing', 'true'],
            ['mail', 'Mail', null],
            ['dock_4', 'Photos', null]
        ]);
        expect(items[0].textContent?.trim()).toBe('3');
    });

    it('is one stop for Tab, and goes on with the arrow keys over what can be used', async () => {
        const { menu, key, active, fixture } = await setup();

        menu.focus();
        await fixture.whenStable();
        expect(active()).toBe('Files 3');
        await key('ArrowRight');
        expect(active()).toBe('Mail');
        await key('End');
        await key('ArrowRight');
        expect(active()).toBe('Photos');
        await key('ArrowLeft');
        expect(active()).toBe('Mail');
        await key('Home');
        expect(active()).toBe('Files 3');
        expect(await key('ArrowDown')).toBeFalse();
        menu.blur();
        await fixture.whenStable();
        expect(active()).toBeUndefined();
    });

    it('goes the way the text runs, and down where it stands at a side', async () => {
        const { host, menu, key, active, fixture } = await setup((host) => host.dir.set('rtl'));

        menu.focus();
        await key('ArrowLeft');
        expect(active()).toBe('Mail');
        host.position.set('left');
        await fixture.whenStable();
        await key('ArrowDown');
        expect(active()).toBe('Photos');
        expect(menu.getAttribute('aria-orientation')).toBe('vertical');
    });

    it('does what an item says with Enter, and goes where it leads', async () => {
        const { host, menu, key, fixture } = await setup();

        menu.focus();
        await key('Enter');
        await key('ArrowRight');
        await key(' ');
        await fixture.whenStable();
        expect(host.log).toEqual(['files', 'mail']);
        expect(TestBed.inject(Router).url).toBe('/mail');
    });

    it('does nothing for an item that is out of use', async () => {
        const { host, items } = await setup();
        const link = items[1].querySelector('a') as HTMLElement;

        expect(link.hasAttribute('href')).toBeFalse();
        link.click();
        expect(host.log).toEqual([]);
    });

    it('draws items the way the application writes them', async () => {
        const { items } = await setup((host) => host.template.set(true));

        expect(items.map((item) => item.querySelector('b')?.textContent)).toEqual(['Files', 'Nothing', 'Mail', 'Photos']);
    });
});
