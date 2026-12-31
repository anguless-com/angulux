import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { focusComesFrom, settled, waitUntil } from '../spec-helpers';
import { TreeSelect } from './treeselect';

const files = (): TreeNode[] => [
    {
        key: 'docs',
        label: 'Documents',
        children: [
            { key: 'work', label: 'Work', children: [{ key: 'bills', label: 'Bills' }, { key: 'letter', label: 'Letter' }] },
            { key: 'home', label: 'Home' }
        ]
    },
    { key: 'pics', label: 'Pictures' },
    { key: 'music', label: 'Music' }
];

@Component({
    imports: [TreeSelect, ReactiveFormsModule],
    host: { '(keydown.escape)': "log.push('escape')" },
    template: `
        <button type="button" class="before">Before</button>
        <div>
            <agl-treeselect
                inputId="place"
                ariaLabel="Place"
                placeholder="Choose"
                [formControl]="control"
                [options]="options()"
                [selectionMode]="mode()"
                [display]="display()"
                [filter]="filter()"
                [filterInputAutoFocus]="fieldFirst()"
                [resetFilterOnHide]="resets()"
                [showClear]="true"
                [appendTo]="appendTo()"
                [virtualScroll]="virtual()"
                [virtualScrollItemSize]="30"
                scrollHeight="200px"
                (onShow)="log.push('show')"
                (onHide)="log.push('hide')"
                (onClear)="log.push('clear')"
                (onNodeSelect)="log.push('+' + $event.node.key)"
                (onNodeUnselect)="log.push('-' + $event.node.key)"
                (onFilter)="log.push('filter ' + $event.filter)"
            >
                @if (custom()) {
                    <ng-template #node let-node><i>{{ node.label }}!</i></ng-template>
                    <ng-template #footer><button type="button" class="more">More</button></ng-template>
                }
            </agl-treeselect>
        </div>
        <button type="button" class="after">After</button>
    `
})
class Host {
    log: string[] = [];
    control = new FormControl<TreeNode | TreeNode[] | null>(null, Validators.required);
    options = signal<TreeNode[] | undefined>(files());
    mode = signal<'single' | 'multiple' | 'checkbox'>('single');
    display = signal<'comma' | 'chip'>('comma');
    filter = signal(false);
    fieldFirst = signal(true);
    resets = signal(true);
    appendTo = signal<string | undefined>(undefined);
    virtual = signal(false);
    custom = signal(false);
    select = viewChild.required(TreeSelect);
}

describe('TreeSelect', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-treeselect') as HTMLElement;
        const input = root.querySelector('input') as HTMLInputElement;
        const node = (name: string) => document.querySelector(`[role=treeitem][aria-label="${name}"]`) as HTMLElement;
        const shown = () => [...document.querySelectorAll('[role=treeitem]')].map((item) => item.getAttribute('aria-label'));
        const click = async (element: Element | null) => {
            element!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };
        const press = async (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

            document.activeElement!.dispatchEvent(event);
            await fixture.whenStable();

            return event.defaultPrevented;
        };
        const at = () => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.className;
        const open = async () => {
            const shows = () => host.log.filter((event) => event === 'show').length;
            const before = shows();

            await click(root);
            // The panel comes a frame or two after the click.
            await waitUntil(() => shows() > before, fixture);
            await settled(fixture);
        };
        const text = () => root.querySelector('[aria-hidden]')!.textContent!.trim();

        return { fixture, host, root, input, node, shown, click, press, at, open, text };
    }

    it('opens on the way to what is chosen, with the focus there, and closes with the choice', async () => {
        const { host, input, node, shown, click, at, open, text } = await setup((host) => host.control.setValue(host.options()![0].children![0].children![1]));

        expect([text(), input.value, input.getAttribute('aria-expanded')]).toEqual(['Letter', 'Letter', 'false']);
        await open();
        expect(shown()).toEqual(['Documents', 'Work', 'Bills', 'Letter', 'Home', 'Pictures', 'Music']);
        expect([at(), input.getAttribute('aria-expanded')]).toEqual(['Letter', 'true']);
        expect(document.getElementById(input.getAttribute('aria-controls')!)).not.toBeNull();
        await click(node('Home').querySelector('div'));
        expect([host.control.value, text(), document.activeElement]).toEqual([host.options()![0].children![1], 'Home', input]);
        expect(host.log).toEqual(['show', '+home', 'hide']);
    });

    it('opens the way anew when it is shown again', async () => {
        const { node, shown, click, press, open } = await setup((host) => host.control.setValue(host.options()![0].children![0].children![1]));

        await open();
        await click(node('Work').querySelector('button svg'));
        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Music']);
        await press('Escape');
        await open();
        expect(shown()).toContain('Letter');
    });

    it('opens a node with its button and stays open', async () => {
        const { host, node, shown, click, open } = await setup();

        await open();
        await click(node('Documents').querySelector('button svg'));
        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Music']);
        expect([host.select().open(), host.control.value]).toEqual([true, null]);
    });

    it('is used with the keyboard', async () => {
        const { fixture, host, input, press, at } = await setup();

        focusComesFrom('keyboard');
        input.focus();
        await press('ArrowDown');
        await waitUntil(() => at() === 'Documents', fixture);
        await press('End');
        expect(at()).toBe('Music');
        await press('Escape');
        // A dialog that the field is in stays.
        expect([document.activeElement, host.log, host.control.value]).toEqual([input, ['show', 'hide'], null]);
        await settled(fixture);
        await press(' ');
        await waitUntil(() => at() === 'Documents', fixture);
        await press('ArrowDown');
        await press('Enter');
        expect((host.control.value as TreeNode).key).toBe('pics');
        expect(document.activeElement).toBe(input);
        expect(await press('Backspace')).toBeTrue();
        expect([host.control.value, host.log.at(-1)]).toEqual([null, 'clear']);
    });

    it('lets Tab go on past the field, wherever the panel is', async () => {
        const { fixture, host, input, press, at, open } = await setup((host) => {
            host.appendTo.set('body');
            host.custom.set(true);
        });

        await open();
        expect(at()).toBe('Documents');
        // The button under the tree is next: that is for the browser.
        expect(await press('Tab')).toBeFalse();
        expect(host.select().open()).toBeTrue();
        document.querySelector<HTMLElement>('.more')!.focus();
        expect(await press('Tab')).toBeFalse();
        expect([host.select().open(), document.activeElement]).toEqual([false, input]);
        await settled(fixture);
        await open();
        expect(await press('Tab', { shiftKey: true })).toBeTrue();
        expect([host.select().open(), document.activeElement]).toEqual([false, input]);
    });

    it('is touched once the panel closed, not on the way into it', async () => {
        const { host, input, root, press, open } = await setup();

        await open();
        expect([host.control.touched, root.className.includes('p-invalid')]).toEqual([false, false]);
        await press('Escape');
        expect([host.control.touched, input.getAttribute('aria-invalid')]).toEqual([true, 'true']);
    });

    it('marks a node that some of the value is in, whoever set the value', async () => {
        const { fixture, host, node, open, text } = await setup((host) => host.mode.set('checkbox'));
        const [docs] = host.options()!;

        host.control.setValue([docs.children![0].children![0], host.options()![1]]);
        await open();
        expect(text()).toBe('Bills, Pictures');
        expect(['Documents', 'Work', 'Bills', 'Letter', 'Pictures'].map((name) => node(name).getAttribute('aria-checked'))).toEqual(['mixed', 'mixed', 'true', 'false', 'true']);
        host.control.setValue([]);
        await fixture.whenStable();
        expect([docs.partialSelected, docs.expanded, text()]).toEqual([false, false, 'Choose']);
    });

    it('shows a chip for each node, and stays open for the next one', async () => {
        const { host, root, node, click, open } = await setup((host) => {
            host.mode.set('multiple');
            host.display.set('chip');
        });

        await open();
        await click(node('Music').querySelector('div'));
        await click(node('Pictures').querySelector('div'));
        expect([...root.querySelectorAll('agl-chip')].map((chip) => chip.textContent!.trim())).toEqual(['Music', 'Pictures']);
        expect(host.select().open()).toBeTrue();
        await click(root.querySelector('button[aria-label]'));
        expect([host.control.value, host.log.at(-1)]).toEqual([null, 'clear']);
    });

    it('narrows the nodes down, and may keep them so till the next time', async () => {
        const { fixture, host, shown, open, press, at } = await setup((host) => host.filter.set(true));
        const search = async (text: string) => {
            const field = document.querySelector('input[type=search]') as HTMLInputElement;

            field.value = text;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };

        await open();
        expect(document.activeElement!.getAttribute('type')).toBe('search');
        await search('bill');
        expect(shown()).toEqual(['Documents', 'Work', 'Bills']);
        await press('Escape');
        await settled(fixture);
        await open();
        expect(shown().length).toBe(3);
        expect(shown()).toEqual(['Documents', 'Pictures', 'Music']);
        host.resets.set(false);
        host.fieldFirst.set(false);
        await search('letter');
        await press('Escape');
        await settled(fixture);
        await open();
        expect(shown()).toEqual(['Documents', 'Work', 'Letter']);
        expect(at()).toBe('Documents');
        expect(host.log.filter((event) => event.startsWith('filter'))).toEqual(['filter bill', 'filter letter']);
    });

    it('goes to what is chosen among many nodes', async () => {
        const { fixture, host, root, click, at } = await setup((host) => {
            host.virtual.set(true);
            host.options.set(Array.from({ length: 500 }, (_, index) => ({ key: `${index}`, label: `Node ${index}` })));
        });

        host.control.setValue(host.options()![400]);
        await click(root);
        await waitUntil(() => at() === 'Node 400', fixture);
        expect(at()).toBe('Node 400');
    });

    it('takes a template for a node, and nodes that come later', async () => {
        const { fixture, host, node, open, text } = await setup((host) => {
            host.custom.set(true);
            host.options.set(undefined);
        });

        host.control.setValue({ key: 'bills', label: 'Bills' });
        await fixture.whenStable();
        expect(text()).toBe('Bills');
        host.options.set(files());
        await open();
        expect(node('Bills').textContent!.trim()).toBe('Bills!');
        expect(node('Bills').getAttribute('aria-selected')).toBe('true');
    });

    it('does not open while it is out of use', async () => {
        const { host, root, input, click } = await setup((host) => host.control.disable());

        await click(root);
        expect([host.select().open(), input.disabled]).toEqual([false, true]);
    });
});
