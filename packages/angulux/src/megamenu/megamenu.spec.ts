import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MegaMenuItem } from '@anguless/angulux/api';
import { focusComesFrom } from '../spec-helpers';
import { MegaMenu } from './megamenu';

@Component({
    imports: [MegaMenu],
    template: `
        <agl-megamenu [model]="model()" ariaLabel="Shop" [orientation]="orientation()" [breakpoint]="breakpoint()" />
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    log: string[] = [];
    orientation = signal('horizontal');
    breakpoint = signal('1px');
    model = signal<MegaMenuItem[]>([
        {
            label: 'Garden',
            items: [
                [{ label: 'Tools', items: [{ label: 'Rake' }, { label: 'Spade' }] }, { label: 'Pots', items: [{ label: 'Clay' }] }],
                [{ label: 'Seeds', items: [{ label: 'Peas', command: () => this.log.push('peas') }] }, { label: 'Secret', visible: false, items: [{ label: 'Hidden' }] }]
            ]
        },
        { label: 'Kitchen', items: [[{ label: 'Pans', items: [{ label: 'Wok' }] }]] },
        { label: 'Contact', command: () => this.log.push('contact') }
    ]);
}

describe('MegaMenu', () => {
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

    it('opens a panel with columns, groups and their labels', async () => {
        const { find, click, item, names } = await setup();

        expect(names('[role=menubar] > li > [role=menuitem]')).toEqual(['Garden', 'Kitchen', 'Contact']);
        await click(item('Garden'));
        expect(names('[role=menu] [role=group]')).toEqual(['Tools', 'Pots', 'Seeds']);
        expect(names('[role=menu] [role=menuitem]')).toEqual(['Rake', 'Spade', 'Clay', 'Peas']);
        expect([...find('[role=group]').children].map((child) => [child.firstElementChild?.getAttribute('role') ?? child.getAttribute('role'), child.textContent?.trim()])).toEqual([
            ['none', 'Tools'],
            ['menuitem', 'Rake'],
            ['menuitem', 'Spade']
        ]);
    });

    it('goes down a panel, across its columns and on to the next panel', async () => {
        const { press, focus, marked } = await setup();

        await focus('[role=menubar]');
        expect(marked()).toBe('Garden');
        expect(await press('ArrowDown')).toBe('Rake');
        expect(await press('ArrowDown', 'ArrowDown')).toBe('Clay');
        expect(await press('ArrowRight')).toBe('Peas');
        expect(await press('ArrowLeft')).toBe('Rake');
        expect(await press('ArrowRight', 'ArrowRight')).toBe('Wok');
        expect(await press('ArrowRight')).toBe('Contact');
        expect(await press('ArrowLeft', 'Enter')).toBe('Wok');
        expect(await press('Escape')).toBe('Kitchen');
    });

    it('goes from a column of items into the panel beside it', async () => {
        const { host, press, focus, names } = await setup((host) => host.orientation.set('vertical'));

        await focus('[role=menubar]');
        expect(await press('ArrowDown')).toBe('Kitchen');
        expect(await press('ArrowUp', 'ArrowRight')).toBe('Rake');
        expect(await press('ArrowRight', 'ArrowLeft')).toBe('Rake');
        expect(await press('ArrowLeft')).toBe('Garden');
        expect(names('[role=menu]')).toEqual([]);
        await press('ArrowRight', 'ArrowRight', 'Enter');
        expect([host.log, names('[role=menu]')]).toEqual([['peas'], []]);
    });

    it('is behind a button on a narrow screen, with the panels under their items', async () => {
        const { host, find, click, item, press, marked } = await setup((host) => host.breakpoint.set('9999px'));
        const button = find('button[aria-haspopup=menu]');

        focusComesFrom('keyboard');
        await click(button);
        expect([button.getAttribute('aria-expanded'), marked()]).toEqual(['true', 'Garden']);
        expect(await press('ArrowRight')).toBe('Rake');
        expect(await press('ArrowLeft', 'End')).toBe('Contact');
        await click(item('Contact'));
        expect([host.log, button.getAttribute('aria-expanded')]).toEqual([['contact'], 'false']);
    });
});
