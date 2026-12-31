import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { focusComesFrom, settled } from '../spec-helpers';
import { ContextMenu } from './contextmenu';

@Component({
    imports: [ContextMenu],
    template: `
        <div [dir]="dir()">
            <button #target type="button" class="target" style="position: absolute; left: 100px; top: 100px">Picture</button>
            <agl-contextmenu [target]="target" [model]="model()" ariaLabel="Picture" [breakpoint]="breakpoint()" (onShow)="log.push('show')" (onHide)="log.push('hide')" />
        </div>
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    breakpoint = signal('1px');
    model = signal<MenuItem[]>([
        { label: 'Home', routerLink: '/home' },
        {
            label: 'File',
            icon: 'pi pi-file',
            items: [{ label: 'New', items: [{ label: 'Folder', command: () => this.log.push('folder') }, { label: 'Page' }] }, { separator: true }, { label: 'Print', disabled: true, command: () => this.log.push('print') }, { label: 'Quit', badge: '3', command: () => this.log.push('quit') }]
        },
        { label: 'Hidden', visible: false },
        { label: 'Edit', items: [{ label: 'Cut' }, { label: 'Copy' }] },
        { label: 'Help', url: 'https://example.com', target: '_blank' }
    ]);
}

describe('ContextMenu', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideRouter([])] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const find = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
        const names = (selector: string) => [...document.querySelectorAll(selector)].map((item) => item.getAttribute('aria-label'));
        const marked = () => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');
        const press = async (...keys: string[]) => {
            for (const key of keys) {
                document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
                await fixture.whenStable();
            }

            return marked();
        };
        const click = async (element: Element | null | undefined) => {
            (element as HTMLElement).click();
            await fixture.whenStable();
        };
        const over = async (element: Element | null | undefined, pointerType = 'mouse') => {
            for (const type of ['pointerover', 'pointermove']) element!.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true }));
            await fixture.whenStable();
        };
        const item = (name: string) => document.querySelector(`[role=menuitem][aria-label="${name}"]`);
        const focus = async (selector: string) => {
            focusComesFrom('keyboard');
            find(selector).focus();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, find, names, marked, press, click, over, item, focus };
    }

    const menu = () => document.querySelector<HTMLElement>('agl-contextmenu + div, body > div[data-phase], ul[aria-label=Picture]')?.closest<HTMLElement>('div');

    async function open(context: Awaited<ReturnType<typeof setup>>, init: PointerEventInit = { clientX: 150, clientY: 120, button: 2 }) {
        const event = new PointerEvent('contextmenu', { bubbles: true, cancelable: true, view: window, ...init });

        context.find('button.target').dispatchEvent(event);
        await context.fixture.whenStable();

        return event;
    }

    it('opens at the pointer with the focus on its list, in place of the one of the browser', async () => {
        const context = await setup();

        expect(document.querySelector('[role=menu]')).toBeNull();
        expect((await open(context)).defaultPrevented).toBeTrue();
        await settled(context.fixture);

        const { left, top } = menu()!.getBoundingClientRect();

        expect([Math.round(left), Math.round(top)]).toEqual([151, 121]);
        expect([document.activeElement?.getAttribute('aria-label'), context.marked(), context.host.log]).toEqual(['Picture', undefined, ['show']]);
        expect(context.names('[role=menu] > li > [role=menuitem]')).toEqual(['Home', 'File', 'Edit', 'Help']);
        // At another place, without closing.
        await open(context, { clientX: 200, clientY: 220, button: 2 });
        expect([Math.round(menu()!.getBoundingClientRect().left), Math.round(menu()!.getBoundingClientRect().top)]).toEqual([201, 221]);
    });

    it('stays on the screen, and opens the other way right to left', async () => {
        const context = await setup();
        const { clientWidth, clientHeight } = document.documentElement;

        await open(context, { clientX: clientWidth - 5, clientY: clientHeight - 5, button: 2 });
        await settled(context.fixture);

        const { right, bottom } = menu()!.getBoundingClientRect();

        expect([Math.round(right), Math.round(bottom)]).toEqual([clientWidth - 6, clientHeight - 6]);
        menu()!.dir = 'rtl';
        await open(context, { clientX: 300, clientY: 120, button: 2 });
        expect(Math.round(menu()!.getBoundingClientRect().right)).toBe(299);
    });

    it('opens with the menu key under the element, on its first item, and gives the focus back', async () => {
        const context = await setup();
        const { find, press, marked, host } = context;

        find('button.target').focus();
        await open(context, { clientX: 0, clientY: 0, button: 0, pointerType: '' });
        await settled(context.fixture);
        expect(marked()).toBe('Home');
        expect(Math.round(menu()!.getBoundingClientRect().top)).toBe(Math.round(find('button.target').getBoundingClientRect().bottom) + 1);
        expect(await press('ArrowDown', 'ArrowRight')).toBe('New');
        expect(await press('ArrowRight')).toBe('Folder');
        expect(await press('ArrowLeft')).toBe('New');
        expect(await press('End')).toBe('Quit 3');
        expect(await press('ArrowLeft', 'e')).toBe('Edit');
        await press('Escape');
        expect([document.activeElement, host.log]).toEqual([find('button.target'), ['show', 'hide']]);
        await settled(context.fixture);
        expect(document.querySelector('[role=menu]')).toBeNull();
    });

    it('does what is chosen after it closed', async () => {
        const context = await setup();
        const { host, over, item, click } = context;

        await open(context);
        await over(item('File'));
        await click(item('Print'));
        expect(host.log).toEqual(['show']);
        await click(item('Quit 3'));
        expect(host.log).toEqual(['show', 'hide', 'quit']);
    });

    it('says that it closed only once what was chosen is done, for a table that knows the row till then', async () => {
        const context = await setup();
        const { fixture, host, over, item, click } = context;
        const menu: ContextMenu = fixture.debugElement.query(By.directive(ContextMenu)).componentInstance;

        menu.hideCallback = () => host.log.push('forgotten');
        await open(context);
        await over(item('File'));
        await click(item('Quit 3'));
        expect(host.log).toEqual(['show', 'hide', 'quit', 'forgotten']);
        await open(context);
        menu.hide();
        menu.hide();
        expect(host.log.slice(4)).toEqual(['show', 'hide', 'forgotten']);
    });

    it('opens submenus as the pointer goes over them, and with a touch of the item', async () => {
        const context = await setup();
        const { over, item, click, names } = context;

        await open(context);
        await over(item('File'), 'touch');
        expect(names('ul ul')).toEqual([]);
        await click(item('File'));
        await over(item('New'));
        expect(names('ul ul')).toEqual(['File', 'New']);
        await over(item('Home'));
        expect(names('ul ul')).toEqual([]);
    });

    it('closes with a click or a right click elsewhere, and with Tab', async () => {
        const context = await setup();
        const { host, find, click, press } = context;

        await open(context);
        await click(find('button.outside'));
        await open(context);
        find('button.outside').dispatchEvent(new PointerEvent('contextmenu', { bubbles: true, button: 2 }));
        await open(context);
        await press('Tab');
        expect(host.log).toEqual(['show', 'hide', 'show', 'hide', 'show', 'hide']);
    });

    it('opens submenus under their item on a narrow screen', async () => {
        const context = await setup((host) => host.breakpoint.set('9999px'));
        const { item, click, names } = context;

        await open(context);
        await click(item('File'));
        expect(names('ul ul')).toEqual(['File']);
        await click(item('File'));
        expect(names('ul ul')).toEqual([]);
    });

    it('leaves nothing on the page when it is destroyed while it is open', async () => {
        const context = await setup();

        await open(context);
        context.fixture.destroy();
        expect(document.querySelector('[role=menu]')).toBeNull();
    });
});
