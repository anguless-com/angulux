import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TreeDragDropService, TreeNode } from '@anguless/angulux/api';
import { waitUntil } from '../spec-helpers';
import { Tree } from './tree';
import type { TreeNodeDropEvent } from '@anguless/angulux/types/tree';

const files = (): TreeNode[] => [
    {
        key: 'docs',
        label: 'Documents',
        expanded: true,
        children: [
            { key: 'work', label: 'Work', children: [{ key: 'bills', label: 'Bills' }, { key: 'letter', label: 'Letter' }] },
            { key: 'home', label: 'Home' }
        ]
    },
    { key: 'pics', label: 'Pictures', children: [{ key: 'cat', label: 'Cat' }, { key: 'dog', label: 'Dog', selectable: false }] },
    { key: 'music', label: 'Música' }
];

@Component({
    imports: [Tree],
    providers: [TreeDragDropService],
    template: `
        <div [dir]="dir()">
            <agl-tree
                #tree
                ariaLabel="Files"
                [value]="value()"
                [selectionMode]="mode()"
                [(selection)]="selection"
                [(contextMenuSelection)]="marked"
                [contextMenu]="menu"
                [contextMenuSelectionMode]="menuMode()"
                [metaKeySelection]="metaKey()"
                [propagateSelectionDown]="down()"
                [filter]="true"
                [filterMode]="filterMode()"
                filterPlaceholder="Search"
                [draggableNodes]="true"
                [droppableNodes]="true"
                draggableScope="files"
                droppableScope="files"
                [validateDrop]="asks()"
                [virtualScroll]="virtual()"
                [virtualScrollItemSize]="30"
                scrollHeight="300px"
                (onNodeSelect)="log.push('+' + $event.node.key)"
                (onNodeUnselect)="log.push('-' + $event.node.key)"
                (onNodeExpand)="log.push('open ' + $event.node.key)"
                (onNodeCollapse)="log.push('close ' + $event.node.key)"
                (onNodeDrop)="dropped = $event"
            >
                <ng-template #empty>Nothing here</ng-template>
            </agl-tree>
        </div>
        <agl-tree class="other" ariaLabel="Other" [value]="other" [droppableNodes]="true" [droppableScope]="['files', 'more']">
            <ng-template #node let-node><b>{{ node.label }}</b><input aria-label="Name" /></ng-template>
        </agl-tree>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    value = signal<TreeNode[]>(files());
    other: TreeNode[] = [{ key: 'bin', label: 'Bin' }];
    mode = signal<'single' | 'multiple' | 'checkbox' | null>(null);
    selection = signal<TreeNode | TreeNode[] | null | undefined>(null);
    marked = signal<TreeNode | null>(null);
    menuMode = signal<'separate' | 'joint'>('joint');
    metaKey = signal(false);
    down = signal(true);
    filterMode = signal('lenient');
    asks = signal(false);
    virtual = signal(false);
    dropped: TreeNodeDropEvent | undefined;
    menu = { show: jasmine.createSpy(), hideCallback: undefined as (() => void) | undefined };
    tree = viewChild.required<Tree>('tree');
}

describe('Tree', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-tree') as HTMLElement;
        const node = (name: string, scope: HTMLElement = root) => scope.querySelector(`[role=treeitem][aria-label="${name}"]`) as HTMLElement;
        const content = (name: string, scope: HTMLElement = root) => node(name, scope).querySelector(':scope > div') as HTMLElement;
        const shown = (scope: HTMLElement = root) => [...scope.querySelectorAll('[role=treeitem]')].map((item) => item.getAttribute('aria-label'));
        const click = async (element: HTMLElement, init: MouseEventInit = {}) => {
            element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
            await fixture.whenStable();
        };
        const press = async (...keys: string[]) => {
            for (const key of keys) {
                document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
                await fixture.whenStable();
            }

            return document.activeElement!.getAttribute('aria-label');
        };
        const keys = () => ([host.selection() ?? []].flat() as TreeNode[]).map(({ key }) => key);
        const checked = () => [...root.querySelectorAll('[role=treeitem]')].map((item) => `${item.getAttribute('aria-label')} ${item.getAttribute('aria-checked')}`);
        const search = async (text: string) => {
            const field = root.querySelector('input[type=search]') as HTMLInputElement;

            field.value = text;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };
        const drag = async (type: string, element: HTMLElement, place = 0.5) => {
            const { left, top, height } = element.getBoundingClientRect();
            const event = new DragEvent(type, { bubbles: true, cancelable: true, clientX: left + 5, clientY: top + height * place, dataTransfer: new DataTransfer() });

            element.dispatchEvent(event);
            await fixture.whenStable();

            return event;
        };

        return { fixture, host, root, node, content, shown, click, press, keys, checked, search, drag };
    }

    it('says of each node where it is, and is one stop for Tab', async () => {
        const { root, node, shown } = await setup();
        const said = (name: string) => ['level', 'posinset', 'setsize', 'expanded'].map((what) => node(name).getAttribute(`aria-${what}`));

        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Música']);
        expect(said('Documents')).toEqual(['1', '1', '3', 'true']);
        expect(said('Home')).toEqual(['2', '2', '2', null]);
        expect(said('Pictures')).toEqual(['1', '2', '3', 'false']);
        expect(root.querySelector('[role=tree]')!.getAttribute('aria-label')).toBe('Files');
        expect([...root.querySelectorAll('[role=treeitem]')].map((item) => (item as HTMLElement).tabIndex)).toEqual([0, -1, -1, -1, -1]);
    });

    it('is gone through with the keyboard, opened and closed', async () => {
        const { host, node, press } = await setup();

        node('Documents').focus();
        expect(await press('ArrowDown')).toBe('Work');
        expect(await press('ArrowRight')).toBe('Work');
        expect(await press('ArrowRight')).toBe('Bills');
        expect(await press('ArrowLeft')).toBe('Work');
        expect(await press('ArrowLeft', 'ArrowLeft')).toBe('Documents');
        expect(await press('End')).toBe('Música');
        expect(await press('p')).toBe('Pictures');
        expect(node('Pictures').tabIndex).toBe(0);
        expect(node('Documents').tabIndex).toBe(-1);
        // With nothing to choose Enter opens.
        await press('Enter');
        expect(host.log).toEqual(['open work', 'close work', 'open pics']);
        expect(await press('Home')).toBe('Documents');
    });

    it('turns the arrows round where text goes from right to left', async () => {
        const { host, node, press } = await setup((host) => host.dir.set('rtl'));

        node('Pictures').focus();
        await press('ArrowLeft');
        expect(host.log).toEqual(['open pics']);
        expect(await press('ArrowLeft')).toBe('Cat');
        expect(await press('ArrowRight')).toBe('Pictures');
    });

    it('opens with its button, which is not the choice of the node', async () => {
        const { host, root, node, shown, click } = await setup((host) => host.mode.set('single'));

        await click(node('Pictures').querySelector('button')!);
        expect(shown()).toContain('Cat');
        expect(host.selection()).toBeNull();
        expect(document.activeElement).toBe(node('Pictures'));
        expect(root.querySelectorAll('[role=group]').length).toBe(2);
    });

    it('chooses one node, and gives it up', async () => {
        const { host, node, content, click, keys } = await setup((host) => host.mode.set('single'));

        await click(content('Home'));
        expect(keys()).toEqual(['home']);
        expect(node('Home').getAttribute('aria-selected')).toBe('true');
        await click(content('Música'));
        expect(keys()).toEqual(['music']);
        expect(node('Home').getAttribute('aria-selected')).toBe('false');
        await click(content('Música'));
        expect(host.selection()).toBeNull();
        expect(host.log).toEqual(['+home', '+music', '-music']);
    });

    it('chooses several, and with the meta key only then', async () => {
        const { fixture, host, node, content, click, press, keys } = await setup((host) => host.mode.set('multiple'));

        await click(content('Home'));
        node('Work').focus();
        await press(' ');
        expect(keys()).toEqual(['home', 'work']);
        host.metaKey.set(true);
        await fixture.whenStable();
        await click(content('Música'));
        expect(keys()).toEqual(['music']);
        await click(content('Home'), { ctrlKey: true });
        expect(keys()).toEqual(['music', 'home']);
        // A finger has no keys.
        content('Work').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
        await click(content('Work'));
        expect(keys()).toEqual(['music', 'home', 'work']);
    });

    it('checks what is in a node with it, and what it is in once all of that is', async () => {
        const { host, content, click, keys, checked } = await setup((host) => {
            host.mode.set('checkbox');
            host.value()[0].children![0].expanded = true;
        });
        const changes: unknown[] = [];

        host.tree().selection.subscribe((selection) => changes.push(selection));
        await click(content('Bills'));
        expect(checked()).toEqual(['Documents mixed', 'Work mixed', 'Bills true', 'Letter false', 'Home false', 'Pictures false', 'Música false']);
        await click(content('Letter'));
        expect(keys()).toEqual(['bills', 'letter', 'work']);
        await click(content('Documents'));
        expect(keys()).toEqual(['bills', 'letter', 'work', 'docs', 'home']);
        await click(content('Bills'));
        expect(keys()).toEqual(['letter', 'home']);
        expect(checked().slice(0, 2)).toEqual(['Documents mixed', 'Work mixed']);
        // Each click is one change.
        expect(changes.length).toBe(4);
    });

    it('checks a node by itself when it is not to go down', async () => {
        const { content, click, keys } = await setup((host) => {
            host.mode.set('checkbox');
            host.down.set(false);
        });

        await click(content('Pictures'));
        expect(keys()).toEqual(['pics']);
    });

    it('does not choose a node that is out of use', async () => {
        const { host, node, content, click } = await setup((host) => {
            host.mode.set('single');
            host.value()[1].expanded = true;
        });

        await click(content('Dog'));
        expect(host.selection()).toBeNull();
        expect(node('Dog').hasAttribute('aria-selected')).toBeFalse();
    });

    it('narrows the nodes down, whatever their accents, and leaves them as they were', async () => {
        const { host, root, shown, search } = await setup();

        await search('musica');
        expect(shown()).toEqual(['Música']);
        await search('bill');
        expect(shown()).toEqual(['Documents', 'Work', 'Bills']);
        await search('nowhere');
        expect(shown()).toEqual([]);
        expect(root.textContent).toContain('Nothing here');
        await search('');
        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Música']);
        expect(host.value()[0].children![0].expanded).toBeUndefined();
    });

    it('keeps what is in a node that is found, or not', async () => {
        const { fixture, host, node, shown, click, search } = await setup();

        await search('work');
        await click(node('Work').querySelector('button')!);
        expect(shown()).toEqual(['Documents', 'Work', 'Bills', 'Letter']);
        host.filterMode.set('strict');
        await fixture.whenStable();
        expect(shown()).toEqual(['Documents', 'Work']);
    });

    it('checks only what is seen of the nodes in one, and chooses the nodes of the application', async () => {
        const { host, content, click, keys, checked, search } = await setup((host) => host.mode.set('checkbox'));

        await search('bill');
        await click(content('Work'));
        expect(keys()).toEqual(['bills']);
        expect((host.selection() as TreeNode[])[0]).toBe(host.value()[0].children![0].children![0]);
        expect(checked()).toEqual(['Documents mixed', 'Work mixed', 'Bills true']);
    });

    it('opens a menu about the node under the pointer', async () => {
        const { fixture, host, content, keys } = await setup((host) => host.mode.set('multiple'));
        const open = async (name: string) => {
            content(name).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };

        await open('Home');
        expect(host.menu.show).toHaveBeenCalledTimes(1);
        expect(keys()).toEqual(['home']);
        host.menuMode.set('separate');
        await fixture.whenStable();
        await open('Work');
        expect(keys()).toEqual(['home']);
        expect(host.marked()?.key).toBe('work');
        host.menu.hideCallback!();
        expect(host.marked()).toBeNull();
    });

    it('leaves the press of a mouse to the browser, which starts to drag with it', async () => {
        const { content } = await setup();

        for (const pointerType of ['mouse', 'touch']) {
            const event = new PointerEvent('pointerdown', { pointerType, bubbles: true, cancelable: true });

            content('Work').dispatchEvent(event);
            expect(event.defaultPrevented).withContext(pointerType).toBeFalse();
        }
    });

    it('goes from the field to what it found with the arrow down', async () => {
        const { root, search, press } = await setup();

        await search('bil');
        (root.querySelector('input[type=search]') as HTMLInputElement).focus();
        expect(await press('ArrowDown')).toBe('Documents');
        expect(await press('ArrowDown', 'ArrowDown')).toBe('Bills');
    });

    it('moves a node into another one, before it and after it', async () => {
        const { host, content, shown, drag } = await setup();

        await drag('dragstart', content('Música'));
        expect((await drag('dragover', content('Work'), 0.1)).defaultPrevented).toBeTrue();
        await drag('drop', content('Work'));
        await drag('dragend', content('Música'));
        expect(shown()).toEqual(['Documents', 'Música', 'Work', 'Home', 'Pictures']);
        expect(host.value().length).toBe(2);
        expect(host.dropped).toEqual(jasmine.objectContaining({ index: 0, dragNode: jasmine.objectContaining({ key: 'music' }), dropNode: jasmine.objectContaining({ key: 'work' }) }));

        await drag('dragstart', content('Música'));
        await drag('dragover', content('Pictures'), 0.9);
        await drag('drop', content('Pictures'));
        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Música']);

        await drag('dragstart', content('Música'));
        await drag('dragover', content('Pictures'));
        await drag('drop', content('Pictures'));
        expect(host.value()[1].children!.map(({ key }) => key)).toEqual(['cat', 'dog', 'music']);
        expect(host.value()[1].children![2].parent).toBe(host.value()[1]);
    });

    it('keeps the place while the pointer is over the mark of it', async () => {
        const { host, root, content, drag } = await setup();

        await drag('dragstart', content('Música'));
        await drag('dragover', content('Work'), 0.1);
        const mark = root.querySelector('[data-pc-section=droppoint]') as HTMLElement;

        mark.style.height = '20px';
        expect((await drag('dragover', mark)).defaultPrevented).toBeTrue();
        await drag('drop', mark);
        expect(host.value()[0].children!.map(({ key }) => key)).toEqual(['music', 'work', 'home']);
    });

    it('moves a node once where only those that are seen are in the page', async () => {
        const { fixture, host, content, shown, drag } = await setup((host) => host.virtual.set(true));

        await waitUntil(() => shown().length > 1, fixture);
        await drag('dragstart', content('Música'));
        await drag('dragover', content('Pictures'));
        await drag('drop', content('Pictures'));
        expect(host.value().map(({ key }) => key)).toEqual(['docs', 'pics']);
        expect(host.value()[1].children!.map(({ key }) => key)).toEqual(['cat', 'dog', 'music']);
    });

    it('does not put a node into itself, nor into what is in it', async () => {
        const { host, content, shown, drag } = await setup();

        await drag('dragstart', content('Documents'));
        await drag('dragover', content('Work'));
        await drag('drop', content('Work'));
        await drag('dragend', content('Documents'));
        expect(shown()).toEqual(['Documents', 'Work', 'Home', 'Pictures', 'Música']);
        expect(host.dropped).toBeUndefined();
    });

    it('asks before it moves a node', async () => {
        const { fixture, host, content, shown, drag } = await setup((host) => host.asks.set(true));

        await drag('dragstart', content('Música'));
        await drag('dragover', content('Documents'), 0.1);
        await drag('drop', content('Documents'));
        await drag('dragend', content('Música'));
        expect(shown()[0]).toBe('Documents');
        host.dropped!.accept!();
        await fixture.whenStable();
        expect(shown()[0]).toBe('Música');
    });

    it('moves a node to another tree', async () => {
        const { fixture, host, root, content, shown, drag } = await setup();
        const other = fixture.nativeElement.querySelector('.other') as HTMLElement;

        await drag('dragstart', content('Home'));
        await drag('dragover', other);
        await drag('drop', other);
        await drag('dragend', content('Documents'));
        expect(shown(other)).toEqual(['Bin', 'Home']);
        expect(shown(root)).not.toContain('Home');
        expect(host.other.length).toBe(2);
    });

    it('leaves the keys to a field in a node', async () => {
        const { fixture, press } = await setup();
        const field = fixture.nativeElement.querySelector('.other input') as HTMLInputElement;

        field.focus();
        expect(await press('ArrowDown', 'b')).toBe('Name');
    });

    it('puts only the nodes that are seen into the page, and goes to one that is not', async () => {
        const { fixture, host, root, node, shown, press } = await setup((host) => {
            host.virtual.set(true);
            host.value.set(Array.from({ length: 500 }, (_, index) => ({ key: `${index}`, label: `Node ${index}`, children: [{ key: `${index}-0`, label: `In ${index}` }] })));
        });

        await waitUntil(() => shown().length > 5, fixture);
        expect(shown().length).toBeLessThan(60);
        expect(node('Node 0').offsetHeight).toBe(30);
        node('Node 0').focus();
        await press('ArrowRight');
        expect(await press('ArrowRight')).toBe('In 0');
        expect(node('In 0').getAttribute('aria-level')).toBe('2');
        await press('End');
        await waitUntil(() => document.activeElement?.getAttribute('aria-label') === 'Node 499', fixture);
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Node 499');
        expect(root.querySelectorAll('[role=treeitem][tabindex="0"]').length).toBe(1);
        expect(host.log).toEqual(['open 0']);
    });

    it('shows that a part is chosen where only the nodes that are seen are in the page', async () => {
        const { fixture, content, node, shown, click } = await setup((host) => {
            host.virtual.set(true);
            host.mode.set('checkbox');
        });

        await waitUntil(() => shown().length > 1, fixture);
        await click(content('Home'));
        expect([node('Home'), node('Documents')].map((item) => item.getAttribute('aria-checked'))).toEqual(['true', 'mixed']);
        await click(content('Home'));
        expect(node('Documents').getAttribute('aria-checked')).toBe('false');
    });

    it('lets the nodes be written as JSON, though each knows the one it is in', async () => {
        const { host } = await setup();

        expect(host.value()[0].children![0].parent).toBe(host.value()[0]);
        expect(() => JSON.stringify(host.value())).not.toThrow();
    });

    it('takes in what the application changed in a node', async () => {
        const { fixture, host, shown, node, click } = await setup();
        const lazy: TreeNode = { key: 'lazy', label: 'Later', leaf: false };

        host.value.set([lazy]);
        await fixture.whenStable();
        await click(node('Later').querySelector('button')!);
        lazy.children = [{ key: 'now', label: 'Now' }];
        host.value.set([...host.value()]);
        await fixture.whenStable();
        expect(shown()).toEqual(['Later', 'Now']);
    });
});
