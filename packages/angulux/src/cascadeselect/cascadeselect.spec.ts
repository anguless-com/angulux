import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { settled, waitUntil } from '../spec-helpers';
import { CascadeSelect } from './cascadeselect';

const COUNTRIES = [
    {
        name: 'Australia',
        states: [
            { name: 'New South Wales', cities: [{ cname: 'Sydney', code: 'SY' }, { cname: 'Newcastle', code: 'NE' }] },
            { name: 'Queensland', cities: [{ cname: 'Brisbane', code: 'BR' }, { cname: 'Townsville', code: 'TO', off: true }] }
        ]
    },
    { name: 'Canada', states: [{ name: 'Quebec', cities: [{ cname: 'Montreal', code: 'MO' }] }] }
];

@Component({
    imports: [CascadeSelect, ReactiveFormsModule],
    template: `
        <div [dir]="dir()">
            <label for="city">City</label>
            <agl-cascadeselect
                inputId="city"
                [formControl]="control"
                [options]="options()"
                optionLabel="cname"
                optionValue="code"
                optionGroupLabel="name"
                [optionGroupChildren]="['states', 'cities']"
                optionDisabled="off"
                placeholder="Choose a city"
                [showClear]="true"
                [loading]="loading()"
                breakpoint="1px"
                (onChange)="log.push('change ' + $event.value)"
                (onGroupChange)="log.push('group')"
                (onShow)="log.push('show')"
                (onHide)="log.push('hide')"
                (onClear)="log.push('clear')"
            />
        </div>
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    loading = signal(false);
    options = signal<unknown[]>(COUNTRIES);
    control = new FormControl<string | null>(null);
}

describe('CascadeSelect', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        const root = fixture.nativeElement.querySelector('agl-cascadeselect') as HTMLElement;
        const shown = () => [...root.querySelectorAll('[role=treeitem]')].map((item) => item.getAttribute('aria-label'));
        const option = (name: string) => root.querySelector(`[role=treeitem][aria-label="${name}"]`) as HTMLElement;
        const marked = () => document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');
        const press = async (...keys: string[]) => {
            for (const key of keys) {
                input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
                await fixture.whenStable();
            }

            return marked();
        };
        const click = async (element: Element | null) => {
            (element as HTMLElement).click();
            await settled(fixture);
        };

        return { fixture, host, input, root, shown, option, marked, press, click };
    }

    it('is a field with a name, and says what is chosen', async () => {
        const { fixture, host, input, root } = await setup();

        expect(input.getAttribute('role')).toBe('combobox');
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(input.labels![0].textContent).toBe('City');
        expect(root.textContent).toContain('Choose a city');
        host.control.setValue('BR');
        await fixture.whenStable();
        expect(input.value).toBe('Brisbane');
        expect(root.textContent).toContain('Brisbane');
        expect(host.log).toEqual([]);
    });

    it('opens group after group, and chooses', async () => {
        const { fixture, host, input, root, shown, option, click } = await setup();

        await click(root);
        // The panel says so as it comes in, a frame later.
        await waitUntil(() => host.log.includes('show'), fixture);
        expect(input.getAttribute('aria-expanded')).toBe('true');
        expect(document.getElementById(input.getAttribute('aria-controls')!)?.getAttribute('role')).toBe('tree');
        expect(shown()).toEqual(['Australia', 'Canada']);
        await click(option('Australia').firstElementChild);
        await click(option('Queensland').firstElementChild);
        expect(shown()).toEqual(['Australia', 'New South Wales', 'Queensland', 'Brisbane', 'Townsville', 'Canada']);
        expect(option('Queensland').getAttribute('aria-expanded')).toBe('true');
        await click(option('Townsville').firstElementChild);
        expect(host.control.value).toBeNull();
        await click(option('Brisbane').firstElementChild);
        expect(host.control.value).toBe('BR');
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(host.log).toEqual(['show', 'group', 'group', 'change BR', 'hide']);
    });

    it('goes through the groups with the keyboard', async () => {
        const { host, input, press } = await setup();

        input.focus();
        expect(await press('ArrowDown')).toBe('Australia');
        expect(await press('ArrowRight')).toBe('New South Wales');
        expect(await press('End', 'ArrowRight')).toBe('Brisbane');
        expect(await press('ArrowLeft')).toBe('Queensland');
        expect(await press('ArrowLeft', 'c')).toBe('Canada');
        expect(await press('Enter', 'Enter')).toBe('Montreal');
        await press('Enter');
        expect(host.control.value).toBe('MO');
        expect(document.activeElement).toBe(input);
    });

    it('turns the arrows round where text goes from right to left', async () => {
        const { input, press } = await setup((host) => host.dir.set('rtl'));

        input.focus();
        expect(await press('ArrowDown', 'ArrowLeft')).toBe('New South Wales');
        expect(await press('ArrowRight')).toBe('Australia');
    });

    it('opens where the value is, and closes with Escape alone', async () => {
        const { host, input, shown, marked, press } = await setup((host) => host.control.setValue('NE'));
        const outside = jasmine.createSpy();

        document.addEventListener('keydown', outside);
        input.focus();
        await press('Enter');
        expect(marked()).toBe('Newcastle');
        expect(shown()).toContain('Sydney');
        outside.calls.reset();
        await press('Escape');
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(outside).not.toHaveBeenCalled();
        expect(host.control.value).toBe('NE');
        document.removeEventListener('keydown', outside);
    });

    it('gives the value up with its button', async () => {
        const { fixture, host, root, click } = await setup((host) => host.control.setValue('NE'));
        const button = root.querySelector('button')!;

        expect(button.getAttribute('aria-label')).toBeTruthy();
        await click(button);
        expect(host.control.value).toBeNull();
        expect(host.log).toEqual(['change null', 'clear']);
        await fixture.whenStable();
        expect(root.querySelector('button')).toBeNull();
    });

    it('does not open while its options are still to come, nor when it is disabled', async () => {
        const { fixture, host, input, root, click } = await setup((host) => host.loading.set(true));

        await click(root);
        expect(input.getAttribute('aria-expanded')).toBe('false');
        host.loading.set(false);
        host.control.disable();
        await fixture.whenStable();
        await click(root);
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(input.disabled).toBeTrue();
    });

    it('says that there is nothing to choose', async () => {
        const { root, click } = await setup((host) => host.options.set([]));

        await click(root);
        expect(root.querySelector('[role=tree]')).toBeNull();
        expect(root.querySelector('[role=status]')!.textContent).toBeTruthy();
        expect(root.textContent).toContain('No results found');
    });
});
