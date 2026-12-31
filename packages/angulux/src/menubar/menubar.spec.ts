import { ApplicationRef, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { focusComesFrom } from '../spec-helpers';
import { Menubar } from './menubar';

@Component({
    imports: [Menubar],
    template: `
        <div [dir]="dir()">
            <agl-menubar [model]="model()" ariaLabel="Main" [breakpoint]="breakpoint()" [autoDisplay]="display()" (onFocus)="log.push('focus')" (onBlur)="log.push('blur')">
                @if (template()) {
                    <ng-template #item let-item let-root="root"
                        ><span class="own">{{ item.label }}{{ root ? '!' : '' }}</span></ng-template
                    >
                }
                <ng-template #end><button type="button" class="end">Search</button></ng-template>
            </agl-menubar>
        </div>
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    breakpoint = signal('1px');
    display = signal(true);
    template = signal(false);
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

describe('Menubar', () => {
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

    it('is one stop for Tab, with links, groups and what is out of use', async () => {
        const { find, names, item } = await setup();
        const list = find('[role=menubar]');

        expect([list.tabIndex, list.getAttribute('aria-label')]).toEqual([0, 'Main']);
        expect(names('[role=menubar] > li > [role=menuitem]')).toEqual(['Home', 'File', 'Edit', 'Help']);
        expect(item('Home')?.querySelector('a')?.getAttribute('href')).toBe('/home');
        expect(item('Help')?.querySelector('a')?.target).toBe('_blank');
        expect(['aria-haspopup', 'aria-expanded'].map((name) => item('File')?.getAttribute(name))).toEqual(['menu', 'false']);
        expect(document.querySelectorAll('[role=menubar] a:not([tabindex="-1"])').length).toBe(0);
        expect(find('button.end')).not.toBeNull();
    });

    it('goes along the items with the arrows, and into the menus', async () => {
        const { host, press, focus, marked, names } = await setup();

        await focus('[role=menubar]');
        expect([marked(), host.log]).toEqual(['Home', ['focus']]);
        expect(await press('ArrowRight')).toBe('File');
        expect(names('[role=menu] > li > [role=menuitem]')).toEqual([]);
        expect(await press('ArrowDown')).toBe('New');
        expect(names('[role=menu] > li > [role=menuitem]')).toEqual(['New', 'Print', 'Quit 3']);
        // Past the separator and what is out of use.
        expect(await press('ArrowDown')).toBe('Quit 3');
        expect(await press('Home', 'ArrowRight')).toBe('Folder');
        expect(await press('ArrowLeft')).toBe('New');
        expect(await press('End', 'ArrowRight')).toBe('Cut');
        expect(await press('ArrowLeft')).toBe('New');
        expect(await press('Escape')).toBe('File');
        expect(names('[role=menu]')).toEqual([]);
        expect(await press('ArrowUp')).toBe('Quit 3');
    });

    it('goes the other way right to left', async () => {
        const { host, press, focus } = await setup();

        host.dir.set('rtl');
        await focus('[role=menubar]');
        expect(await press('ArrowLeft')).toBe('File');
        expect(await press('ArrowDown', 'ArrowLeft')).toBe('Folder');
        expect(await press('ArrowRight', 'ArrowRight')).toBe('Home');
    });

    it('does what is chosen, and closes first', async () => {
        const { host, press, focus, names, click, item } = await setup();

        await focus('[role=menubar]');
        await press('f', 'ArrowDown', 'q', 'Enter');
        expect(host.log).toEqual(['focus', 'quit']);
        expect(names('[role=menu]')).toEqual([]);
        await click(item('File'));
        await click(item('Print'));
        expect([host.log.length, names('[role=menu]')]).toEqual([2, ['File']]);
        await click(item('New'));
        await click(item('Folder'));
        expect([host.log[2], names('[role=menu]')]).toEqual(['folder', []]);
    });

    it('opens as the pointer goes over the items, once one was opened', async () => {
        const { names, click, over, item, host } = await setup();

        await over(item('File'));
        expect(names('[role=menu]')).toEqual([]);
        await click(item('File'));
        await over(item('Edit'), 'touch');
        expect(names('[role=menu]')).toEqual(['File']);
        await over(item('Edit'));
        expect(names('[role=menu]')).toEqual(['Edit']);
        await over(item('File'));
        await over(item('New'));
        expect(names('[role=menu]')).toEqual(['File', 'New']);
        await click(item('File'));
        expect(names('[role=menu]')).toEqual([]);
        host.display.set(false);
        await click(item('File'));
        await over(item('Edit'));
        expect(names('[role=menu]')).toEqual(['File']);
    });

    it('closes when the focus goes elsewhere', async () => {
        const { host, find, names, click, item } = await setup();

        await click(item('File'));
        find('button.outside').focus();
        await TestBed.inject(ApplicationRef).whenStable();
        expect([names('[role=menu]'), host.log]).toEqual([[], ['focus', 'blur']]);
    });

    it('is behind a button on a narrow screen', async () => {
        const { host, find, press, click, item, names } = await setup((host) => host.breakpoint.set('9999px'));
        const button = find('button[aria-haspopup=menu]');
        const list = find('[role=menu]');

        expect([button.getAttribute('aria-label'), button.getAttribute('aria-expanded'), document.getElementById(button.getAttribute('aria-controls')!)]).toEqual(['Navigation', 'false', list]);
        focusComesFrom('keyboard');
        button.focus();
        await click(button);
        expect([button.getAttribute('aria-expanded'), document.activeElement]).toEqual(['true', list]);
        expect(await press('ArrowDown')).toBe('File');
        expect(await press('ArrowRight', 'ArrowRight')).toBe('Folder');
        expect(names('ul ul[role=menu]')).toEqual(['File', 'New']);
        expect(await press('ArrowLeft', 'ArrowLeft', 'ArrowLeft')).toBe('File');
        await press('Escape');
        expect([button.getAttribute('aria-expanded'), document.activeElement]).toEqual(['false', button]);
        await click(button);
        await click(item('File'));
        await click(item('File'));
        expect(names('ul ul[role=menu]')).toEqual([]);
        await click(find('button.outside'));
        expect([button.getAttribute('aria-expanded'), host.log.includes('quit')]).toEqual(['false', false]);
    });

    it('takes the content of the items from the application', async () => {
        const { find, click, item } = await setup((host) => host.template.set(true));

        expect([...find('[role=menubar]').querySelectorAll('span.own')].map((own) => own.textContent)).toEqual(['Home!', 'File!', 'Edit!', 'Help!']);
        await click(item('Edit'));
        expect(item('Cut')?.textContent?.trim()).toBe('Cut');
    });
});
