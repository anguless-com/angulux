import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { focusComesFrom, settled } from '../spec-helpers';
import { PanelMenu } from './panelmenu';

@Component({
    imports: [PanelMenu],
    template: `<agl-panelmenu #menu [model]="model()" [multiple]="multiple()" /><button type="button" class="close" (click)="menu.collapseAll()">Close</button>`
})
class Host {
    log: string[] = [];
    multiple = signal(false);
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

describe('PanelMenu', () => {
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
            element!.dispatchEvent(new PointerEvent('pointerover', { pointerType, bubbles: true }));
            await fixture.whenStable();
        };
        const item = (name: string) => document.querySelector(`[role=treeitem][aria-label="${name}"] > div`);
        const focus = async (selector: string) => {
            focusComesFrom('keyboard');
            find(selector).focus();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, find, names, marked, press, click, over, item, focus };
    }

    const header = (name: string) => [...document.querySelectorAll<HTMLElement>('agl-panelmenu [id$=_header]')].find((element) => element.textContent?.trim() === name)!;
    const open = () => [...document.querySelectorAll('agl-panelmenu [id$=_header][aria-expanded=true]')].map((element) => element.textContent?.trim());

    it('has a button for each panel and a link for each page', async () => {
        const { find } = await setup();

        expect(['Home', 'File', 'Edit', 'Help'].map((name) => header(name).localName + (header(name).getAttribute('role') ?? ''))).toEqual(['a', 'divbutton', 'divbutton', 'a']);
        expect([header('Home').getAttribute('href'), header('Help').getAttribute('target')]).toEqual(['/home', '_blank']);
        expect(['Home', 'File'].map((name) => header(name).getAttribute('aria-expanded'))).toEqual([null, 'false']);
        expect(document.querySelectorAll('[role=button] a[href], [role=button] [tabindex="0"]').length).toBe(0);
        expect(document.getElementById(header('File').getAttribute('aria-controls')!)?.getAttribute('aria-labelledby')).toBe(header('File').id);
        expect(find('[role=tree]').getAttribute('aria-label')).toBe('File');
    });

    it('opens one panel at a time, or several', async () => {
        const { fixture, host, click, find } = await setup();

        await click(header('File'));
        await click(header('Edit'));
        expect(open()).toEqual(['Edit']);
        await settled(fixture);
        host.multiple.set(true);
        await fixture.whenStable();
        await click(header('File'));
        expect(open()).toEqual(['File', 'Edit']);
        await click(header('Edit'));
        expect(open()).toEqual(['File']);
        await click(find('button.close'));
        expect(open()).toEqual([]);
    });

    it('goes through all that is shown with the arrows', async () => {
        const { press, click, marked } = await setup();
        const at = () => marked() ?? document.activeElement?.textContent?.trim();

        await click(header('File'));
        header('Home').focus();
        await press('ArrowDown');
        expect(at()).toBe('File');
        await press('ArrowDown');
        expect([at(), document.activeElement?.getAttribute('role')]).toEqual(['New', 'tree']);
        await press('ArrowRight');
        await press('ArrowRight');
        expect(at()).toBe('Folder');
        await press('ArrowDown', 'ArrowDown');
        expect(at()).toBe('Quit 3');
        await press('ArrowDown');
        expect(at()).toBe('Edit');
        await press('ArrowUp', 'Home');
        expect(at()).toBe('New');
        await press('ArrowLeft', 'ArrowDown');
        expect(at()).toBe('Quit 3');
        await press('n');
        expect(at()).toBe('New');
        await press('ArrowUp', 'End');
        expect(at()).toBe('Help');
        await press('Home');
        expect(at()).toBe('Home');
    });

    it('does what is chosen, and nothing for an item out of use', async () => {
        const { host, press, click, item } = await setup();

        header('File').focus();
        await press('Enter', 'ArrowDown', 'Enter', 'ArrowDown', ' ');
        expect(host.log).toEqual(['folder']);
        await click(item('Print'));
        await click(item('Quit 3'));
        expect(host.log).toEqual(['folder', 'quit']);
        await press('Escape');
        expect(document.activeElement?.getAttribute('role')).toBe('tree');
    });

    it('marks the first item when Tab comes to the tree', async () => {
        const { click, focus, marked } = await setup();

        await click(header('File'));
        await focus('[role=tree]');
        expect(marked()).toBe('New');
    });
});
