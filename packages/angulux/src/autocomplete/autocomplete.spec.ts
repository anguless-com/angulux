import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { settled, waitUntil } from '../spec-helpers';
import { AutoComplete } from './autocomplete';

interface Country {
    label: string;
    code: string;
    off?: boolean;
}

const COUNTRIES: Country[] = [
    { label: 'Vietnam', code: 'VN' },
    { label: 'Vanuatu', code: 'VU' },
    { label: 'Venezuela', code: 'VE', off: true },
    { label: 'Viti', code: 'VT' }
];

@Component({
    imports: [AutoComplete, ReactiveFormsModule],
    template: `
        <div [dir]="dir()">
            <agl-autocomplete
                inputId="country"
                ariaLabel="Country"
                placeholder="Search"
                [formControl]="control"
                [suggestions]="found()"
                [optionValue]="field()"
                optionDisabled="off"
                [group]="group()"
                [delay]="1"
                [dropdown]="dropdown()"
                [multiple]="multiple()"
                [typeahead]="typeahead()"
                [separator]="separator()"
                [addOnBlur]="addOnBlur()"
                [forceSelection]="force()"
                [autoOptionFocus]="first()"
                [completeOnFocus]="onFocus()"
                [virtualScroll]="virtual()"
                [virtualScrollItemSize]="virtual() ? 30 : undefined"
                [showClear]="true"
                (completeMethod)="find($event.query)"
                (onSelect)="log.push('+' + $any($event.value).label)"
                (onUnselect)="log.push('-' + ($any($event.value).label ?? $event.value))"
                (onAdd)="log.push('add ' + $event.value)"
                (onClear)="log.push('clear')"
                (onShow)="log.push('show')"
                (onHide)="log.push('hide')"
            >
                @if (custom()) {
                    <ng-template #item let-country let-index="index"><i>{{ index }} {{ country.code }}</i></ng-template>
                    <ng-template #selecteditem let-country><b>{{ country.code }}</b></ng-template>
                    <ng-template #footer><button type="button" class="more">More</button></ng-template>
                }
            </agl-autocomplete>
        </div>
        <button type="button" class="after">After</button>
    `
})
class Host {
    log: string[] = [];
    asked: string[] = [];
    control = new FormControl<unknown>(null, Validators.required);
    found = signal<unknown[]>([]);
    all: unknown[] = COUNTRIES;
    /** Whether the suggestions come at once. */
    quick = true;
    dir = signal<'ltr' | 'rtl'>('ltr');
    field = signal<string | undefined>(undefined);
    group = signal(false);
    dropdown = signal(false);
    multiple = signal(false);
    typeahead = signal(true);
    separator = signal<string | RegExp | undefined>(undefined);
    addOnBlur = signal(false);
    force = signal(false);
    first = signal(false);
    onFocus = signal(false);
    virtual = signal(false);
    custom = signal(false);
    autocomplete = viewChild.required(AutoComplete);

    find(query: string): void {
        this.asked.push(query);
        if (this.quick) this.answer(query);
    }

    answer(query: string): void {
        this.found.set(this.all.filter((option) => this.group() || String((option as Country).label ?? option).toLowerCase().startsWith(query.toLowerCase())));
    }
}

describe('AutoComplete', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-autocomplete') as HTMLElement;
        const input = () => root.querySelector('input') as HTMLInputElement;
        const shown = () => [...document.querySelectorAll('[role=option]')].map((item) => item.getAttribute('aria-label'));
        const option = (name: string) => document.querySelector(`[role=option][aria-label="${name}"]`) as HTMLElement;
        const chips = () => [...root.querySelectorAll('agl-chip')].map((chip) => chip.textContent!.trim());
        const marked = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');
        const click = async (element: Element | null) => {
            element!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
            await fixture.whenStable();
        };
        const press = async (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

            document.activeElement!.dispatchEvent(event);
            await fixture.whenStable();

            return event.defaultPrevented;
        };
        /** Types into the field, without waiting for the suggestions. */
        const type = async (text: string) => {
            input().focus();
            input().value = text;
            input().dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };
        const suggest = async (text: string) => {
            const asked = host.asked.length;

            await type(text);
            await waitUntil(() => host.asked.length > asked, fixture);
            await waitUntil(() => host.autocomplete().open(), fixture);
        };

        return { fixture, host, root, input, shown, option, chips, marked, click, press, type, suggest };
    }

    it('asks for suggestions as somebody types, and takes the one that is clicked', async () => {
        const { host, root, input, shown, option, click, type, suggest } = await setup();

        await type('');
        await suggest('v');
        expect(host.asked).toEqual(['v']);
        expect(shown()).toEqual(['Vietnam', 'Vanuatu', 'Venezuela', 'Viti']);
        expect(['aria-posinset', 'aria-setsize', 'aria-selected'].map((name) => option('Viti').getAttribute(name))).toEqual(['4', '4', 'false']);
        expect([input().getAttribute('aria-expanded'), document.getElementById(input().getAttribute('aria-controls')!)!.getAttribute('role')]).toEqual(['true', 'listbox']);
        expect(root.querySelector('[role=status]')!.textContent).toBe('Search results are available');
        // Free text is a value too.
        expect(host.control.value).toBe('v');
        await click(option('Venezuela'));
        expect(host.autocomplete().open()).toBeTrue();
        await click(option('Vanuatu'));
        expect([host.control.value, input().value, document.activeElement]).toEqual([COUNTRIES[1], 'Vanuatu', input()]);
        expect([host.autocomplete().open(), input().getAttribute('aria-controls')]).toEqual([false, null]);
        expect(host.log.filter((event) => event !== 'show')).toEqual(['clear', '+Vanuatu', 'hide']);
    });

    it('is used with the keyboard', async () => {
        const { host, input, marked, press, suggest } = await setup();

        await suggest('v');
        expect(marked()).toBeUndefined();
        await press('ArrowDown');
        expect(marked()).toBe('Vietnam');
        await press('ArrowDown');
        await press('ArrowDown');
        // The one that is out of use is passed over.
        expect(marked()).toBe('Viti');
        await press('ArrowDown');
        await press('ArrowUp');
        expect(marked()).toBe('Vanuatu');
        await press('Home');
        expect([marked(), input().selectionStart]).toEqual([undefined, 0]);
        await press('ArrowUp');
        expect(marked()).toBe('Viti');
        expect(await press('Enter')).toBeTrue();
        expect([input().value, host.autocomplete().open()]).toEqual(['Viti', false]);
        // The form is sent with the next one.
        expect(await press('Enter')).toBeFalse();
    });

    it('closes with Escape and opens again with the same suggestions', async () => {
        const { host, shown, press, suggest } = await setup();

        await suggest('vi');
        expect(await press('Escape')).toBeTrue();
        expect([host.autocomplete().open(), await press('Escape')]).toEqual([false, false]);
        await press('ArrowDown');
        expect([host.autocomplete().open(), host.asked, shown()]).toEqual([true, ['vi'], ['Vietnam', 'Viti']]);
    });

    it('leaves the keys to the window in which a letter is put together', async () => {
        const { host, press, suggest } = await setup((host) => host.first.set(true));

        await suggest('v');
        expect(await press('Enter', { isComposing: true })).toBeFalse();
        expect([host.control.value, host.autocomplete().open()]).toEqual(['v', true]);
    });

    it('does not open for somebody who went on', async () => {
        const { fixture, host, type } = await setup((host) => (host.quick = false));

        await type('v');
        await waitUntil(() => host.asked.length === 1, fixture);
        expect(host.autocomplete().loading()).toBeTrue();
        fixture.nativeElement.querySelector('.after').focus();
        host.answer('v');
        await fixture.whenStable();
        expect([host.autocomplete().loading(), host.autocomplete().open()]).toEqual([false, false]);
    });

    it('says so when nothing was found', async () => {
        const { fixture, host, input, shown, press, suggest } = await setup();

        await suggest('x');
        await settled(fixture);
        expect(shown()).toEqual([]);
        expect(input().getAttribute('aria-controls')).toBeNull();
        expect(document.querySelector('agl-overlay')!.textContent!.trim()).toBe('No results found');
        await press('ArrowDown');
        expect(await press('Enter')).toBeTrue();
        expect(host.control.value).toBe('x');
    });

    it('shows all with its button, and with the arrow down key', async () => {
        const { host, root, input, shown, marked, click, press } = await setup((host) => host.dropdown.set(true));
        const button = root.querySelector('button[aria-expanded]') as HTMLButtonElement;

        host.control.setValue(COUNTRIES[1]);
        await click(button);
        expect([host.asked, shown().length, document.activeElement, button.tabIndex, !!button.getAttribute('aria-label')]).toEqual([[''], 4, input(), -1, true]);
        await press('ArrowDown');
        expect(marked()).toBe('Vanuatu');
        await click(button);
        expect(host.autocomplete().open()).toBeFalse();
        await press('ArrowDown');
        expect([host.asked, host.autocomplete().open()]).toEqual([['', ''], true]);
    });

    it('asks on focus when it is to, and not after a choice', async () => {
        const { host, input, option, click } = await setup((host) => host.onFocus.set(true));

        input().focus();
        expect(host.asked).toEqual(['']);
        await TestBed.tick();
        await click(option('Viti'));
        expect([host.asked.length, host.autocomplete().open()]).toEqual([1, false]);
    });

    it('takes only a suggestion with forceSelection', async () => {
        const { fixture, host, input, option, press, click, type, suggest } = await setup((host) => host.force.set(true));
        const leave = async () => {
            fixture.nativeElement.querySelector('.after').focus();
            await fixture.whenStable();
        };

        await suggest('v');
        expect(host.control.value).toBeNull();
        await click(option('Vietnam'));
        await suggest('va');
        // Still what was chosen, till the field is left.
        expect([host.control.value, input().value]).toEqual([COUNTRIES[0], 'va']);
        await press('Escape');
        expect(input().value).toBe('va');
        await leave();
        expect([host.control.value, input().value]).toEqual([null, '']);
        await suggest('VITI');
        await press('Tab');
        await leave();
        expect([host.control.value, input().value]).toEqual([COUNTRIES[3], 'Viti']);
        await type('');
        expect(host.control.value).toBeNull();
    });

    it('waits for the suggestions of a text before it takes it out with forceSelection', async () => {
        const { fixture, host, input, type } = await setup((host) => {
            host.force.set(true);
            host.quick = false;
        });
        const leave = async () => {
            fixture.nativeElement.querySelector('.after').focus();
            await fixture.whenStable();
        };

        await type('viti');
        await leave();
        expect(input().value).toBe('viti');
        await waitUntil(() => host.asked.length === 1, fixture);
        host.answer('viti');
        await fixture.whenStable();
        expect([host.control.value, input().value, host.autocomplete().open()]).toEqual([COUNTRIES[3], 'Viti', false]);

        await type('vix');
        await waitUntil(() => host.asked.length === 2, fixture);
        await leave();
        host.answer('vix');
        await fixture.whenStable();
        expect([host.control.value, input().value, host.autocomplete().open()]).toEqual([null, '', false]);
    });

    it('keeps a value that is not among the suggestions with forceSelection', async () => {
        const { fixture, host, root, input, press, click } = await setup((host) => {
            host.force.set(true);
            host.dropdown.set(true);
            host.all = COUNTRIES.slice(1);
            host.control.setValue(COUNTRIES[0]);
        });

        await click(root.querySelector('button[aria-expanded]'));
        await press('Escape');
        fixture.nativeElement.querySelector('.after').focus();
        await fixture.whenStable();
        expect([host.control.value, input().value]).toEqual([COUNTRIES[0], 'Vietnam']);
    });

    it('gives the form the value of an option, and finds the option of a value', async () => {
        const { fixture, host, input, option, click, suggest } = await setup((host) => {
            host.field.set('code');
            host.control.setValue('VU');
        });

        expect(input().value).toBe('VU');
        host.found.set(COUNTRIES);
        await fixture.whenStable();
        expect(input().value).toBe('Vanuatu');
        await suggest('v');
        await click(option('Viti'));
        expect([host.control.value, input().value]).toEqual(['VT', 'Viti']);
        host.control.setValue('VN');
        expect(input().value).toBe('Vietnam');
        host.control.reset();
        expect(input().value).toBe('');
    });

    it('has several values, which are taken out with the keyboard too', async () => {
        const { host, root, input, option, chips, click, press, suggest } = await setup((host) => host.multiple.set(true));
        const names = () => (host.control.value as Country[]).map(({ code }) => code);

        for (const name of ['Vietnam', 'Vanuatu', 'Viti', 'Viti']) {
            await suggest('v');
            await click(option(name));
        }
        expect([names(), chips(), input().value, input().placeholder]).toEqual([['VN', 'VU', 'VT'], ['Vietnam', 'Vanuatu', 'Viti'], '', '']);
        expect([...root.querySelectorAll('button')].map((button) => button.tabIndex)).toEqual([-1, -1, -1, -1]);
        await press('ArrowLeft');
        expect(document.activeElement!.getAttribute('aria-label')).toBe('Remove Viti');
        await press('ArrowLeft');
        await press('Delete');
        expect([names(), document.activeElement!.getAttribute('aria-label')]).toEqual([['VN', 'VT'], 'Remove Viti']);
        await press('ArrowRight');
        expect(document.activeElement).toBe(input());
        await press('Backspace');
        expect(names()).toEqual(['VN']);
        await click(root.querySelector('agl-chip button'));
        expect([names(), document.activeElement]).toEqual([[], input()]);
        expect(host.log.filter((event) => /[+-]/.test(event))).toEqual(['+Vietnam', '+Vanuatu', '+Viti', '-Vanuatu', '-Viti', '-Vietnam']);
    });

    it('takes texts as values without suggestions', async () => {
        const { fixture, host, input, chips, press, type } = await setup((host) => {
            host.multiple.set(true);
            host.typeahead.set(false);
            host.separator.set(',');
            host.addOnBlur.set(true);
        });

        expect([input().getAttribute('role'), input().getAttribute('aria-expanded')]).toEqual([null, null]);
        await type('one');
        expect(await press('Enter')).toBeTrue();
        // An empty field sends the form.
        expect(await press('Enter')).toBeFalse();
        await type('two, one,thr');
        expect([chips(), input().value]).toEqual([['one', 'two'], 'thr']);

        const data = new DataTransfer();
        data.setData('text', 'four,two, five');
        input().dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
        await fixture.whenStable();
        expect(chips()).toEqual(['one', 'two', 'four', 'five']);
        await type('six');
        fixture.nativeElement.querySelector('.after').focus();
        await fixture.whenStable();
        expect([host.control.value, input().value]).toEqual([['one', 'two', 'four', 'five', 'six'], '']);
        expect(host.log).toEqual(['add one', 'add two', 'add four', 'add five', 'add six']);
    });

    it('is empty again with its button', async () => {
        const { host, root, input, click } = await setup((host) => host.control.setValue(COUNTRIES[0]));

        await click(root.querySelector('button'));
        expect([host.control.value, input().value, host.log, document.activeElement]).toEqual([null, '', ['clear'], input()]);
        expect(root.querySelector('button')).toBeNull();
    });

    it('shows groups, whose names cannot be chosen', async () => {
        const { host, shown, option, marked, press, suggest } = await setup((host) => {
            host.group.set(true);
            host.all = [
                { label: 'Asia', items: COUNTRIES.slice(0, 1) },
                { label: 'Oceania', items: [COUNTRIES[1], COUNTRIES[3]] }
            ];
        });

        await suggest('v');
        expect(shown()).toEqual(['Vietnam', 'Vanuatu', 'Viti']);
        expect([...document.querySelectorAll('[role=listbox] > li')].map((item) => item.textContent!.trim())).toEqual(['Asia', 'Vietnam', 'Oceania', 'Vanuatu', 'Viti']);
        expect([option('Vanuatu').getAttribute('aria-posinset'), option('Vanuatu').getAttribute('aria-setsize')]).toEqual(['2', '3']);
        await press('ArrowDown');
        await press('ArrowDown');
        expect(marked()).toBe('Vanuatu');
        await press('Enter');
        expect(host.control.value).toBe(COUNTRIES[1]);
    });

    it('takes templates', async () => {
        const { host, option, chips, click, suggest } = await setup((host) => {
            host.custom.set(true);
            host.multiple.set(true);
        });

        await suggest('v');
        expect([option('Viti').textContent!.trim(), !!document.querySelector('.more')]).toEqual(['3 VT', true]);
        await click(option('Viti'));
        expect([chips(), host.control.value]).toEqual([['VT'], [COUNTRIES[3]]]);
    });

    it('goes to an option that is not in the page yet', async () => {
        const { fixture, host, shown, marked, press, suggest } = await setup((host) => {
            host.virtual.set(true);
            host.all = Array.from({ length: 500 }, (_, index) => `Node ${index}`);
        });

        await suggest('node');
        await waitUntil(() => shown().length > 3, fixture);
        expect(shown().length).toBeLessThan(60);
        await press('ArrowUp');
        await waitUntil(() => marked() === 'Node 499', fixture);
        expect(marked()).toBe('Node 499');
        await press('Enter');
        expect(host.control.value).toBe('Node 499');
    });

    it('is out of use with its buttons', async () => {
        const { host, root, input, click } = await setup((host) => {
            host.multiple.set(true);
            host.dropdown.set(true);
            host.control.setValue([COUNTRIES[0]]);
            host.control.disable();
        });

        await click(root);
        expect([input().disabled, [...root.querySelectorAll('button')].map(({ disabled }) => disabled), host.asked]).toEqual([true, [true], []]);
    });
});
