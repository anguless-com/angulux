import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OrderList } from './orderlist';

interface Song {
    name: string;
    id: number;
}

const songs = (): Song[] => ['Aria', 'Ballad', 'Canon', 'Duet', 'Etude'].map((name, id) => ({ name, id }));

@Component({
    imports: [OrderList],
    template: `
        <agl-orderlist
            [value]="value()"
            (valueChange)="changed.push($event)"
            [selection]="selection()"
            (selectionChange)="selection.set($event)"
            [header]="header()"
            [ariaLabel]="label()"
            [filterBy]="filterBy()"
            [dataKey]="dataKey()"
            [optionLabel]="field()"
            [dragdrop]="true"
            [disabled]="disabled()"
            [controlsPosition]="side()"
            [responsive]="responsive()"
            [breakpoint]="breakpoint()"
            [moveUpButtonProps]="props()"
            (onReorder)="log.push('reorder ' + names($event))"
            (onSelectionChange)="log.push('select ' + $event.value.length)"
            (onFilterEvent)="log.push('filter ' + $event.value.length)"
            (onFocus)="log.push('focus')"
            (onBlur)="log.push('blur')"
        >
            @if (custom()) {
                <ng-template #item let-song let-index="index" let-selected="selected"><i>{{ index }} {{ song.name }} {{ selected }}</i></ng-template>
                <ng-template #header><u>Songs</u></ng-template>
                <ng-template #moveupicon><b>^</b></ng-template>
                <ng-template #empty>None</ng-template>
                <ng-template #emptyfilter>Not found</ng-template>
            }
        </agl-orderlist>
    `
})
class Host {
    log: string[] = [];
    changed: Song[][] = [];
    value = signal<Song[] | undefined>(songs());
    selection = signal<Song[]>([]);
    header = signal<string | undefined>('Songs');
    label = signal<string | undefined>(undefined);
    filterBy = signal<string | undefined>(undefined);
    dataKey = signal<string | undefined>(undefined);
    field = signal<string | undefined>(undefined);
    disabled = signal(false);
    side = signal<'left' | 'right'>('left');
    responsive = signal(false);
    breakpoint = signal('960px');
    props = signal<object | undefined>(undefined);
    custom = signal(false);
    list = viewChild.required<OrderList<Song>>(OrderList);

    names(songs: Song[]): string {
        return songs.map(({ name }) => name).join(' ');
    }
}

describe('OrderList', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-orderlist') as HTMLElement;
        const list = () => root.querySelector('ul') as HTMLElement;
        const items = () => [...root.querySelectorAll<HTMLElement>('[role=option]')];
        const texts = () => items().map((item) => item.textContent!.trim());
        const order = () =>
            texts()
                .map((text) => text[0])
                .join('');
        const button = (name: string) => root.querySelector(`button[aria-label="${name}"]`) as HTMLButtonElement;
        const status = () => root.querySelector('[role=status]')!.textContent;
        const click = async (element: Element) => {
            element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };
        const press = async (name: string) => click(button(name));
        const choose = async (...names: string[]) => {
            host.selection.set(host.value()!.filter(({ name }) => names.includes(name)));
            await fixture.whenStable();
        };
        const type = async (text: string) => {
            const field = root.querySelector('input') as HTMLInputElement;

            field.value = text;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };

        return { fixture, host, root, list, items, texts, order, button, status, click, press, choose, type };
    }

    it('moves what is chosen with its buttons, and keeps items that stand together in their order', async () => {
        const { host, order, press, choose, button } = await setup();

        expect(['Move Up', 'Move Top', 'Move Down', 'Move Bottom'].every((name) => button(name).disabled)).toBeTrue();
        await choose('Canon', 'Duet');
        expect(button('Move Up').disabled).toBeFalse();
        await press('Move Up');
        expect(order()).toBe('ACDBE');
        await press('Move Bottom');
        expect(order()).toBe('ABECD');
        await press('Move Top');
        expect(order()).toBe('CDABE');
        await press('Move Down');
        expect(order()).toBe('ACDBE');
        expect(host.log.filter((entry) => entry === 'reorder Canon Duet').length).toBe(4);
    });

    it('changes the array of the application, and gives a new one', async () => {
        const { host, choose, press } = await setup();
        const value = host.value()!;

        await choose('Etude');
        await press('Move Top');
        expect(host.names(value)).toBe('Etude Aria Ballad Canon Duet');
        expect(host.changed.length).toBe(1);
        expect(host.changed[0]).toEqual(value);
        expect(host.changed[0]).not.toBe(value);
    });

    it('works with an array that is frozen, and says nothing when nothing moves', async () => {
        const { host, choose, press, order } = await setup((host) => host.value.set(Object.freeze(songs()) as Song[]));

        await choose('Aria');
        await press('Move Up');
        expect(host.log).toEqual([]);
        await press('Move Down');
        expect(order()).toBe('BACDE');
        expect(host.names(host.value()!)).toBe('Aria Ballad Canon Duet Etude');
    });

    it('tells where the items are now', async () => {
        const { status, choose, press } = await setup();

        await choose('Aria', 'Ballad');
        await press('Move Bottom');
        expect(status()).toContain('Aria 4 / 5, Ballad 5 / 5');
    });

    it('chooses items in its list, and tells the application', async () => {
        const { host, items, click } = await setup();

        await click(items()[1]);
        await click(items()[3]);
        expect(host.names(host.selection())).toBe('Ballad Duet');
        expect(host.log).toEqual(['select 1', 'select 2']);
    });

    it('is named by what is over it, its buttons too', async () => {
        const { fixture, host, root, list } = await setup();
        const name = (element: Element) => element.getAttribute('aria-label') ?? document.getElementById(element.getAttribute('aria-labelledby') ?? '')?.textContent!.trim();
        const group = root.querySelector('[role=group]')!;

        expect(name(list())).toBe('Songs');
        expect(name(group)).toBe('Songs');
        host.label.set('Order of the songs');
        await fixture.whenStable();
        expect(name(list())).toBe('Order of the songs');
        expect(name(group)).toBe('Order of the songs');
        expect(group.hasAttribute('aria-labelledby')).toBeFalse();
    });

    it('moves only what is seen, past what is seen, while it is narrowed down', async () => {
        const { host, order, type, choose, press, button } = await setup((host) => host.filterBy.set('name'));

        await type('a');
        expect(order()).toBe('ABC');
        expect(host.log).toEqual(['filter 3']);
        await choose('Canon', 'Etude');
        await press('Move Up');
        expect(order()).toBe('ACB');
        host.list().resetFilter();
        await choose('Etude');
        expect(order()).toBe('ACBDE');
        await type('duet');
        expect(button('Move Up').disabled).toBeTrue();
    });

    it('moves an item with Alt and an arrow key', async () => {
        const { fixture, host, list, order } = await setup();

        list().focus();
        await fixture.whenStable();
        list().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
        await fixture.whenStable();
        expect(order()).toBe('BACDE');
        expect(host.names(host.value()!)).toBe('Ballad Aria Canon Duet Etude');
        expect(host.log).toEqual(['focus', 'reorder Aria']);
    });

    it('is out of use with disabled', async () => {
        const { button, list, choose } = await setup((host) => host.disabled.set(true));

        await choose('Aria');
        expect(button('Move Down').disabled).toBeTrue();
        expect(list().getAttribute('aria-disabled')).toBe('true');
    });

    it('has its buttons after the list on the right', async () => {
        const { root } = await setup((host) => host.side.set('right'));

        expect([...root.children].map((child) => child.tagName)).toEqual(['AGL-LISTBOX', 'DIV']);
        expect(root.className).toContain('p-orderlist-controls-right');
    });

    it('has them over the list on a screen that is narrower than breakpoint, with responsive', async () => {
        const { fixture, host, root } = await setup((host) => host.breakpoint.set('99999px'));

        expect(root.className).not.toContain('p-orderlist-stacked');
        host.responsive.set(true);
        await fixture.whenStable();
        expect(root.className).toContain('p-orderlist-stacked');
        host.breakpoint.set('1px');
        await fixture.whenStable();
        expect(root.className).not.toContain('p-orderlist-stacked');
    });

    it('shows the content of the templates, and properties of a button', async () => {
        const { fixture, host, root, texts, button, type } = await setup((host) => {
            host.custom.set(true);
            host.filterBy.set('name');
            host.props.set({ severity: 'danger', ariaLabel: 'Up' });
        });

        expect(texts()[1]).toBe('1 Ballad false');
        expect(root.querySelector('u')!.textContent).toBe('Songs');
        expect(button('Move Up').textContent!.trim()).toBe('^');
        expect(button('Move Up').className).toContain('p-button-danger');
        expect(button('Move Down').className).toContain('p-button-secondary');
        await type('x');
        expect(texts()).toEqual(['Not found']);
        host.list().resetFilter();
        host.value.set([]);
        await fixture.whenStable();
        expect(texts()).toEqual(['None']);
    });

    it('takes the text of an item from dataKey, or from optionLabel', async () => {
        const { fixture, host, texts } = await setup((host) => host.dataKey.set('id'));

        expect(texts()[0]).toBe('0');
        host.field.set('name');
        await fixture.whenStable();
        expect(texts()[0]).toBe('Aria');
        host.value.set(undefined);
        await fixture.whenStable();
        expect(texts()).toEqual(['No results found']);
    });
});
