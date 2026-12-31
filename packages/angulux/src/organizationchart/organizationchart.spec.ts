import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TreeNode } from '@anguless/angulux/api';
import { OrganizationChart } from './organizationchart';

const chart = (): TreeNode[] => [
    {
        label: 'Lan',
        type: 'person',
        expanded: true,
        children: [
            { label: 'Minh', expanded: true, children: [{ label: 'An' }, { label: 'Hoa', selectable: false }] },
            { label: 'Nam', children: [{ label: 'Tu' }] }
        ]
    }
];

@Component({
    imports: [OrganizationChart],
    template: `
        <div [dir]="dir()">
            <agl-organizationchart ariaLabel="People" [value]="value" [collapsible]="collapsible()" [preserveSpace]="preserveSpace()" [selectionMode]="mode()" [(selection)]="selection" (onNodeExpand)="log.push('open ' + $event.node.label)" (onNodeCollapse)="log.push('fold ' + $event.node.label)" (onNodeSelect)="log.push('select ' + $event.node.label)" (onNodeUnselect)="log.push('drop ' + $event.node.label)">
                @if (template()) {
                    <ng-template #node let-node
                        ><b>{{ node.type ?? 'none' }}</b></ng-template
                    >
                }
            </agl-organizationchart>
        </div>
    `
})
class Host {
    value = chart();
    dir = signal<'ltr' | 'rtl'>('ltr');
    collapsible = signal(true);
    preserveSpace = signal(true);
    mode = signal<'single' | 'multiple' | undefined>(undefined);
    selection = signal<TreeNode | TreeNode[] | null>(null);
    template = signal(false);
    log: string[] = [];
}

describe('OrganizationChart', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const tree: HTMLElement = fixture.nativeElement.querySelector('[role=tree]');
        const name = (item: Element | null | undefined) => document.getElementById(item?.getAttribute('aria-labelledby') ?? '')?.textContent?.trim();
        const nodes = () => [...tree.querySelectorAll<HTMLElement>('[role=treeitem]')].filter((item) => item.checkVisibility({ checkVisibilityCSS: true }));
        const node = (label: string) => nodes().find((item) => name(item) === label) as HTMLElement;
        const box = (label: string) => node(label).querySelector('div.p-organizationchart-node') as HTMLElement;
        const key = async (key: string) => {
            document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
            await fixture.whenStable();

            return name(document.activeElement);
        };

        return { fixture, host: fixture.componentInstance, tree, nodes, node, box, name, key };
    }

    it('is a tree with a level for each node', async () => {
        const { tree, nodes, name } = await setup();

        expect([tree.getAttribute('aria-label'), tree.getAttribute('aria-orientation')]).toEqual(['People', 'horizontal']);
        expect(nodes().map((item) => [name(item), item.getAttribute('aria-level'), item.getAttribute('aria-expanded'), item.tabIndex])).toEqual([
            ['Lan', '1', 'true', 0],
            ['Minh', '2', 'true', -1],
            ['An', '3', null, -1],
            ['Hoa', '3', null, -1],
            ['Nam', '2', 'false', -1]
        ]);
    });

    it('goes over the nodes with the arrow keys, and folds and opens them', async () => {
        const { host, node, key } = await setup();

        node('Lan').focus();
        expect(await key('ArrowDown')).toBe('Minh');
        expect(await key('ArrowRight')).toBe('An');
        expect(await key('ArrowLeft')).toBe('Minh');
        expect(await key('ArrowUp')).toBe('Minh');
        expect(node('Minh').getAttribute('aria-expanded')).toBe('false');
        expect(await key('ArrowUp')).toBe('Lan');
        expect(await key('End')).toBe('Nam');
        expect(await key('ArrowDown')).toBe('Nam');
        expect(await key('ArrowDown')).toBe('Tu');
        expect(await key('Home')).toBe('Lan');
        expect(host.log).toEqual(['fold Minh', 'open Nam']);
    });

    it('goes the other way where text runs from the right', async () => {
        const { node, key } = await setup((host) => host.dir.set('rtl'));

        node('Lan').focus();
        expect(await key('ArrowLeft')).toBe('Minh');
        expect(await key('ArrowRight')).toBe('Lan');
    });

    it('is a stop for Tab at the node the last one was folded into', async () => {
        const { nodes, node, box, name } = await setup();

        node('An').focus();
        (document.activeElement as HTMLElement).blur();
        (box('Minh').querySelector('button') as HTMLElement).click();
        await TestBed.tick();
        expect(nodes().map((item) => [name(item), item.tabIndex])).toEqual([
            ['Lan', -1],
            ['Minh', 0],
            ['Nam', -1]
        ]);
    });

    it('selects one node, and takes it back', async () => {
        const { host, node, box, key, fixture } = await setup((host) => host.mode.set('single'));

        box('Minh').click();
        await fixture.whenStable();
        expect(host.selection()).toBe(host.value[0].children![0]);
        expect(node('Minh').getAttribute('aria-selected')).toBe('true');
        expect(node('Hoa').hasAttribute('aria-selected')).toBeFalse();
        box('Hoa').click();
        node('An').focus();
        await key('Enter');
        await key(' ');
        expect(host.selection()).toBeNull();
        expect(host.log).toEqual(['select Minh', 'select An', 'drop An']);
    });

    it('selects several nodes', async () => {
        const { host, tree, box } = await setup((host) => host.mode.set('multiple'));

        for (const label of ['Lan', 'An', 'Lan']) box(label).click();
        expect(tree.getAttribute('aria-multiselectable')).toBe('true');
        expect(host.selection()).toEqual([host.value[0].children![0].children![0]]);
    });

    it('folds without selecting, and keeps the room or not', async () => {
        const { host, tree, box, fixture } = await setup((host) => host.mode.set('single'));
        const { offsetHeight } = tree;

        (box('Lan').querySelector('button') as HTMLElement).click();
        await fixture.whenStable();
        expect(host.selection()).toBeNull();
        expect(tree.offsetHeight).toBe(offsetHeight);
        host.preserveSpace.set(false);
        await fixture.whenStable();
        expect(tree.offsetHeight).toBeLessThan(offsetHeight);
    });

    it('draws nodes the way the application writes them, and nothing for nothing', async () => {
        const { host, tree, fixture } = await setup((host) => host.template.set(true));

        expect([...tree.querySelectorAll('b')].map(({ textContent }) => textContent).slice(0, 2)).toEqual(['person', 'none']);
        host.value = [];
        host.template.set(false);
        await fixture.whenStable();
        expect(tree.children.length).toBe(0);
    });
});
