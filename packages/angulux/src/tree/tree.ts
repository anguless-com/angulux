import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, EventEmitter, inject, Input, model, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isPrintableCharacter, isRTL, removeAccents, resolveFieldData, uuid } from '@anguless/angulux-utils';
import { BlockableUI, ScrollerOptions, SharedModule, TreeDragDropService, TreeNode, TreeNodeDragEvent, ɵTypeahead } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Checkbox } from '@anguless/angulux/checkbox';
import { IconField } from '@anguless/angulux/iconfield';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { ChevronRightIcon } from '@anguless/angulux/icons/chevronright';
import { SearchIcon } from '@anguless/angulux/icons/search';
import { SpinnerIcon } from '@anguless/angulux/icons/spinner';
import { InputIcon } from '@anguless/angulux/inputicon';
import { InputText } from '@anguless/angulux/inputtext';
import { Ripple } from '@anguless/angulux/ripple';
import { Scroller } from '@anguless/angulux/scroller';
import type {
    TreeCheckboxIconTemplateContext,
    TreeFilterEvent,
    TreeFilterTemplateContext,
    TreeLazyLoadEvent,
    TreeLoaderTemplateContext,
    TreeNodeCollapseEvent,
    TreeNodeContextMenuSelectEvent,
    TreeNodeDoubleClickEvent,
    TreeNodeDropEvent,
    TreeNodeExpandEvent,
    TreeNodeSelectEvent,
    TreeNodeTemplateContext,
    TreeNodeUnSelectEvent,
    TreePassThrough,
    TreeScrollEvent,
    TreeScrollIndexChangeEvent,
    TreeTogglerIconTemplateContext
} from '@anguless/angulux/types/tree';
import { Subscription } from 'rxjs';
import { TreeStyle } from './style/treestyle';

/** A node that is seen, and its place. */
interface TreeRow {
    node: TreeNode;
    parent: TreeNode | null;
    level: number;
    index: number;
    /** How many nodes are beside it, and itself. */
    size: number;
    /** The places of the nodes it is in and its own: `_0_2` is the third node of the first one. */
    path: string;
}

/** What a node is dropped on: a node, before it or after it. Without a path it is the tree. */
interface TreeDropPlace {
    path?: string;
    position: -1 | 0 | 1;
}

const NODE = '[role=treeitem]';

const idOf = (node: TreeNode): unknown => node.key || node;

/** Whether a scope, or one of several, is in both. */
const shares = (one: string | string[] | undefined, other: string | string[] | undefined): boolean => {
    const others = [other ?? []].flat();

    return [one ?? []].flat().some((scope) => others.includes(scope));
};

/**
 * Tree shows nodes that are in one another, such as folders and files.
 *
 * It is one stop for Tab. The arrow keys go from node to node and open and close them, and a letter
 * goes to the next node that begins with it.
 * @group Components
 */
@Component({
    selector: 'agl-tree',
    imports: [NgTemplateOutlet, FormsModule, AutoFocus, Bind, Checkbox, ChevronDownIcon, ChevronRightIcon, IconField, InputIcon, InputText, Ripple, Scroller, SearchIcon, SpinnerIcon],
    template: `
        <ng-template #item let-node let-path="path" let-level="level" let-index="index" let-size="size" let-stop="stop">
            <!-- The node is its line: what is under it has names of its own, and is not part of its name. -->
            <li
                role="none"
                [class]="cn(cx('node', { node }), node.styleClass)"
                [style]="node.style"
                [style.height.px]="virtualScroll ? virtualScrollItemSize : undefined"
                [style.padding-inline-start.rem]="virtualScroll && level ? level * indentation : undefined"
                [attr.data-id]="node.key"
                [aglBind]="getPTOptions('node', node, index)"
            >
                @if (isOver(path, -1)) {
                    <div [class]="cx('dropPoint')" [aglBind]="getPTOptions('dropPoint', node, index)"></div>
                }
                <div
                    [attr.id]="id + path"
                    [class]="cx('nodeContent', { node, path })"
                    role="treeitem"
                    [attr.tabindex]="path === stop ? 0 : -1"
                    [attr.aria-label]="node.label"
                    [attr.aria-level]="level + 1"
                    [attr.aria-setsize]="size"
                    [attr.aria-posinset]="index + 1"
                    [attr.aria-selected]="picks && node.selectable !== false ? isSelected(node) : null"
                    [attr.aria-checked]="checks ? (isPartial(node) ? 'mixed' : isSelected(node)) : null"
                    [attr.aria-disabled]="(checks && node.selectable === false) || null"
                    [attr.aria-expanded]="isLeaf(node) ? null : !!node.expanded"
                    [attr.aria-owns]="!virtualScroll && node.expanded && node.children?.length ? id + path + '_group' : null"
                    [attr.aria-busy]="node.loading || null"
                    [attr.draggable]="draggableNodes && node.draggable !== false ? true : null"
                    [attr.data-p-dragging]="dragged() === node || null"
                    [aglBind]="getPTOptions('nodeContent', node, index)"
                >
                    <button type="button" aglRipple tabindex="-1" [class]="cx('nodeToggleButton')" [attr.aria-label]="togglerAriaLabel || node.label || 'Toggle'" [attr.aria-expanded]="!!node.expanded" [aglBind]="getPTOptions('nodeToggleButton', node, index)">
                        @if (togglerIconTemplate(); as template) {
                            <span [class]="cx('nodeToggleIcon')" [aglBind]="getPTOptions('nodeToggleIcon', node, index)">
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: !!node.expanded, loading: !!node.loading }" />
                            </span>
                        } @else if (node.loading && loadingMode === 'icon') {
                            <svg data-p-icon="spinner" [spin]="true" [class]="cx('nodeToggleIcon')" [aglBind]="getPTOptions('nodeToggleIcon', node, index)" />
                        } @else if (node.expanded) {
                            <svg data-p-icon="chevron-down" [class]="cx('nodeToggleIcon')" [aglBind]="getPTOptions('nodeToggleIcon', node, index)" />
                        } @else {
                            <svg data-p-icon="chevron-right" [class]="cx('nodeToggleIcon')" [aglBind]="getPTOptions('nodeToggleIcon', node, index)" />
                        }
                    </button>
                    @if (checks) {
                        <!-- It shows the state of the node, which is what is checked. A click goes through it to the node. -->
                        <agl-checkbox
                            inert
                            [ngModel]="isSelected(node)"
                            [ngModelOptions]="{ standalone: true }"
                            [binary]="true"
                            [indeterminate]="isPartial(node)"
                            [disabled]="node.selectable === false"
                            [variant]="config.inputStyle() === 'filled' || config.inputVariant() === 'filled' ? 'filled' : 'outlined'"
                            [tabindex]="-1"
                            [ariaLabel]="node.label"
                            [styleClass]="cx('nodeCheckbox')"
                            [attr.data-p-partialchecked]="isPartial(node)"
                            [pt]="getPTOptions('pcNodeCheckbox', node, index)"
                            [unstyled]="unstyled()"
                        >
                            @if (checkboxIconTemplate(); as template) {
                                <ng-template #icon>
                                    <ng-container *ngTemplateOutlet="template; context: { $implicit: isSelected(node), partialSelected: isPartial(node), class: cx('nodeCheckbox') }" />
                                </ng-template>
                            }
                        </agl-checkbox>
                    }
                    @if (iconOf(node); as icon) {
                        <span [class]="cn(cx('nodeIcon'), icon)" aria-hidden="true" [aglBind]="getPTOptions('nodeIcon', node, index)"></span>
                    }
                    <span [class]="cx('nodeLabel')" [aglBind]="getPTOptions('nodeLabel', node, index)">
                        @if (nodeTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: node }" />
                        } @else {
                            {{ node.label }}
                        }
                    </span>
                </div>
                @if (!virtualScroll && node.expanded && node.children?.length) {
                    <ul [attr.id]="id + path + '_group'" role="group" [class]="cx('nodeChildren')" [aglBind]="ptm('nodeChildren')">
                        <ng-container *ngTemplateOutlet="branch; context: { $implicit: node.children, path, level: level + 1, stop }" />
                    </ul>
                }
                @if (isOver(path, 1)) {
                    <div [class]="cx('dropPoint', { next: true })" [aglBind]="getPTOptions('dropPoint', node, index)"></div>
                }
            </li>
        </ng-template>
        <ng-template #branch let-nodes let-path="path" let-level="level" let-stop="stop">
            @for (node of nodes; track trackBy($index, node)) {
                <ng-container *ngTemplateOutlet="item; context: { $implicit: node, path: path + '_' + $index, level, index: $index, size: nodes.length, stop }" />
            }
        </ng-template>
        @if (loading && loadingMode === 'mask') {
            <div [class]="cx('mask')" animate.enter="p-overlay-mask-enter-active" animate.leave="p-overlay-mask-leave-active" [aglBind]="ptm('mask')">
                @if (loadingIconTemplate(); as template) {
                    <span [class]="cx('loadingIcon')" [aglBind]="ptm('loadingIcon')"><ng-container *ngTemplateOutlet="template" /></span>
                } @else if (loadingIcon) {
                    <i [class]="cn(cx('loadingIcon'), 'pi-spin', loadingIcon)" [aglBind]="ptm('loadingIcon')"></i>
                } @else {
                    <svg data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" [aglBind]="ptm('loadingIcon')" />
                }
            </div>
        }
        <ng-container *ngTemplateOutlet="headerTemplate() ?? null" />
        @if (filterTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: { $implicit: filterOptions }" />
        } @else if (filter) {
            <agl-iconfield [class]="cx('pcFilterContainer')" [pt]="ptm('pcFilterContainer')" [unstyled]="unstyled()">
                <input
                    aglInputText
                    type="search"
                    autocomplete="off"
                    [value]="filterValue()"
                    [class]="cx('pcFilterInput')"
                    [attr.placeholder]="filterPlaceholder"
                    [attr.aria-label]="filterPlaceholder || ariaLabel"
                    [attr.aria-labelledby]="filterPlaceholder ? null : ariaLabelledBy"
                    (keydown.enter)="$event.preventDefault()"
                    (keydown.arrowdown)="onFilterDown($event)"
                    (input)="onFilterInput($event)"
                    [aglAutoFocus]="filterInputAutoFocus"
                    [pt]="ptm('pcFilterInput')"
                    [unstyled]="unstyled()"
                />
                <agl-inputicon [pt]="ptm('pcFilterIconContainer')" [unstyled]="unstyled()">
                    @if (filterIconTemplate(); as template) {
                        <span [class]="cx('filterIcon')" [aglBind]="ptm('filterIcon')"><ng-container *ngTemplateOutlet="template" /></span>
                    } @else {
                        <svg data-p-icon="search" [class]="cx('filterIcon')" [aglBind]="ptm('filterIcon')" />
                    }
                </agl-inputicon>
            </agl-iconfield>
        }
        @if (roots.length) {
            @if (virtualScroll) {
                <agl-scroller
                    #scroller
                    hostName="tree"
                    [items]="serializedValue"
                    [tabindex]="-1"
                    [styleClass]="cx('wrapper')"
                    [style]="{ height: scrollHeight === 'flex' ? undefined : scrollHeight }"
                    [scrollHeight]="scrollHeight === 'flex' ? '100%' : undefined"
                    [itemSize]="virtualScrollItemSize!"
                    [lazy]="lazy"
                    (onScroll)="onScroll.emit($event)"
                    (onScrollIndexChange)="onScrollIndexChange.emit($event)"
                    (onLazyLoad)="onLazyLoad.emit($event)"
                    [options]="virtualScrollOptions"
                    [pt]="ptm('virtualScroller')"
                >
                    <ng-template #content let-rows let-options="options">
                        <ul
                            role="tree"
                            [class]="cn(cx('rootChildren'), options.contentStyleClass)"
                            [style]="options.contentStyle"
                            [attr.aria-label]="ariaLabel"
                            [attr.aria-labelledby]="ariaLabelledBy"
                            [attr.aria-multiselectable]="multiple || null"
                            [aglBind]="ptm('rootChildren')"
                        >
                            @let stop = stopOf(rows);
                            @for (row of rows; track trackBy($index, row)) {
                                <ng-container *ngTemplateOutlet="item; context: { $implicit: row.node, path: row.path, level: row.level, index: row.index, size: row.size, stop }" />
                            }
                        </ul>
                    </ng-template>
                    @if (loaderTemplate(); as template) {
                        <ng-template #loader let-options="options">
                            <ng-container *ngTemplateOutlet="template; context: { options }" />
                        </ng-template>
                    }
                </agl-scroller>
            } @else {
                <div #wrapper [class]="cx('wrapper')" [style.max-height]="scrollHeight === 'flex' ? null : scrollHeight" [aglBind]="ptm('wrapper')">
                    <ul role="tree" [class]="cx('rootChildren')" [attr.aria-label]="ariaLabel" [attr.aria-labelledby]="ariaLabelledBy" [attr.aria-multiselectable]="multiple || null" [aglBind]="ptm('rootChildren')">
                        <ng-container *ngTemplateOutlet="branch; context: { $implicit: roots, path: '', level: 0, stop: stopOf(rows()) }" />
                    </ul>
                </div>
            }
        } @else if (!loading) {
            <div [class]="cx('emptyMessage')" [aglBind]="ptm('emptyMessage')">
                @if (emptyTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    {{ emptyMessage || config.translation.emptyMessage }}
                }
            </div>
        }
        <ng-container *ngTemplateOutlet="footerTemplate() ?? null" />
    `,
    // The nodes are changed where they are, by the application too.
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None,
    providers: [TreeStyle, { provide: PARENT_INSTANCE, useExisting: Tree }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(pointerdown)': 'onPointerDown($event)',
        '(click)': 'onClick($event)',
        '(dblclick)': 'onDoubleClick($event)',
        '(contextmenu)': 'onContextMenu($event)',
        '(focusin)': 'onFocusIn($event)',
        '(keydown)': 'onKeyDown($event)',
        '(dragstart)': 'onDragStart($event)',
        '(dragover)': 'onDragOver($event)',
        '(dragleave)': 'onDragLeave($event)',
        '(drop)': 'onDrop($event)',
        '(dragend)': 'onDragEnd()'
    },
    hostDirectives: [Bind]
})
export class Tree extends BaseComponent<TreePassThrough> implements BlockableUI {
    componentName = 'Tree';

    _componentStyle = inject(TreeStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The nodes.
     * @group Props
     */
    @Input() value: TreeNode[] | null | undefined;
    /**
     * Whether one node is chosen, or several, or each has a checkbox.
     * @group Props
     */
    @Input() selectionMode: 'single' | 'multiple' | 'checkbox' | null | undefined;
    /**
     * Whether a layer lies over the tree while `loading` is set, or a node that is `loading` shows it in its place.
     * @defaultValue mask
     * @group Props
     */
    @Input() loadingMode: 'mask' | 'icon' = 'mask';
    /**
     * The node, or nodes, that are chosen.
     * @group Props
     */
    selection = model<TreeNode | TreeNode[] | null | undefined>(null);
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Menu that a right click on a node opens.
     * @group Props
     */
    @Input() contextMenu: { show: (event: MouseEvent) => void; hideCallback?: (() => void) | null } | null | undefined;
    /**
     * Whether a right click also chooses the node, or only marks it as `contextMenuSelection`.
     * @defaultValue joint
     * @group Props
     */
    @Input() contextMenuSelectionMode: 'separate' | 'joint' = 'joint';
    /**
     * The node that the menu was opened on.
     * @group Props
     */
    contextMenuSelection = model<TreeNode | null>(null);
    /**
     * What the nodes of this tree are, for the trees they can be dropped on.
     * @group Props
     */
    @Input() draggableScope: string | string[] | undefined;
    /**
     * What can be dropped on this tree. Without it that is anything.
     * @group Props
     */
    @Input() droppableScope: string | string[] | undefined;
    /**
     * Whether the nodes can be dragged.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) draggableNodes: boolean | undefined;
    /**
     * Whether nodes can be dropped on the tree and on its nodes.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) droppableNodes: boolean | undefined;
    /**
     * Whether a click takes the place of what was chosen, unless the Command or the Control key is held. On a touch screen it never does.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) metaKeySelection: boolean = false;
    /**
     * Whether a node is checked once all the nodes in it are.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) propagateSelectionUp: boolean = true;
    /**
     * Whether checking a node checks all the nodes in it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) propagateSelectionDown: boolean = true;
    /**
     * Whether the nodes are still to come.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) loading: boolean | undefined;
    /**
     * Icon that says so.
     * @group Props
     */
    @Input() loadingIcon: string | undefined;
    /**
     * Text in place of the nodes when there are none.
     * @group Props
     */
    @Input() emptyMessage: string = '';
    /**
     * What the tree is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * What the button that opens a node is called for a screen reader.
     * @group Props
     */
    @Input() togglerAriaLabel: string | undefined;
    /**
     * Id of the element that names the tree for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Whether a node is only dropped once `accept` of the event is called.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) validateDrop: boolean | undefined;
    /**
     * Whether there is a field that narrows the nodes down.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) filter: boolean | undefined;
    /**
     * Whether that field gets the focus when the tree is shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) filterInputAutoFocus: boolean = false;
    /**
     * Fields of a node that are searched, with commas between them.
     * @defaultValue label
     * @group Props
     */
    @Input() filterBy: string = 'label';
    /**
     * Whether a node that is found keeps all that is in it (`lenient`) or only what is found too (`strict`).
     * @defaultValue lenient
     * @group Props
     */
    @Input() filterMode: string = 'lenient';
    /**
     * What the template of the field is given: `filter` and `reset`.
     * @group Props
     */
    @Input() filterOptions: TreeFilterTemplateContext['$implicit'] = { filter: (value) => this._filter(value), reset: () => this.resetFilter() };
    /**
     * Text in that field while it is empty.
     * @group Props
     */
    @Input() filterPlaceholder: string | undefined;
    /**
     * The nodes that were found.
     * @group Props
     */
    @Input() filteredNodes: TreeNode[] | null | undefined;
    /**
     * Language of the nodes, for finding them.
     * @group Props
     */
    @Input() filterLocale: string | undefined;
    /**
     * Height past which the nodes scroll. `flex` takes the room that there is.
     * @group Props
     */
    @Input() scrollHeight: string | undefined;
    /**
     * Whether nodes are loaded as they are scrolled to, with `virtualScroll`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) lazy: boolean = false;
    /**
     * Whether only the nodes that are seen are in the page.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) virtualScroll: boolean | undefined;
    /**
     * Height of a node, in pixels, with `virtualScroll`.
     * @group Props
     */
    @Input({ transform: numberAttribute }) virtualScrollItemSize: number | undefined;
    /**
     * Options of the scroller, with `virtualScroll`.
     * @group Props
     */
    @Input() virtualScrollOptions: ScrollerOptions | undefined;
    /**
     * How far a node is moved in for each one it is in, in rem, with `virtualScroll`.
     * @defaultValue 1.5
     * @group Props
     */
    @Input({ transform: numberAttribute }) indentation: number = 1.5;
    /**
     * What tells nodes apart from one time to the next. With `virtualScroll` it is given `{ node, level }`.
     * @group Props
     */
    @Input() trackBy: Function = (_index: number, item: TreeNode | { node: TreeNode }) => item?.['node' as keyof typeof item] ?? item;
    /**
     * Whether a node that is checked is also marked as chosen.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) highlightOnSelect: boolean = false;
    /**
     * Emits when a node is chosen.
     * @param {TreeNodeSelectEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeSelect: EventEmitter<TreeNodeSelectEvent> = new EventEmitter<TreeNodeSelectEvent>();
    /**
     * Emits when a node is not chosen any more.
     * @param {TreeNodeUnSelectEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeUnselect: EventEmitter<TreeNodeUnSelectEvent> = new EventEmitter<TreeNodeUnSelectEvent>();
    /**
     * Emits when a node opens.
     * @param {TreeNodeExpandEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeExpand: EventEmitter<TreeNodeExpandEvent> = new EventEmitter<TreeNodeExpandEvent>();
    /**
     * Emits when a node closes.
     * @param {TreeNodeCollapseEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeCollapse: EventEmitter<TreeNodeCollapseEvent> = new EventEmitter<TreeNodeCollapseEvent>();
    /**
     * Emits when the menu of a node opens.
     * @param {TreeNodeContextMenuSelectEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeContextMenuSelect: EventEmitter<TreeNodeContextMenuSelectEvent> = new EventEmitter<TreeNodeContextMenuSelectEvent>();
    /**
     * Emits on a double click on a node.
     * @param {TreeNodeDoubleClickEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeDoubleClick: EventEmitter<TreeNodeDoubleClickEvent> = new EventEmitter<TreeNodeDoubleClickEvent>();
    /**
     * Emits when a node is dropped.
     * @param {TreeNodeDropEvent} event - What was dropped, and where.
     * @group Emits
     */
    @Output() onNodeDrop: EventEmitter<TreeNodeDropEvent> = new EventEmitter<TreeNodeDropEvent>();
    /**
     * Emits when more nodes are to be loaded, with `lazy`.
     * @param {TreeLazyLoadEvent} event - The places that are seen.
     * @group Emits
     */
    @Output() onLazyLoad: EventEmitter<TreeLazyLoadEvent> = new EventEmitter<TreeLazyLoadEvent>();
    /**
     * Emits as the nodes are scrolled, with `virtualScroll`.
     * @param {TreeScrollEvent} event - Browser event.
     * @group Emits
     */
    @Output() onScroll: EventEmitter<TreeScrollEvent> = new EventEmitter<TreeScrollEvent>();
    /**
     * Emits when other nodes are in the page, with `virtualScroll`.
     * @param {TreeScrollIndexChangeEvent} event - The places that are seen.
     * @group Emits
     */
    @Output() onScrollIndexChange: EventEmitter<TreeScrollIndexChangeEvent> = new EventEmitter<TreeScrollIndexChangeEvent>();
    /**
     * Emits when the nodes are narrowed down.
     * @param {TreeFilterEvent} event - What was asked for, and found.
     * @group Emits
     */
    @Output() onFilter: EventEmitter<TreeFilterEvent> = new EventEmitter<TreeFilterEvent>();
    /**
     * The field that narrows the nodes down.
     * @group Templates
     */
    filterTemplate = contentChild<TemplateRef<TreeFilterTemplateContext>>('filter', { descendants: false });
    /**
     * Content of a node.
     * @group Templates
     */
    nodeTemplate = contentChild<TemplateRef<TreeNodeTemplateContext>>('node', { descendants: false });
    /**
     * Content over the nodes.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content under them.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * What is shown in place of nodes that are still to come, with `virtualScroll`.
     * @group Templates
     */
    loaderTemplate = contentChild<TemplateRef<TreeLoaderTemplateContext>>('loader', { descendants: false });
    /**
     * Content in place of the nodes when there are none.
     * @group Templates
     */
    emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });
    /**
     * Icon of the button that opens a node.
     * @group Templates
     */
    togglerIconTemplate = contentChild<TemplateRef<TreeTogglerIconTemplateContext>>('togglericon', { descendants: false });
    /**
     * Icon in the checkbox of a node.
     * @group Templates
     */
    checkboxIconTemplate = contentChild<TemplateRef<TreeCheckboxIconTemplateContext>>('checkboxicon', { descendants: false });
    /**
     * Icon that says that the nodes are still to come.
     * @group Templates
     */
    loadingIconTemplate = contentChild<TemplateRef<void>>('loadingicon', { descendants: false });
    /**
     * Icon in the field that narrows them down.
     * @group Templates
     */
    filterIconTemplate = contentChild<TemplateRef<void>>('filtericon', { descendants: false });

    /** The nodes that are seen, one after another, with `virtualScroll`. */
    serializedValue: TreeRow[] | null | undefined;

    protected readonly id = uuid('pn_id_');

    protected readonly filterValue = signal('');

    /** The nodes that are chosen, by their key or by themselves. */
    private readonly chosen = computed(() => new Map([this.selection() ?? []].flat().map((node) => [idOf(node), node])));

    /** The node that Tab comes back to. */
    private readonly current = signal<TreeNode | null>(null);

    private readonly over = signal<TreeDropPlace | null>(null, { equal: (a, b) => a?.path === b?.path && a?.position === b?.position && !a === !b });

    protected readonly dragged = signal<TreeNode | null>(null);

    private readonly scroller = viewChild<Scroller>('scroller');

    private readonly wrapper = viewChild<{ nativeElement: HTMLElement }>('wrapper');

    private readonly typeahead = new ɵTypeahead();

    /** The nodes that were found are copies: these are the ones of `value`. */
    private readonly originals = new WeakMap<TreeNode, TreeNode>();

    // Without one of the application, nodes can be dragged in the tree itself.
    private readonly dragDropService = inject(TreeDragDropService, { optional: true }) ?? new TreeDragDropService();

    private readonly subscriptions = new Subscription();

    private drag: TreeNodeDragEvent | null = null;

    protected touched = false;

    onInit(): void {
        this.subscriptions.add(this.dragDropService.dragStart$.subscribe((event) => (this.drag = event)));
        this.subscriptions.add(
            this.dragDropService.dragStop$.subscribe(() => {
                this.drag = null;
                this.over.set(null);
                this.dragged.set(null);
                this.refresh();
            })
        );
    }

    onChanges({ value, filterBy, filterMode, filterLocale }: SimpleChanges): void {
        if (value || filterBy || filterMode || filterLocale) this.refresh();
        else this.updateSerializedValue();
    }

    /** Takes in what was changed in the nodes. */
    private refresh(): void {
        const link = (nodes: TreeNode[] | null | undefined, parent?: TreeNode) =>
            nodes?.forEach((node) => {
                // Not to be counted among what a node holds: a form, or JSON, would go round in a circle.
                if (node.parent !== parent) Object.defineProperty(node, 'parent', { value: parent, writable: true, configurable: true, enumerable: false });
                link(node.children, node);
            });

        link(this.value);
        if (this.filterValue()) this.filteredNodes = this.find(this.filterValue());
        this.updateSerializedValue();
        this.cd.markForCheck();
    }

    protected get roots(): TreeNode[] {
        return this.filteredNodes ?? this.value ?? [];
    }

    protected get picks(): boolean {
        return this.selectionMode === 'single' || this.selectionMode === 'multiple';
    }

    protected get checks(): boolean {
        return this.selectionMode === 'checkbox';
    }

    protected get multiple(): boolean {
        return this.selectionMode === 'multiple' || this.checks;
    }

    private original(node: TreeNode): TreeNode {
        return this.originals.get(node) ?? node;
    }

    isSelected(node: TreeNode): boolean {
        return !!this.selectionMode && this.chosen().has(idOf(this.original(node)));
    }

    protected isPartial(node: TreeNode): boolean {
        return !!this.original(node).partialSelected && !this.isSelected(node);
    }

    protected isMarked(node: TreeNode): boolean {
        const marked = this.contextMenuSelection();

        return !!marked && idOf(marked) === idOf(this.original(node));
    }

    protected isLeaf({ leaf, children }: TreeNode): boolean {
        return leaf !== false && !children?.length;
    }

    protected isOver(path: string | undefined, position: number): boolean {
        const over = this.over();

        return !!over && over.path === path && over.position === position;
    }

    protected iconOf({ icon, expanded, expandedIcon, collapsedIcon, children }: TreeNode): string | undefined {
        return icon || (expanded && children?.length ? expandedIcon : collapsedIcon);
    }

    /** The nodes that are seen, one after another. */
    protected rows(): TreeRow[] {
        const rows: TreeRow[] = [];
        const add = (nodes: TreeNode[], parent: TreeNode | null, prefix: string, level: number) =>
            nodes.forEach((node, index) => {
                const path = `${prefix}_${index}`;

                rows.push({ node, parent, level, index, size: nodes.length, path });
                if (node.expanded && node.children) add(node.children, node, path, level + 1);
            });

        add(this.roots, null, '', 0);

        return rows;
    }

    updateSerializedValue(): void {
        this.serializedValue = this.virtualScroll ? this.rows() : null;
    }

    /** The one node that Tab comes to: where the focus was, or what is chosen, or the first. */
    protected stopOf(rows: TreeRow[] | null | undefined): string | undefined {
        const current = this.current();

        return ((current && rows?.find(({ node }) => this.original(node) === current)) || rows?.find(({ node }) => this.isSelected(node)) || rows?.[0])?.path;
    }

    /** The node of an element. */
    private rowOf(element: Element | null | undefined): TreeRow | undefined {
        const path = element?.id.startsWith(`${this.id}_`) ? element.id.slice(this.id.length) : undefined;

        return path ? this.rows().find((row) => row.path === path) : undefined;
    }

    /** The content of a node that an event is on: not what lies between nodes. */
    private contentAt({ target }: Event): HTMLElement | null {
        return (target as Element).closest<HTMLElement>(NODE);
    }

    // A method, for a listener that ends in `false` cancels its event, and nothing could be dragged.
    protected onPointerDown(event: PointerEvent): void {
        this.touched = event.pointerType === 'touch';
    }

    protected onClick(event: MouseEvent): void {
        const content = this.contentAt(event);
        const row = this.rowOf(content);

        if (!row) return;
        // The first child that is a button is the one that opens the node.
        if (content!.querySelector(':scope > button')?.contains(event.target as Node)) {
            this.toggle(row, event);
            // Not the button: the keys are for the node.
            content!.focus({ preventScroll: true });
        } else {
            this.choose(row, event);
        }
    }

    protected onDoubleClick(event: MouseEvent): void {
        const row = this.rowOf(this.contentAt(event));

        if (row) this.onNodeDoubleClick.emit({ originalEvent: event, node: this.original(row.node) });
    }

    protected onContextMenu(event: MouseEvent): void {
        const { contextMenu: menu } = this;
        const row = menu && this.rowOf(this.contentAt(event));

        if (!row) return;

        const node = this.original(row.node);

        if (this.contextMenuSelectionMode === 'separate') this.contextMenuSelection.set(node);
        // Checkboxes are not lost for a menu.
        else if (!this.checks && node.selectable !== false && !this.chosen().has(idOf(node))) this.selection.set(this.selectionMode === 'single' ? node : [node]);
        menu.show(event);
        menu.hideCallback = () => this.contextMenuSelection.set(null);
        this.onNodeContextMenuSelect.emit({ originalEvent: event, node });
    }

    protected onFocusIn(event: FocusEvent): void {
        const row = this.rowOf(this.contentAt(event));

        if (row) this.current.set(this.original(row.node));
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { key } = event;
        // What is in a node has its own keys.
        const row = this.rowOf(event.target as Element);

        if (!row || event.altKey || event.defaultPrevented) return;

        const { node } = row;
        const rows = this.rows();
        const at = rows.findIndex(({ path }) => path === row.path);
        const [open, close] = isRTL(this.el.nativeElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
        const leaf = this.isLeaf(node);
        let to: TreeRow | undefined;

        if (key === 'Enter' || key === ' ') {
            this.touched = false;
            if (event.repeat) return;
            if (this.selectionMode) this.choose(row, event);
            else if (!leaf) this.toggle(row, event);
        } else if (event.ctrlKey || event.metaKey) return;
        else if (key === 'ArrowDown') to = rows[at + 1];
        else if (key === 'ArrowUp') to = rows[at - 1];
        else if (key === 'Home') to = rows[0];
        else if (key === 'End') to = rows[rows.length - 1];
        else if (key === open) {
            if (node.expanded) to = rows[at + 1]?.parent === node ? rows[at + 1] : undefined;
            else if (!leaf) this.toggle(row, event);
        } else if (key === close) {
            if (node.expanded && !leaf) this.toggle(row, event);
            else to = rows.find(({ node }) => node === row.parent);
        } else if (isPrintableCharacter(key)) to = this.typeahead.find(key, rows, rows[at], ({ node }) => node.label, this.filterLocale);
        else return;

        event.preventDefault();
        if (to) this.goTo(to, rows.indexOf(to));
    }

    /** Gives the focus to a node, and scrolls to it. */
    private goTo(row: TreeRow, index: number, frames = 10): void {
        const element = this.document.getElementById(this.id + row.path);

        if (element) {
            element.focus();
        } else if (frames) {
            // It is put into the page once the scroller has come to it, and that takes one that has just been shown a while.
            this.scroller()?.scrollToIndex(index);
            requestAnimationFrame(() => this.goTo(row, index, frames - 1));
        }
    }

    private toggle({ node: view }: TreeRow, originalEvent: Event): void {
        const node = this.original(view);

        view.expanded = !view.expanded;
        this.updateSerializedValue();
        (view.expanded ? this.onNodeExpand : this.onNodeCollapse).emit({ originalEvent, node });
    }

    private choose({ node: view }: TreeRow, originalEvent: MouseEvent | KeyboardEvent): void {
        const node = this.original(view);
        const id = idOf(node);
        const chosen = this.chosen();

        if (!this.selectionMode || node.selectable === false) return;

        const others = [...chosen.values()].filter((other) => idOf(other) !== id);
        const replaces = this.metaKeySelection && !this.touched && !originalEvent.metaKey && !originalEvent.ctrlKey;
        const select = !chosen.has(id) || (replaces && !this.checks);

        if (this.checks) this.selection.set(this.check(view, select));
        else if (this.selectionMode === 'single') this.selection.set(select ? node : null);
        else this.selection.set(select ? [...(replaces ? [] : others), node] : others);
        (select ? this.onNodeSelect : this.onNodeUnselect).emit({ originalEvent, node });
    }

    /** What is chosen once a node was checked, or not any more: with what is in it, and what it is in. */
    private check(view: TreeNode, select: boolean): TreeNode[] {
        const chosen = new Map(this.chosen());
        const mark = (node: TreeNode, select: boolean, partial = false) => {
            const id = idOf(node);

            if (!select) chosen.delete(id);
            else if (!chosen.has(id)) chosen.set(id, node);
            node.partialSelected = partial;
        };
        const follow = (node: TreeNode) => {
            const children = node.children ?? [];
            const checked = children.filter((child) => chosen.has(idOf(child))).length;
            const all = checked === children.length;

            mark(node, all, !all && (checked > 0 || children.some(({ partialSelected }) => partialSelected)));
        };
        const down = (view: TreeNode) => {
            const node = this.original(view);

            mark(node, select);
            if (!this.propagateSelectionDown || !view.children?.length) return;
            view.children.forEach(down);
            // Some of what is in it may have been filtered out.
            follow(node);
        };

        down(view);
        if (this.propagateSelectionUp) for (let { parent } = this.original(view); parent; { parent } = parent) follow(parent);

        return [...chosen.values()];
    }

    /** Whether what is dragged can be dropped on a node, or on the tree. */
    private allows(target: TreeNode | null): boolean {
        const { drag } = this;

        if (!drag?.node || (this.droppableScope && !shares(drag.scope, this.droppableScope))) return false;
        // The nodes of a tree are moved to another one, or to a node.
        if (!target) return !shares(drag.scope, this.draggableScope);
        // Not on itself, nor on what is in it.
        for (let node: TreeNode | undefined = target; node; node = node.parent) if (node === drag.node) return false;

        return true;
    }

    protected onDragStart(event: DragEvent): void {
        const content = event.target as HTMLElement;
        const row = content.draggable && content === this.contentAt(event) ? this.rowOf(content) : undefined;

        if (!row) return;

        const node = this.original(row.node);
        const subNodes = node.parent?.children ?? this.value ?? [];

        event.dataTransfer!.effectAllowed = 'all';
        // Without any the browser does not drag.
        event.dataTransfer!.setData('text', node.label ?? 'node');
        this.dragged.set(row.node);
        this.dragDropService.startDrag({ tree: this, node, subNodes, index: subNodes.indexOf(node), scope: this.draggableScope });
    }

    protected onDragOver(event: DragEvent): void {
        if (!this.droppableNodes || !this.drag) return;
        if (this.over() && (event.target as Element).closest('[data-pc-section=droppoint]')) {
            // The mark of the place, which may have a height of its own: the place stays.
            event.preventDefault();
            event.stopPropagation();

            return;
        }

        const content = this.contentAt(event);
        const row = this.rowOf(content);
        const node = row ? this.original(row.node) : null;
        let position: TreeDropPlace['position'] = 0;

        if (row) {
            const { top, height } = content!.getBoundingClientRect();
            const down = (event.clientY - top) / height;

            position = down < 0.25 ? -1 : down > 0.75 ? 1 : 0;
        }

        const allowed = this.allows(node) && (!!position || node?.droppable !== false);

        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer!.dropEffect = allowed ? 'move' : 'none';
        this.over.set(allowed ? { path: row?.path, position } : null);
    }

    protected onDragLeave({ relatedTarget }: DragEvent): void {
        if (!this.el.nativeElement.contains(relatedTarget as Node | null)) this.over.set(null);
    }

    protected onDrop(event: DragEvent): void {
        const { drag } = this;
        const over = this.over();

        if (!this.droppableNodes || !drag) return;
        event.preventDefault();
        event.stopPropagation();
        this.over.set(null);
        if (!over) return;

        const row = over.path ? this.rows().find(({ path }) => path === over.path) : undefined;
        const dropNode = row ? this.original(row.node) : null;
        const accept = () => this.insert(drag, dropNode, over.position);

        if (!this.validateDrop) accept();
        this.onNodeDrop.emit({ originalEvent: event, dragNode: drag.node, dropNode, index: row?.index ?? drag.index, ...(this.validateDrop ? { accept } : {}) });
    }

    private insert({ node, subNodes, index }: TreeNodeDragEvent, target: TreeNode | null, position: number): void {
        if (!node || !subNodes?.includes(node)) return;
        subNodes.splice(subNodes.indexOf(node), 1);

        // What it is put into may have been empty.
        const siblings = !target || (position && !target.parent) ? (this.value ??= []) : ((position ? target.parent! : target).children ??= []);

        siblings.splice(target && position ? siblings.indexOf(target) + (position > 0 ? 1 : 0) : siblings.length, 0, node);
        this.dragDropService.stopDrag({ node, subNodes: siblings, index });
        this.refresh();
    }

    protected onDragEnd(): void {
        if (this.dragged()) this.dragDropService.stopDrag({ node: this.drag?.node });
    }

    protected onFilterInput(event: Event): void {
        this._filter((event.target as HTMLInputElement).value);
    }

    /** From the field to what it found. */
    protected onFilterDown(event: Event): void {
        event.preventDefault();
        this.focus();
    }

    /** The nodes that a text is in, or that have such a one in them. */
    private find(text: string): TreeNode[] {
        const plain = (value: unknown) => removeAccents(String(value ?? '')).toLocaleLowerCase(this.filterLocale);
        const fields = this.filterBy.split(',').map((field) => field.trim());
        const wanted = plain(text);
        const search = (nodes: TreeNode[] | null | undefined): TreeNode[] =>
            (nodes ?? []).flatMap((node) => {
                const found = fields.some((field) => plain(resolveFieldData(node, field)).includes(wanted));
                const all = found && (this.filterMode !== 'strict' || this.isLeaf(node));
                const children = all ? node.children : search(node.children);

                if (!found && !children?.length) return [];

                const copy = { ...node, children, expanded: all ? node.expanded : !!children?.length };

                this.originals.set(copy, node);

                return [copy];
            });

        return search(this.value);
    }

    _filter(value: string): void {
        this.filterValue.set(value);
        this.filteredNodes = value ? this.find(value) : null;
        this.updateSerializedValue();
        this.onFilter.emit({ filter: value, filteredValue: this.filteredNodes });
        this.cd.markForCheck();
    }

    /**
     * Shows all the nodes again.
     * @group Method
     */
    resetFilter(): void {
        if (!this.filterValue() && !this.filteredNodes) return;
        this.filterValue.set('');
        this.filteredNodes = null;
        this.updateSerializedValue();
        this.cd.markForCheck();
    }

    /**
     * Scrolls to a node by its place, with `virtualScroll`.
     * @param {number} index - Place of the node among those that are seen.
     * @group Method
     */
    scrollToVirtualIndex(index: number): void {
        this.scroller()?.scrollToIndex(index);
    }

    /**
     * Scrolls the nodes.
     * @param {ScrollToOptions} options - Where to.
     * @group Method
     */
    scrollTo(options: ScrollToOptions): void {
        if (this.virtualScroll) this.scroller()?.scrollTo(options);
        else this.wrapper()?.nativeElement.scrollTo(options);
    }

    /**
     * Gives the focus to the node that Tab comes to: where it was last, or what is chosen, or the first.
     * @group Method
     */
    focus(): void {
        const rows = this.rows();
        const stop = this.stopOf(rows);
        const at = rows.findIndex(({ path }) => path === stop);

        if (at >= 0) this.goTo(rows[at], at);
    }

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement;
    }

    protected getPTOptions(key: string, node: TreeNode, index: number) {
        return this.ptm(key, {
            context: { node, index, expanded: node.expanded, selected: this.picks ? this.isSelected(node) : undefined, checked: this.checks ? this.isSelected(node) : undefined, partialChecked: this.isPartial(node), leaf: this.isLeaf(node) }
        });
    }

    onDestroy(): void {
        this.typeahead.destroy();
        this.subscriptions.unsubscribe();
        if (this.dragged()) this.dragDropService.stopDrag({});
    }
}

@NgModule({
    imports: [Tree, SharedModule],
    exports: [Tree, SharedModule]
})
export class TreeModule {}
