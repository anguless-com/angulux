import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MenuItem } from '@anguless/angulux/api';
import { SpeedDial } from './speeddial';

@Component({
    imports: [SpeedDial],
    template: `
        <div style="position: relative; width: 400px; height: 400px" [dir]="dir()">
            <agl-speeddial [style]="{ position: 'absolute', left: '180px', top: '180px' }" ariaLabel="Actions" [model]="model()" [(visible)]="visible" [type]="type()" [direction]="direction()" [radius]="100" [mask]="mask()" [hideOnClickOutside]="outside()" (onShow)="log.push('show')" (onHide)="log.push('hide')">
                @if (template()) {
                    <ng-template #item let-item let-toggleCallback="toggleCallback"
                        ><button type="button" role="menuitem" class="own" (click)="toggleCallback($event, item)">{{ item.label }}</button></ng-template
                    >
                }
            </agl-speeddial>
        </div>
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    visible = signal(false);
    type = signal<'linear' | 'circle' | 'semi-circle' | 'quarter-circle'>('linear');
    direction = signal<'up' | 'down' | 'left' | 'right' | 'up-left'>('up');
    mask = signal(false);
    outside = signal(true);
    template = signal(false);
    model = signal<MenuItem[]>([
        { label: 'Add', icon: 'pi pi-plus', command: () => this.log.push('add') },
        { label: 'Off', icon: 'pi pi-ban', disabled: true },
        { label: 'Hidden', visible: false },
        { label: 'Share', icon: 'pi pi-share-alt', command: () => this.log.push('share') },
        { label: 'Print', icon: 'pi pi-print', command: () => this.log.push('print') }
    ]);
}

describe('SpeedDial', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const find = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
        const button = find('button[aria-haspopup=menu]');
        const items = () => [...fixture.nativeElement.querySelectorAll('[role=menuitem]')] as HTMLElement[];
        const key = async (key: string) => {
            document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
            await fixture.whenStable();

            return document.activeElement?.getAttribute('aria-label');
        };
        const click = async (element: HTMLElement) => {
            element.click();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, find, button, items, key, click };
    }

    it('is a button with a menu, which can be reached only while it is shown', async () => {
        const { host, find, button, items, click } = await setup();

        expect(['aria-label', 'aria-expanded'].map((name) => button.getAttribute(name))).toEqual(['Actions', 'false']);
        expect(document.getElementById(button.getAttribute('aria-controls') ?? '')).toBe(find('[role=menu]'));
        expect(items().map((item) => item.getAttribute('aria-label'))).toEqual(['Add', 'Off', 'Share', 'Print']);
        expect(getComputedStyle(items()[0]).visibility).toBe('hidden');
        await click(button);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        expect(getComputedStyle(items()[0]).visibility).toBe('visible');
        await click(button);
        expect([host.visible(), host.log]).toEqual([false, ['show', 'hide']]);
    });

    it('does what is chosen, closes, and gives the focus back', async () => {
        const { host, button, items, key, click } = await setup();

        button.focus();
        expect(await key('ArrowUp')).toBe('Add');
        await click(items()[0]);
        expect(host.log).toEqual(['show', 'hide', 'add']);
        expect(document.activeElement).toBe(button);
    });

    it('goes over the actions with the arrow keys, the way they lie', async () => {
        const { host, button, key, fixture } = await setup();

        button.focus();
        await key('ArrowUp');
        expect(await key('ArrowUp')).toBe('Share');
        expect(await key('ArrowUp')).toBe('Print');
        expect(await key('ArrowUp')).toBe('Print');
        expect(await key('ArrowDown')).toBe('Share');
        expect(await key('Home')).toBe('Add');
        expect(await key('End')).toBe('Print');
        expect(await key('Escape')).toBe('Actions');
        expect(host.visible()).toBeFalse();
        host.direction.set('left');
        await fixture.whenStable();
        expect(await key('ArrowLeft')).toBe('Add');
        expect(await key('ArrowLeft')).toBe('Share');
        expect(await key('ArrowRight')).toBe('Add');
    });

    it('closes on a click outside, where that is wanted, and when Tab leaves it', async () => {
        const { fixture, host, find, button, key, click } = await setup();

        await click(button);
        await click(find('.outside'));
        expect(host.visible()).toBeFalse();
        button.focus();
        await key('ArrowUp');
        await key('Tab');
        expect(host.visible()).toBeFalse();
        host.outside.set(false);
        await fixture.whenStable();
        await click(button);
        await click(find('.outside'));
        expect(host.visible()).toBeTrue();
    });

    it('lays the middle of its actions on a circle around the middle of the button', async () => {
        for (const type of ['circle', 'semi-circle', 'quarter-circle'] as const) {
            const { find, button, items } = await setup((host) => {
                host.type.set(type);
                host.direction.set(type === 'quarter-circle' ? 'up-left' : 'up');
                host.visible.set(true);
            });
            const middle = (element: HTMLElement) => {
                const { left, top, width, height } = element.getBoundingClientRect();

                return { x: left + width / 2, y: top + height / 2 };
            };
            find('[role=menu]').querySelectorAll('li').forEach((item) => (item.style.transition = 'none'));
            const { x, y } = middle(button);
            const [first] = items().map(middle);

            for (const { x: left, y: top } of items().map(middle)) expect(Math.abs(Math.hypot(left - x, top - y) - 100)).withContext(type).toBeLessThan(1);
            expect(Math.abs(first.x - x - (type === 'quarter-circle' ? -100 : 100))).withContext(type).toBeLessThan(1);
            TestBed.resetTestingModule();
        }
    });

    it('opens to the side it is told, also where text runs from the right', async () => {
        for (const dir of ['ltr', 'rtl'] as const) {
            const { button, items } = await setup((host) => {
                host.dir.set(dir);
                host.direction.set('left');
            });

            expect(items()[0].getBoundingClientRect().right).withContext(dir).toBeLessThanOrEqual(button.getBoundingClientRect().left);
            TestBed.resetTestingModule();
        }
    });

    it('has one action in the middle of nowhere for one item, and a layer behind the actions', async () => {
        const { fixture, host, find } = await setup((host) => {
            host.type.set('semi-circle');
            host.model.update(([item]) => [item]);
            host.mask.set(true);
        });

        expect(find('li').getAttribute('style')).not.toContain('NaN');
        expect(find('div.p-speeddial-mask')).toBeNull();
        host.visible.set(true);
        await fixture.whenStable();
        expect(find('div.p-speeddial-mask')).not.toBeNull();
    });

    it('draws actions the way the application writes them', async () => {
        const { host, find, button, key, click } = await setup((host) => host.template.set(true));

        button.focus();
        await key('ArrowUp');
        expect(document.activeElement).toBe(find('.own'));
        await click(find('.own'));
        expect(host.log).toEqual(['show', 'hide', 'add']);
    });
});
