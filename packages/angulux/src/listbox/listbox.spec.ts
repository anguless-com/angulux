import { Component, provideZonelessChangeDetection, signal, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ListboxDropEvent } from '@anguless/angulux/types/listbox';
import { timersDue, waitUntil } from '../spec-helpers';
import { Listbox } from './listbox';
import { ɵmoveItems } from './move';

interface City {
    label: string;
    code: string;
    off?: boolean;
}

const CITIES: City[] = [
    { label: 'Hanoi', code: 'HN' },
    { label: 'Hue', code: 'HU' },
    { label: 'Haiphong', code: 'HP', off: true },
    { label: 'Dalat', code: 'DL' }
];

@Component({
    imports: [Listbox, ReactiveFormsModule],
    template: `
        <button type="button" class="before">Before</button>
        <agl-listbox
            ariaLabel="City"
            [formControl]="control"
            [options]="options()"
            [optionValue]="field()"
            [dataKey]="dataKey()"
            optionDisabled="off"
            [group]="group()"
            [multiple]="multiple()"
            [checkbox]="checkbox()"
            [checkmark]="checkmark()"
            [selectAll]="all()"
            [filter]="filter()"
            [filterBy]="filterBy()"
            [metaKeySelection]="metaKey()"
            [selectOnFocus]="onFocus()"
            [autoOptionFocus]="first()"
            [readonly]="readonly()"
            [virtualScroll]="virtual()"
            [virtualScrollItemSize]="virtual() ? 30 : undefined"
            [dragdrop]="drags()"
            [dragSelection]="together()"
            [dropScope]="scope()"
            (onChange)="log.push('change')"
            (onClick)="log.push('click ' + $any($event.option).label + ' ' + $any($event.value))"
            (onDblClick)="log.push('double ' + $any($event.option).label)"
            (onFilter)="log.push('filter ' + $event.filter)"
            (onSelectAllChange)="log.push('all ' + $event.checked)"
            (onFocus)="log.push('focus')"
            (onBlur)="log.push('blur')"
            (onDrop)="dropped.push($event)"
        >
            @if (custom()) {
                <ng-template #item let-city let-index="index" let-selected="selected" let-disabled="disabled"><i>{{ index }} {{ city.code }} {{ selected }} {{ disabled }}</i></ng-template>
                <ng-template #header>Cities</ng-template>
                <ng-template #footer><u>Foot</u></ng-template>
                <ng-template #empty>None</ng-template>
                <ng-template #emptyfilter>Not found</ng-template>
                <ng-template #checkmark let-chosen><b>{{ chosen }}</b></ng-template>
            }
        </agl-listbox>
        @if (second()) {
            <agl-listbox ariaLabel="Second" [options]="others()" [dragdrop]="true" dropScope="cities" (onDrop)="dropped.push($event)" />
        }
        <button type="button" class="after">After</button>
    `
})
class Host {
    log: string[] = [];
    dropped: ListboxDropEvent<unknown>[] = [];
    control = new FormControl<unknown>(null, Validators.required);
    options = signal<unknown[]>(CITIES);
    others = signal<unknown[]>([]);
    field = signal<string | undefined>('code');
    dataKey = signal<string | undefined>(undefined);
    group = signal(false);
    multiple = signal(false);
    checkbox = signal(false);
    checkmark = signal(false);
    all = signal<boolean | null>(null);
    filter = signal(false);
    filterBy = signal<string | undefined>(undefined);
    metaKey = signal(false);
    onFocus = signal(false);
    first = signal(true);
    readonly = signal(false);
    virtual = signal(false);
    drags = signal(false);
    together = signal(false);
    scope = signal<string | undefined>(undefined);
    second = signal(false);
    custom = signal(false);
    lists = viewChildren(Listbox);
}

describe('Listbox', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-listbox') as HTMLElement;
        const list = () => root.querySelector('ul') as HTMLElement;
        const items = () => [...root.querySelectorAll<HTMLElement>('ul [role=option]')];
        const texts = () => items().map((item) => item.textContent!.trim());
        const chosen = () =>
            items()
                .filter((item) => item.getAttribute('aria-selected') === 'true')
                .map((item) => item.textContent!.trim());
        const option = (name: string, inside = root) => [...inside.querySelectorAll<HTMLElement>('[role=option]')].find((item) => item.textContent!.trim() === name)!;
        const marked = () => document.getElementById(list().getAttribute('aria-activedescendant') ?? '')?.textContent!.trim();
        const status = () => root.querySelector('[role=status]')!.textContent;
        const field = () => root.querySelector('input[type=search]') as HTMLInputElement;
        const click = async (element: Element, init: MouseEventInit = {}) => {
            element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, ...init }));
            await fixture.whenStable();
        };
        const press = async (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

            document.activeElement!.dispatchEvent(event);
            await fixture.whenStable();

            return event.defaultPrevented;
        };
        const focus = async () => {
            list().focus();
            await fixture.whenStable();
        };
        const type = async (text: string) => {
            field().focus();
            field().value = text;
            field().dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };

        return { fixture, host, root, list, items, texts, chosen, option, marked, status, field, click, press, focus, type };
    }

    describe('choosing', () => {
        it('takes a value from the application as it takes one from a user', async () => {
        const { fixture, host, chosen } = await setup();

        host.lists()[0].updateModel('HU');
        await fixture.whenStable();
        expect(host.control.value).toBe('HU');
        expect(chosen()).toEqual(['Hue']);
        expect(host.log).toEqual(['change']);
    });

    it('is a list with a name, and an option that is clicked is its value', async () => {
            const { host, list, option, click, chosen } = await setup();

            expect(list().getAttribute('role')).toBe('listbox');
            expect(list().getAttribute('aria-label')).toBe('City');
            expect(list().getAttribute('aria-required')).toBe('true');
            expect(list().hasAttribute('aria-multiselectable')).toBeFalse();
            await click(option('Hue'));
            expect(host.control.value).toBe('HU');
            expect(chosen()).toEqual(['Hue']);
            expect(host.log).toEqual(['click Hue null', 'change']);

            await click(option('Hanoi'));
            expect(host.control.value).toBe('HN');
            await click(option('Hanoi'));
            expect(host.control.value).toBeNull();
        });

        it('leaves an option that is out of use', async () => {
            const { host, option, click } = await setup();

            expect(option('Haiphong').getAttribute('aria-disabled')).toBe('true');
            await click(option('Haiphong'));
            expect(host.log).toEqual([]);
        });

        it('takes several, and tells how many', async () => {
            const { host, list, option, click, chosen, status } = await setup((host) => host.multiple.set(true));

            expect(list().getAttribute('aria-multiselectable')).toBe('true');
            await click(option('Hue'));
            await click(option('Dalat'));
            expect(host.control.value).toEqual(['HU', 'DL']);
            expect(chosen()).toEqual(['Hue', 'Dalat']);
            expect(status()).toBe('2 items selected');
            await click(option('Hue'));
            expect(host.control.value).toEqual(['DL']);
        });

        it('takes the place of what was chosen with metaKeySelection, unless a key is held or it is a finger', async () => {
            const { host, option, click } = await setup((host) => {
                host.multiple.set(true);
                host.metaKey.set(true);
            });

            await click(option('Hue'));
            await click(option('Dalat'));
            expect(host.control.value).toEqual(['DL']);
            await click(option('Hanoi'), { ctrlKey: true });
            expect(host.control.value).toEqual(['DL', 'HN']);
            option('Hue').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
            await click(option('Hue'));
            expect(host.control.value).toEqual(['DL', 'HN', 'HU']);
        });

        it('chooses all between two clicks with Shift', async () => {
            const { host, option, click } = await setup((host) => host.multiple.set(true));

            await click(option('Hanoi'));
            await click(option('Dalat'), { shiftKey: true });
            expect(host.control.value).toEqual(['HN', 'HU', 'DL']);
        });

        it('does not change what is chosen while it is readonly, or out of use', async () => {
            const { fixture, host, list, option, click } = await setup((host) => host.readonly.set(true));

            expect(list().getAttribute('aria-readonly')).toBe('true');
            await click(option('Hue'));
            expect(host.control.value).toBeNull();
            host.readonly.set(false);
            host.control.disable();
            await fixture.whenStable();
            expect(list().getAttribute('aria-disabled')).toBe('true');
            expect(list().hasAttribute('tabindex')).toBeFalse();
            await click(option('Hue'));
            expect(host.control.value).toBeNull();
        });

        it('is touched when the focus goes out of it', async () => {
            const { host, focus, fixture } = await setup();

            await focus();
            expect(host.control.touched).toBeFalse();
            (fixture.nativeElement.querySelector('.after') as HTMLElement).focus();
            expect(host.control.touched).toBeTrue();
            expect(host.log).toEqual(['focus', 'blur']);
        });

        it('shows a value that the form writes, also one that is only equal', async () => {
            const { fixture, host, chosen } = await setup((host) => host.field.set(undefined));

            host.control.setValue({ label: 'Hue', code: 'HU' });
            await fixture.whenStable();
            expect(chosen()).toEqual(['Hue']);
            host.dataKey.set('code');
            host.control.setValue({ code: 'DL' });
            await fixture.whenStable();
            expect(chosen()).toEqual(['Dalat']);
        });

        it('emits a double click', async () => {
            const { host, option } = await setup();

            option('Hue').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            option('Haiphong').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            expect(host.log).toEqual(['double Hue']);
        });
    });

    describe('all at once', () => {
        const several = (host: Host) => {
            host.multiple.set(true);
            host.checkbox.set(true);
        };
        const box = (root: HTMLElement) => root.querySelector('div.p-listbox-header input') as HTMLInputElement;

        it('chooses all that are in use, with one event, and none of them again', async () => {
            const { host, root, click, chosen } = await setup(several);

            await click(box(root));
            expect(host.control.value).toEqual(['HN', 'HU', 'DL']);
            expect(host.log).toEqual(['change']);
            expect(chosen()).toEqual(['Hanoi', 'Hue', 'Dalat']);
            await click(box(root));
            expect(host.control.value).toEqual([]);
        });

        it('keeps what is chosen and not seen', async () => {
            const { host, root, click, type } = await setup((host) => {
                several(host);
                host.filter.set(true);
                host.control.setValue(['DL']);
            });

            await type('ha');
            await click(box(root));
            expect(host.control.value).toEqual(['DL', 'HN']);
            await click(box(root));
            expect(host.control.value).toEqual(['DL']);
        });

        it('leaves it to the application with selectAll', async () => {
            const { host, root, click } = await setup((host) => {
                several(host);
                host.all.set(false);
            });

            await click(box(root));
            expect(host.log).toEqual(['all true']);
            expect(host.control.value).toBeNull();
        });

        it('shows a box in each option that cannot be reached by itself', async () => {
            const { items } = await setup(several);

            expect(items().every((item) => !!item.querySelector('agl-checkbox[inert]'))).toBeTrue();
        });
    });

    describe('keys', () => {
        it('go from option to option, past those out of use, and choose', async () => {
            const { host, focus, press, marked } = await setup();

            await focus();
            expect(marked()).toBe('Hanoi');
            expect(await press('ArrowDown')).toBeTrue();
            expect(marked()).toBe('Hue');
            await press('ArrowDown');
            expect(marked()).toBe('Dalat');
            await press('ArrowDown');
            expect(marked()).toBe('Dalat');
            await press(' ');
            expect(host.control.value).toBe('DL');
            await press('Home');
            await press('Enter');
            expect(host.control.value).toBe('HN');
            await press('End');
            expect(marked()).toBe('Dalat');
            await press('PageUp');
            expect(marked()).toBe('Hanoi');
        });

        it('begin at what is chosen', async () => {
            const { focus, marked } = await setup((host) => host.control.setValue('DL'));

            await focus();
            expect(marked()).toBe('Dalat');
        });

        it('mark none by themselves without autoOptionFocus', async () => {
            const { focus, marked, press } = await setup((host) => host.first.set(false));

            await focus();
            expect(marked()).toBeUndefined();
            await press('ArrowDown');
            expect(marked()).toBe('Hanoi');
        });

        it('choose on the way with selectOnFocus', async () => {
            const { host, focus, press } = await setup((host) => host.onFocus.set(true));

            await focus();
            expect(host.control.value).toBe('HN');
            await press('ArrowDown');
            expect(host.control.value).toBe('HU');
            await press('ArrowUp');
            expect(host.control.value).toBe('HN');
        });

        it('choose all on the way with Shift, and all with Control and A', async () => {
            const { host, focus, press } = await setup((host) => host.multiple.set(true));

            await focus();
            await press('Shift');
            await press('ArrowDown', { shiftKey: true });
            expect(host.control.value).toEqual(['HN', 'HU']);
            await press('ArrowUp', { shiftKey: true });
            expect(host.control.value).toEqual(['HN']);
            await press('End', { shiftKey: true, ctrlKey: true });
            expect(host.control.value).toEqual(['HN', 'HU', 'DL']);
            await press('Home');
            await press(' ');
            expect(host.control.value).toEqual(['HU', 'DL']);
            await press('a', { ctrlKey: true });
            expect(host.control.value).toEqual(['HN', 'HU', 'DL']);
        });

        it('find an option by its first letters', async () => {
            const { focus, press, marked } = await setup();

            await focus();
            await press('h');
            await press('u');
            expect(marked()).toBe('Hue');
        });

        it('are left to the page when they are not for the list', async () => {
            const { focus, press } = await setup();

            await focus();
            expect(await press('Tab')).toBeFalse();
            expect(await press('a', { ctrlKey: true })).toBeFalse();
            expect(await press('ArrowDown', { altKey: true })).toBeFalse();
        });

        it('stay at the option that is pressed', async () => {
            const { list, option, click, marked } = await setup((host) => host.control.setValue('HN'));

            option('Dalat').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            list().focus();
            await click(option('Dalat'));
            expect(marked()).toBe('Dalat');
        });
    });

    describe('narrowing down', () => {
        it('looks in the text of the options, and tells how many there are', async () => {
            const { host, type, texts, field, status } = await setup((host) => host.filter.set(true));

            expect(field().getAttribute('aria-label')).toBe('City');
            await type('ha');
            expect(texts()).toEqual(['Hanoi', 'Haiphong']);
            expect(status()).toContain('results');
            expect(host.log.at(-1)).toBe('filter ha');
            await type('x');
            expect(texts()).toEqual(['No results found']);
        });

        it('looks in other fields with filterBy, and among plain values', async () => {
            const { fixture, host, type, texts } = await setup((host) => {
                host.filter.set(true);
                host.filterBy.set('label, code');
            });

            await type('dl');
            expect(texts()).toEqual(['Dalat']);
            host.filterBy.set(undefined);
            host.options.set([1, 12, 3]);
            await fixture.whenStable();
            await type('1');
            expect(texts()).toEqual(['1', '12']);
        });

        it('goes through the options from the field', async () => {
            const { host, type, press, field } = await setup((host) => host.filter.set(true));
            const marked = () => document.getElementById(field().getAttribute('aria-activedescendant') ?? '')?.textContent!.trim();

            await type('h');
            await press('ArrowDown');
            expect(marked()).toBe('Hanoi');
            await press('ArrowDown');
            expect(await press('Enter')).toBeTrue();
            expect(host.control.value).toBe('HU');
            await press('ArrowLeft');
            expect(marked()).toBeUndefined();
        });

        it('shows all again with resetFilter', async () => {
            const { fixture, host, type, texts, field } = await setup((host) => host.filter.set(true));

            await type('hue');
            host.lists()[0].resetFilter();
            await fixture.whenStable();
            expect(texts().length).toBe(4);
            expect(field().value).toBe('');
        });
    });

    describe('groups', () => {
        const GROUPS = [
            { label: 'North', items: [CITIES[0], CITIES[2]] },
            { label: 'Centre', items: [CITIES[1], CITIES[3]] }
        ];

        it('have a name that is not an option, and keep it as they are narrowed down', async () => {
            const { root, focus, press, marked, items, type } = await setup((host) => {
                host.group.set(true);
                host.filter.set(true);
                host.options.set(GROUPS);
            });
            const names = () => [...root.querySelectorAll('[role=presentation]')].map((name) => name.textContent!.trim());

            expect(names()).toEqual(['North', 'Centre']);
            expect(items()[2].getAttribute('aria-posinset')).toBe('3');
            expect(items()[2].getAttribute('aria-setsize')).toBe('4');
            await focus();
            await press('ArrowDown');
            expect(marked()).toBe('Hue');
            await type('dalat');
            expect(names()).toEqual(['Centre']);
        });
    });

    describe('content', () => {
        it('comes from the templates', async () => {
            const { root, list, texts, type, fixture, host } = await setup((host) => {
                host.custom.set(true);
                host.filter.set(true);
                host.control.setValue('HU');
            });

            expect(texts()[1]).toBe('1 HU true false');
            expect(texts()[2]).toBe('2 HP false true');
            expect(root.querySelector('u')).not.toBeNull();
            expect(list().getAttribute('aria-labelledby')).toBeNull();
            await type('x');
            expect(texts()).toEqual(['Not found']);
            await type('');
            host.checkmark.set(true);
            await fixture.whenStable();
            expect(root.querySelectorAll('b')[1].textContent).toBe('true');
            host.options.set([]);
            await fixture.whenStable();
            expect(texts()).toEqual(['None']);
        });

        it('has a tick with checkmark', async () => {
            const { root } = await setup((host) => {
                host.checkmark.set(true);
                host.control.setValue('HU');
            });

            expect(root.querySelectorAll('svg[data-p-icon=check]').length).toBe(1);
            expect(root.querySelectorAll('svg[data-p-icon=blank]').length).toBe(3);
        });

        it('says that there is nothing, in an option that cannot be chosen', async () => {
            const { items, texts, focus, list, click, host } = await setup((host) => host.options.set([]));

            expect(texts()).toEqual(['No results found']);
            expect(items()[0].getAttribute('aria-disabled')).toBe('true');
            await focus();
            expect(document.activeElement).toBe(list());
            await click(items()[0]);
            expect(host.log).toEqual(['focus']);
        });

        it('draws only the options that are seen with virtualScroll, and scrolls to one', async () => {
            const { fixture, items, focus, press, marked } = await setup((host) => {
                host.virtual.set(true);
                host.options.set(Array.from({ length: 1000 }, (_, at) => ({ label: `City ${at}`, code: at })));
            });

            await waitUntil(() => items().length > 0, fixture);
            expect(items().length).toBeLessThan(100);
            await focus();
            await press('End');
            await waitUntil(() => marked() === 'City 999', fixture);
            expect(marked()).toBe('City 999');
        });
    });

    describe('moving', () => {
        // Over what other specs may have left in the page: the place is found by what is under the pointer.
        const drags = (host: Host) => {
            host.drags.set(true);
            (document.body.lastElementChild as HTMLElement).style.cssText = 'position: fixed; inset: 0 auto auto 0; z-index: 2147483647';
        };
        const at = (element: Element, share = 0.5) => {
            const { left, top, height } = element.getBoundingClientRect();

            return { clientX: left + 8, clientY: top + height * share };
        };
        const point = async (type: string, target: EventTarget, init: PointerEventInit) => {
            target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse', button: type === 'pointermove' ? -1 : 0, ...init }));
            await timersDue();
        };
        const drag = async (from: Element, to: Element, share: number, init: PointerEventInit = {}) => {
            await point('pointerdown', from, { ...at(from), ...init });
            await point('pointermove', from, { ...at(from, 0.9), ...init });
            await point('pointermove', window, { ...at(to, share), ...init });
        };

        it('goes to where the option is dropped, and tells it', async () => {
            const { fixture, host, root, option, texts, status, chosen } = await setup(drags);

            await drag(option('Hanoi'), option('Dalat'), 0.8);
            await fixture.whenStable();
            expect(option('Hanoi').className).toContain('p-listbox-option-dragged');
            expect(option('Dalat').className).toContain('p-listbox-option-drop-after');
            expect(root.querySelector('div.p-listbox-drag-preview')!.textContent!.trim()).toBe('Hanoi');
            await point('pointerup', window, at(option('Dalat'), 0.8));
            await fixture.whenStable();
            expect(texts()).toEqual(['Hue', 'Haiphong', 'Dalat', 'Hanoi']);
            expect(root.querySelector('div.p-listbox-drag-preview')).toBeNull();
            expect(root.querySelector('[class*=drop-]')).toBeNull();
            expect(chosen()).toEqual([]);
            expect(status()).toBe('Hanoi 4 / 4');

            const [event] = host.dropped;

            expect([event.previousIndex, event.currentIndex]).toEqual([0, 3]);
            expect(event.value.map((city) => (city as City).code)).toEqual(['HU', 'HP', 'DL', 'HN']);
            expect(event.container).toBe(event.previousContainer);
            expect(event.container.data).toBe(host.options());
        });

        it('stays where it was with Escape, and a small move is a click', async () => {
            const { fixture, host, root, option, texts, click } = await setup(drags);

            await drag(option('Hanoi'), option('Dalat'), 0.8);
            await point('keydown', window, {});
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await fixture.whenStable();
            expect(root.querySelector('div.p-listbox-drag-preview')).toBeNull();
            expect(texts()[0]).toBe('Hanoi');
            // The button is let go later, and the browser makes a click of that
            await timersDue();
            await point('pointerup', window, at(option('Hanoi')));
            await click(option('Hanoi'));
            expect(host.control.value).toBeNull();

            const from = at(option('Hue'));

            await point('pointerdown', option('Hue'), from);
            await point('pointermove', window, { ...from, clientX: from.clientX + 2 });
            await point('pointerup', window, from);
            await click(option('Hue'));
            expect(host.control.value).toBe('HU');
            expect(host.dropped).toEqual([]);
        });

        it('leaves the clicks of the page alone once the list is gone', async () => {
            const { fixture, option } = await setup(drags);
            const button = document.body.appendChild(document.createElement('button'));
            const clicked = jasmine.createSpy('click');

            await drag(option('Hanoi'), option('Dalat'), 0.8);
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            fixture.destroy();
            button.addEventListener('click', clicked);
            button.click();
            button.remove();
            expect(clicked).toHaveBeenCalledTimes(1);
        });

        it('waits for a finger to rest, and leaves the page to scroll until then', async () => {
            const { fixture, root, option, texts } = await setup(drags);
            const finger = { pointerType: 'touch' };
            const preview = () => root.querySelector('div.p-listbox-drag-preview');
            const scrolls = () => {
                const event = new Event('touchmove', { bubbles: true, cancelable: true });

                option('Hanoi').dispatchEvent(event);

                return !event.defaultPrevented;
            };

            await drag(option('Hanoi'), option('Dalat'), 0.8, finger);
            expect(preview()).toBeNull();
            expect(scrolls()).toBeTrue();
            await point('pointercancel', window, finger);

            await point('pointerdown', option('Hanoi'), { ...at(option('Hanoi')), ...finger });
            expect(scrolls()).toBeTrue();
            await waitUntil(() => !!preview(), fixture);
            expect(scrolls()).toBeFalse();
            await point('pointermove', window, { ...at(option('Hue'), 0.8), ...finger });
            await point('pointerup', window, finger);
            await fixture.whenStable();
            expect(texts().slice(0, 2)).toEqual(['Hue', 'Hanoi']);
            expect(scrolls()).toBeTrue();
        });

        it('takes all that is chosen with dragSelection', async () => {
            const { fixture, host, root, option, texts } = await setup((host) => {
                drags(host);
                host.multiple.set(true);
                host.together.set(true);
                host.control.setValue(['HN', 'DL']);
            });

            await drag(option('Hanoi'), option('Haiphong'), 0.2);
            await fixture.whenStable();
            expect(root.querySelector('span.p-listbox-drag-count')!.textContent).toBe('2');
            await point('pointerup', window, {});
            await fixture.whenStable();
            expect(texts()).toEqual(['Hue', 'Hanoi', 'Dalat', 'Haiphong']);
            expect(host.dropped[0].items.length).toBe(2);
        });

        it('goes to another list with the same dropScope, and to no other', async () => {
            const { fixture, host, option } = await setup((host) => {
                drags(host);
                host.scope.set('cities');
                host.second.set(true);
            });
            const second = fixture.nativeElement.querySelectorAll('agl-listbox')[1] as HTMLElement;
            const empty = second.querySelector('li')!;

            await drag(option('Hue'), empty, 0.5);
            await fixture.whenStable();
            expect(second.querySelector('ul.p-listbox-list-drop')).not.toBeNull();
            await point('pointerup', window, {});

            const [event] = host.dropped;

            expect([event.previousIndex, event.currentIndex, event.value.length, event.previousValue.length]).toEqual([1, 0, 1, 3]);
            host.options.set(event.previousValue);
            host.others.set(event.value);
            await fixture.whenStable();
            expect(option('Hue', second)).toBeDefined();

            host.scope.set(undefined);
            await fixture.whenStable();
            await drag(option('Hanoi'), option('Hue', second), 0.5);
            await point('pointerup', window, {});
            expect(host.dropped.length).toBe(1);
        });

        it('goes one place on with Alt and an arrow key, past what is hidden', async () => {
            const { fixture, host, focus, press, texts, marked, list } = await setup(drags);

            expect(list().getAttribute('aria-keyshortcuts')).toBe('Alt+ArrowUp Alt+ArrowDown');
            await focus();
            expect(await press('ArrowDown', { altKey: true })).toBeTrue();
            await press('ArrowDown', { altKey: true });
            expect(texts()).toEqual(['Hue', 'Haiphong', 'Hanoi', 'Dalat']);
            expect(marked()).toBe('Hanoi');
            await press('ArrowUp', { altKey: true });
            expect(texts()[1]).toBe('Hanoi');
            host.lists()[0].filterOptions.filter!('l');
            await fixture.whenStable();
            expect(texts()).toEqual(['Dalat']);
        });

        it('tells equal texts apart', async () => {
            const { host, option, focus, press, items } = await setup((host) => {
                drags(host);
                host.options.set(['A', 'Break', 'B', 'Break']);
            });

            expect(option('A')).toBeDefined();
            await focus();
            await press('End');
            await press('ArrowUp', { altKey: true });
            expect(items().map((item) => item.textContent!.trim())).toEqual(['A', 'Break', 'Break', 'B']);
            expect(host.dropped[0].previousIndex).toBe(3);
        });
    });

    it('moves what is chosen among what is seen', () => {
        const items = ['a', 'b', 'c', 'd', 'e'];
        const move = (chosen: string, to: 'up' | 'down' | 'top' | 'bottom', seen = items) => ɵmoveItems(items, seen, (item) => chosen.includes(item), to).join('');

        expect(move('cd', 'up')).toBe('acdbe');
        expect(move('ab', 'up')).toBe('abcde');
        expect(move('ac', 'up')).toBe('acbde');
        expect(move('ab', 'down')).toBe('cabde');
        expect(move('de', 'down')).toBe('abcde');
        expect(move('bd', 'top')).toBe('bdace');
        expect(move('bd', 'bottom')).toBe('acebd');
        // b and d are hidden, and stay the second and the fourth
        expect(move('e', 'up', ['a', 'c', 'e'])).toBe('abedc');
    });
});
