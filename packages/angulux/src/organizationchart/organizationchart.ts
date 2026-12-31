import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, EventEmitter, inject, Input, NgModule, Output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { uuid } from '@anguless/angulux-utils';
import { SharedModule, TreeNode } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { ChevronUpIcon } from '@anguless/angulux/icons/chevronup';
import type {
    OrganizationChartNodeCollapseEvent,
    OrganizationChartNodeExpandEvent,
    OrganizationChartNodeSelectEvent,
    OrganizationChartNodeTemplateContext,
    OrganizationChartNodeUnSelectEvent,
    OrganizationChartPassThrough,
    OrganizationChartTogglerIconTemplateContext
} from '@anguless/angulux/types/organizationchart';
import { OrganizationChartStyle } from './style/organizationchartstyle';

/** A node that is seen, with the way to it from the first one. */
interface Place {
    node: TreeNode;
    path: string;
}

/**
 * OrganizationChart draws who belongs to whom, from the first node down.
 *
 * For a screen reader and for the keyboard it is a tree that grows downwards: the arrows go to the
 * nodes beside one, down to what belongs to it and up again, and Enter or Space selects.
 * @group Components
 */
@Component({
    selector: 'agl-organizationChart, agl-organization-chart, agl-organizationchart',
    imports: [NgTemplateOutlet, Bind, ChevronDownIcon, ChevronUpIcon],
    template: `
        <ng-template #tree let-node let-path="path" let-level="level">
            <table [class]="cx('table')" [aglBind]="ptm('table')" role="none">
                <tbody [aglBind]="ptm('body')" role="none">
                    <tr [aglBind]="ptm('row')" role="none">
                        <td [attr.colspan]="colspan(node)" [aglBind]="ptm('cell')" role="none">
                            <!-- The node is its box: what is under it has names of its own, and is not part of its name. -->
                            <div
                                [attr.id]="id + path"
                                [class]="cn(cx('node', { node }), node.styleClass)"
                                [style]="node.style"
                                role="treeitem"
                                [attr.tabindex]="path === current ? 0 : -1"
                                [attr.aria-level]="level"
                                [attr.aria-labelledby]="id + path + '_label'"
                                [attr.aria-expanded]="collapsible && !isLeaf(node) ? !!node.expanded : null"
                                [attr.aria-selected]="selectionMode && node.selectable !== false ? isSelected(node) : null"
                                [attr.aria-owns]="node.expanded && node.children?.length ? id + path + '_group' : null"
                                (focus)="focused.set(path)"
                                [aglBind]="getPTOptions(node, 'node')"
                            >
                                <div [attr.id]="id + path + '_label'">
                                    @if (nodeTemplate(); as template) {
                                        <ng-container *ngTemplateOutlet="template; context: { $implicit: node }" />
                                    } @else {
                                        {{ node.label }}
                                    }
                                </div>
                                @if (collapsible && !isLeaf(node)) {
                                    <button type="button" tabindex="-1" aria-hidden="true" [class]="cx('nodeToggleButton')" (click)="toggleNode($event, node)" [aglBind]="getPTOptions(node, 'nodeToggleButton')">
                                        @if (togglerIconTemplate(); as template) {
                                            <span [class]="cx('nodeToggleButtonIcon')" [aglBind]="getPTOptions(node, 'nodeToggleButtonIcon')">
                                                <ng-container *ngTemplateOutlet="template; context: { $implicit: !!node.expanded }" />
                                            </span>
                                        } @else if (node.expanded) {
                                            <svg data-p-icon="chevron-down" [class]="cx('nodeToggleButtonIcon')" [aglBind]="getPTOptions(node, 'nodeToggleButtonIcon')" />
                                        } @else {
                                            <svg data-p-icon="chevron-up" [class]="cx('nodeToggleButtonIcon')" [aglBind]="getPTOptions(node, 'nodeToggleButtonIcon')" />
                                        }
                                    </button>
                                }
                            </div>
                        </td>
                    </tr>
                    @if (node.children?.length && (node.expanded || preserveSpace)) {
                        <tr [style.visibility]="node.expanded ? null : 'hidden'" [class]="cx('connectors')" [aglBind]="ptm('connectors')" aria-hidden="true">
                            <td [aglBind]="ptm('lineCell')" [attr.colspan]="colspan(node)">
                                <div [aglBind]="ptm('connectorDown')" [class]="cx('connectorDown')"></div>
                            </td>
                        </tr>
                        <tr [style.visibility]="node.expanded ? null : 'hidden'" [class]="cx('connectors')" [aglBind]="ptm('connectors')" aria-hidden="true">
                            @if (node.children.length === 1) {
                                <td [aglBind]="ptm('lineCell')" [attr.colspan]="colspan(node)">
                                    <div [aglBind]="ptm('connectorDown')" [class]="cx('connectorDown')"></div>
                                </td>
                            } @else {
                                @for (child of node.children; track $index) {
                                    <td [class]="cx('connectorLeft', { first: $first })" [aglBind]="getNodeOptions(!$first, 'connectorLeft')">&nbsp;</td>
                                    <td [class]="cx('connectorRight', { last: $last })" [aglBind]="getNodeOptions(!$last, 'connectorRight')">&nbsp;</td>
                                }
                            }
                        </tr>
                        <tr [attr.id]="id + path + '_group'" role="group" [style.visibility]="node.expanded ? null : 'hidden'" [class]="cx('nodeChildren')" [aglBind]="ptm('nodeChildren')">
                            @for (child of node.children; track child) {
                                <td colspan="2" [aglBind]="ptm('nodeCell')" role="none">
                                    <ng-container *ngTemplateOutlet="tree; context: { $implicit: child, path: path + '_' + $index, level: level + 1 }" />
                                </td>
                            }
                        </tr>
                    }
                </tbody>
            </table>
        </ng-template>
        @if (root; as node) {
            <ng-container *ngTemplateOutlet="tree; context: { $implicit: node, path: '_0', level: 1 }" />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [OrganizationChartStyle, { provide: PARENT_INSTANCE, useExisting: OrganizationChart }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        role: 'tree',
        'aria-orientation': 'horizontal',
        '[attr.aria-label]': 'ariaLabel',
        '[attr.aria-labelledby]': 'ariaLabelledBy',
        '[attr.aria-multiselectable]': "selectionMode === 'multiple' || null",
        '(click)': 'onClick($event)',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class OrganizationChart<Selection extends TreeNode | TreeNode[] | null = TreeNode | TreeNode[] | null> extends BaseComponent<OrganizationChartPassThrough> {
    componentName = 'OrganizationChart';

    _componentStyle = inject(OrganizationChartStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The chart: its first node, with the others as `children`.
     * @group Props
     */
    @Input() value: TreeNode[] | undefined;
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether one node can be selected, or several.
     * @group Props
     */
    @Input() selectionMode: 'single' | 'multiple' | null | undefined;
    /**
     * Whether what belongs to a node can be folded away.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) collapsible: boolean | undefined;
    /**
     * Whether nodes that are folded away keep their room, so that the others stay where they are.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) preserveSpace: boolean = true;
    /**
     * The node that is selected, or the list of them.
     * @group Props
     */
    @Input() selection: Selection | null | undefined;
    /**
     * What the chart is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the chart for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Emits the new selection.
     * @param {*} value - The node that is selected, or the list of them.
     * @group Emits
     */
    @Output() selectionChange: EventEmitter<Selection> = new EventEmitter<Selection>();
    /**
     * Emits when a node is selected.
     * @param {OrganizationChartNodeSelectEvent} event - Node select event.
     * @group Emits
     */
    @Output() onNodeSelect: EventEmitter<OrganizationChartNodeSelectEvent> = new EventEmitter<OrganizationChartNodeSelectEvent>();
    /**
     * Emits when a node is not selected any more.
     * @param {OrganizationChartNodeUnSelectEvent} event - Node unselect event.
     * @group Emits
     */
    @Output() onNodeUnselect: EventEmitter<OrganizationChartNodeUnSelectEvent> = new EventEmitter<OrganizationChartNodeUnSelectEvent>();
    /**
     * Emits when a node shows what belongs to it.
     * @param {OrganizationChartNodeExpandEvent} event - Node expand event.
     * @group Emits
     */
    @Output() onNodeExpand: EventEmitter<OrganizationChartNodeExpandEvent> = new EventEmitter<OrganizationChartNodeExpandEvent>();
    /**
     * Emits when a node folds away what belongs to it.
     * @param {OrganizationChartNodeCollapseEvent} event - Node collapse event.
     * @group Emits
     */
    @Output() onNodeCollapse: EventEmitter<OrganizationChartNodeCollapseEvent> = new EventEmitter<OrganizationChartNodeCollapseEvent>();
    /**
     * Content of a node. The `type` of the node says which one it is, where they differ.
     * @group Templates
     */
    nodeTemplate = contentChild<TemplateRef<OrganizationChartNodeTemplateContext>>('node', { descendants: false });
    /**
     * Icon of the button that folds a node.
     * @group Templates
     */
    togglerIconTemplate = contentChild<TemplateRef<OrganizationChartTogglerIconTemplateContext>>('togglericon', { descendants: false });

    protected readonly id = uuid('pn_id_');

    /** Way to the node that had the focus last. */
    protected readonly focused = signal('_0');

    protected get root(): TreeNode | undefined {
        return this.value?.[0];
    }

    /** The nodes that are seen, in the order they are read. */
    private get places(): Place[] {
        const places: Place[] = [];
        const add = (node: TreeNode, path: string) => {
            places.push({ node, path });
            if (node.expanded) node.children?.forEach((child, index) => add(child, `${path}_${index}`));
        };

        if (this.root) add(this.root, '_0');

        return places;
    }

    /** Way to the node that Tab goes to: the last one with the focus, or the one it was folded into. */
    protected get current(): string {
        const paths = new Set(this.places.map(({ path }) => path));
        let path = this.focused();

        while (path !== '_0' && !paths.has(path)) path = path.slice(0, path.lastIndexOf('_')) || '_0';

        return path;
    }

    protected isLeaf(node: TreeNode): boolean {
        return node.leaf === false ? false : !node.children?.length;
    }

    protected colspan(node: TreeNode): number | null {
        return node.children?.length ? node.children.length * 2 : null;
    }

    private get chosen(): TreeNode[] {
        return this.selection ? [this.selection as TreeNode | TreeNode[]].flat() : [];
    }

    isSelected(node: TreeNode): boolean {
        return !!this.selectionMode && this.chosen.includes(node);
    }

    protected onClick(event: Event): void {
        const id = (event.target as Element).closest('[role=treeitem]')?.id;
        const place = this.places.find(({ path }) => this.id + path === id);

        // The button that folds, or a link in the node, has answered it when it is prevented.
        if (place && !event.defaultPrevented) this.select(event, place.node);
    }

    private select(event: Event, node: TreeNode): void {
        if (!this.selectionMode || node.selectable === false) return;

        const selected = this.isSelected(node);

        const next = this.selectionMode === 'single' ? (selected ? null : node) : selected ? this.chosen.filter((other) => other !== node) : [...this.chosen, node];

        // The type follows from the mode, which is known only here.
        this.selection = next as Selection;
        this.selectionChange.emit(this.selection);
        (selected ? this.onNodeUnselect : this.onNodeSelect).emit({ originalEvent: event, node });
    }

    protected toggleNode(event: Event, node: TreeNode): void {
        event.preventDefault();
        node.expanded = !node.expanded;
        (node.expanded ? this.onNodeExpand : this.onNodeCollapse).emit({ originalEvent: event, node });
    }

    protected onKeydown(event: KeyboardEvent): void {
        const { places } = this;
        const at = places.findIndex(({ path }) => (event.target as HTMLElement).id === this.id + path);

        // In a field or a link of the application, which stands in a node.
        if (at < 0) return;

        const { node, path } = places[at];
        const rtl = getComputedStyle(this.el.nativeElement).direction === 'rtl';
        const toggles = this.collapsible && !this.isLeaf(node);

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowLeft':
                this.focusPlace(places[at + ((event.key === 'ArrowRight') !== rtl ? 1 : -1)]);
                break;
            case 'ArrowDown':
                if (toggles && !node.expanded) this.toggleNode(event, node);
                else if (node.expanded && node.children?.length) this.focusPlace(places[at + 1]);
                break;
            case 'ArrowUp':
                if (toggles && node.expanded) this.toggleNode(event, node);
                else this.focusPlace(places.find((place) => place.path === path.slice(0, path.lastIndexOf('_'))));
                break;
            case 'Home':
                this.focusPlace(places[0]);
                break;
            case 'End':
                this.focusPlace(places.at(-1));
                break;
            case 'Enter':
            case ' ':
                if (this.selectionMode) this.select(event, node);
                else if (toggles) this.toggleNode(event, node);
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    private focusPlace(place: Place | undefined): void {
        if (place) this.document.getElementById(this.id + place.path)?.focus();
    }

    protected getPTOptions(node: TreeNode, key: string) {
        const selected = this.isSelected(node);

        return this.ptm(key, {
            context: {
                expanded: node.expanded,
                selectable: node.selectable !== false && this.selectionMode,
                selected,
                toggleable: this.collapsible && !this.isLeaf(node),
                active: selected
            }
        });
    }

    protected getNodeOptions(lineTop: boolean, key: string) {
        return this.ptm(key, { context: { lineTop } });
    }
}

@NgModule({
    imports: [OrganizationChart, SharedModule],
    exports: [OrganizationChart, SharedModule]
})
export class OrganizationChartModule {}
