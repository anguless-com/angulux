import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, forwardRef, inject, Input, input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { MotionOptions } from '@anguless/angulux-motion';
import { getFocusableElements, uuid } from '@anguless/angulux-utils';
import { OverlayModeType, OverlayOnHideEvent, OverlayOnShowEvent, OverlayOptions, ScrollerOptions, SharedModule, TreeNode } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { Chip } from '@anguless/angulux/chip';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { Fluid } from '@anguless/angulux/fluid';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { Overlay } from '@anguless/angulux/overlay';
import { Tree } from '@anguless/angulux/tree';
import type { TreeFilterEvent, TreeNodeSelectEvent, TreeNodeUnSelectEvent } from '@anguless/angulux/types/tree';
import type {
    TreeSelectHeaderTemplateContext,
    TreeSelectItemCheckboxIconTemplateContext,
    TreeSelectItemTogglerIconTemplateContext,
    TreeSelectNodeCollapseEvent,
    TreeSelectNodeExpandEvent,
    TreeSelectNodeTemplateContext,
    TreeSelectPassThrough,
    TreeSelectValueTemplateContext
} from '@anguless/angulux/types/treeselect';
import { TreeSelectStyle } from './style/treeselectstyle';

export const TREESELECT_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => TreeSelect),
    multi: true
};

/**
 * TreeSelect is a field whose value is chosen from a tree: one node, or several.
 *
 * The keyboard is in the tree while it is open. Escape goes back to the field, and Tab goes on past it.
 * @group Components
 */
@Component({
    selector: 'agl-treeSelect, agl-treeselect, agl-tree-select',
    imports: [NgTemplateOutlet, AutoFocus, Bind, ChevronDownIcon, Chip, Overlay, TimesIcon, Tree],
    template: `
        <div class="p-hidden-accessible" [aglBind]="ptm('hiddenInputContainer')">
            <input
                #input
                readonly
                type="text"
                role="combobox"
                [value]="label()"
                [attr.name]="name()"
                [attr.aria-required]="$required() || null"
                [attr.aria-invalid]="$invalid() || null"
                [attr.disabled]="$disabled() ? '' : null"
                [attr.placeholder]="placeholder"
                [attr.tabindex]="$disabled() ? -1 : tabindex"
                [attr.id]="inputId"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="ariaLabelledBy"
                aria-haspopup="tree"
                [attr.aria-expanded]="open()"
                [attr.aria-controls]="open() ? listId : null"
                (focus)="onInputFocus($event)"
                (blur)="onInputBlur($event)"
                (keydown)="onKeyDown($event)"
                [aglAutoFocus]="autofocus"
                [aglBind]="ptm('hiddenInput')"
            />
        </div>
        <div [class]="cx('labelContainer')" aria-hidden="true" [attr.aria-disabled]="$disabled() || null" [aglBind]="ptm('labelContainer')">
            <div [class]="cn(cx('label'), labelStyleClass)" [style]="labelStyle" [aglBind]="ptm('label')">
                @if (valueTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: { $implicit: modelValue(), placeholder: placeholder }" />
                } @else if (display === 'chip' && nodes().length) {
                    @for (node of nodes(); track node) {
                        <div [class]="cx('chipItem')" [aglBind]="ptm('chipItem')">
                            <agl-chip [unstyled]="unstyled()" [label]="node.label" [class]="cx('pcChip')" [pt]="ptm('pcChip')" />
                        </div>
                    }
                } @else {
                    {{ label() || placeholder || '&nbsp;' }}
                }
            </div>
        </div>
        @if (showClear && $filled() && !$disabled()) {
            <button #clearButton type="button" tabindex="-1" [class]="cx('clearIcon')" [attr.aria-label]="config.translation.clear" [aglBind]="ptm('clearIcon')">
                @if (clearIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="times" aria-hidden="true" />
                }
            </button>
        }
        <div [class]="cx('dropdown')" aria-hidden="true" [aglBind]="ptm('dropdown')">
            @if (triggerIconTemplate() ?? dropdownIconTemplate(); as template) {
                <span [class]="cx('dropdownIcon')" [aglBind]="ptm('dropdownIcon')"><ng-container *ngTemplateOutlet="template" /></span>
            } @else {
                <svg data-p-icon="chevron-down" [class]="cx('dropdownIcon')" [aglBind]="ptm('dropdownIcon')" />
            }
        </div>
        <agl-overlay
            #overlay
            [hostAttrSelector]="$attrSelector"
            [visible]="open()"
            [options]="overlayOptions"
            target="@parent"
            [appendTo]="$appendTo()"
            [unstyled]="unstyled()"
            [pt]="ptm('pcOverlay')"
            [motionOptions]="motionOptions()"
            (onBeforeEnter)="onPanelEnter()"
            (onShow)="onShow.emit($event)"
            (onHide)="hide()"
        >
            <ng-template #content>
                <div #panel tabindex="-1" [attr.id]="listId" [class]="cn(cx('panel'), panelStyleClass, panelClass)" [style]="panelStyle" (keydown)="onPanelKeyDown($event)" [aglBind]="ptm('panel')">
                    <ng-container *ngTemplateOutlet="headerTemplate() ?? null; context: { $implicit: modelValue(), options: options }" />
                    <div [class]="cx('treeContainer')" [aglBind]="ptm('treeContainer')">
                        <agl-tree
                            #tree
                            [value]="options"
                            [ariaLabel]="ariaLabelledBy ? undefined : ariaLabel || config.translation.aria?.listLabel"
                            [ariaLabelledBy]="ariaLabelledBy"
                            [scrollHeight]="scrollHeight"
                            [propagateSelectionDown]="propagateSelectionDown"
                            [propagateSelectionUp]="propagateSelectionUp"
                            [selectionMode]="selectionMode"
                            [selection]="modelValue()"
                            (selectionChange)="update($event)"
                            [metaKeySelection]="metaKeySelection"
                            [emptyMessage]="emptyMessage"
                            [filter]="filter"
                            [filterBy]="filterBy"
                            [filterMode]="filterMode"
                            [filterPlaceholder]="filterPlaceholder"
                            [filterLocale]="filterLocale"
                            [virtualScroll]="virtualScroll"
                            [virtualScrollItemSize]="virtualScrollItemSize"
                            [virtualScrollOptions]="virtualScrollOptions"
                            [loading]="loading"
                            [loadingMode]="loadingMode"
                            (onNodeSelect)="onSelect($event)"
                            (onNodeUnselect)="onNodeUnselect.emit($event)"
                            (onNodeExpand)="onNodeExpand.emit($event); align()"
                            (onNodeCollapse)="onNodeCollapse.emit($event); align()"
                            (onFilter)="onFiltered($event)"
                            [pt]="ptm('pcTree')"
                            [unstyled]="unstyled()"
                        >
                            @if (nodeTemplate(); as template) {
                                <ng-template #node let-node><ng-container *ngTemplateOutlet="template; context: { $implicit: node }" /></ng-template>
                            }
                            @if (emptyTemplate(); as template) {
                                <ng-template #empty><ng-container *ngTemplateOutlet="template" /></ng-template>
                            }
                            @if (itemTogglerIconTemplate(); as template) {
                                <ng-template #togglericon let-expanded><ng-container *ngTemplateOutlet="template; context: { $implicit: expanded }" /></ng-template>
                            }
                            @if (itemCheckboxIconTemplate(); as template) {
                                <ng-template #checkboxicon let-selected let-partialSelected="partialSelected"><ng-container *ngTemplateOutlet="template; context: { $implicit: selected, partialSelected }" /></ng-template>
                            }
                            @if (itemLoadingIconTemplate(); as template) {
                                <ng-template #loadingicon><ng-container *ngTemplateOutlet="template" /></ng-template>
                            }
                            @if (filterIconTemplate(); as template) {
                                <ng-template #filtericon><ng-container *ngTemplateOutlet="template" /></ng-template>
                            }
                        </agl-tree>
                    </div>
                    <ng-container *ngTemplateOutlet="footerTemplate() ?? null; context: { $implicit: modelValue(), options: options }" />
                </div>
            </ng-template>
        </agl-overlay>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [TREESELECT_VALUE_ACCESSOR, TreeSelectStyle, { provide: PARENT_INSTANCE, useExisting: TreeSelect }],
    host: {
        '[class]': "cn(cx('root'), containerStyleClass)",
        '[style]': 'containerStyle',
        '(click)': 'onHostClick($event)'
    },
    hostDirectives: [Bind]
})
export class TreeSelect extends BaseEditableHolder<TreeSelectPassThrough> {
    componentName = 'TreeSelect';

    _componentStyle = inject(TreeSelectStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Id of the field, for a label.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Height past which the nodes scroll.
     * @defaultValue 400px
     * @group Props
     */
    @Input() scrollHeight: string = '400px';
    /**
     * Whether a click takes the place of what was chosen, unless the Command or the Control key is held. On a touch screen it never does.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) metaKeySelection: boolean = false;
    /**
     * Whether the nodes that are chosen are shown as one text with commas, or each as a chip.
     * @defaultValue comma
     * @group Props
     */
    @Input() display: 'comma' | 'chip' = 'comma';
    /**
     * Whether one node is chosen, or several, or each has a checkbox.
     * @defaultValue single
     * @group Props
     */
    @Input() selectionMode: 'single' | 'multiple' | 'checkbox' = 'single';
    /**
     * Place of the field in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined = 0;
    /**
     * What the field is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Text in place of the value while there is none.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * Style class of the panel. `panelStyleClass` is the same.
     * @group Props
     */
    @Input() panelClass: string | string[] | { [klass: string]: unknown } | undefined;
    /**
     * Inline style of the panel.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) panelStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the panel.
     * @group Props
     */
    @Input() panelStyleClass: string | undefined;
    /**
     * Inline style of the field.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) containerStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the field.
     * @group Props
     */
    @Input() containerStyleClass: string | undefined;
    /**
     * Inline style of the value.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) labelStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the value.
     * @group Props
     */
    @Input() labelStyleClass: string | undefined;
    /**
     * Options of the panel.
     * @group Props
     */
    @Input() overlayOptions: OverlayOptions | undefined;
    /**
     * Text in place of the nodes when there are none.
     * @group Props
     */
    @Input() emptyMessage: string = '';
    /**
     * Whether there is a field in the panel that narrows the nodes down.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) filter: boolean = false;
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
     * Text in that field while it is empty.
     * @group Props
     */
    @Input() filterPlaceholder: string | undefined;
    /**
     * Language of the nodes, for finding them.
     * @group Props
     */
    @Input() filterLocale: string | undefined;
    /**
     * Whether that field gets the focus when the panel opens, and not the tree.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) filterInputAutoFocus: boolean = true;
    /**
     * Whether checking a node checks all the nodes in it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) propagateSelectionDown: boolean = true;
    /**
     * Whether a node is checked once all the nodes in it are.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) propagateSelectionUp: boolean = true;
    /**
     * Whether a button to take the value out is shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showClear: boolean = false;
    /**
     * Whether all the nodes are there again the next time the panel opens.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) resetFilterOnHide: boolean = true;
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
     * Whether the field gets the focus when it is shown.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * The nodes.
     * @group Props
     */
    @Input() options: TreeNode[] | undefined;
    /**
     * Whether the nodes are still to come.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) loading: boolean | undefined;
    /**
     * Whether a layer lies over the tree while `loading` is set, or a node that is `loading` shows it in its place.
     * @defaultValue mask
     * @group Props
     */
    @Input() loadingMode: 'mask' | 'icon' = 'mask';
    /**
     * Size of the field.
     * @group Props
     */
    size = input<'large' | 'small' | undefined>();
    /**
     * Look of the field.
     * @group Props
     */
    variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Whether the field is as wide as what it is in.
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Element that the panel is appended to.
     * @defaultValue self
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<unknown> | string | null | undefined>(undefined);
    /**
     * Options of the animation.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Emits when a node opens.
     * @param {TreeSelectNodeExpandEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeExpand: EventEmitter<TreeSelectNodeExpandEvent> = new EventEmitter<TreeSelectNodeExpandEvent>();
    /**
     * Emits when a node closes.
     * @param {TreeSelectNodeCollapseEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeCollapse: EventEmitter<TreeSelectNodeCollapseEvent> = new EventEmitter<TreeSelectNodeCollapseEvent>();
    /**
     * Emits when the panel is shown.
     * @param {OverlayOnShowEvent} event - The panel.
     * @group Emits
     */
    @Output() onShow: EventEmitter<OverlayOnShowEvent> = new EventEmitter<OverlayOnShowEvent>();
    /**
     * Emits when the panel is hidden.
     * @param {OverlayOnHideEvent} event - The panel.
     * @group Emits
     */
    @Output() onHide: EventEmitter<OverlayOnHideEvent> = new EventEmitter<OverlayOnHideEvent>();
    /**
     * Emits when the value is taken out with the button.
     * @param {Event | undefined} event - Browser event.
     * @group Emits
     */
    @Output() onClear: EventEmitter<Event | undefined> = new EventEmitter<Event | undefined>();
    /**
     * Emits when the nodes are narrowed down.
     * @param {TreeFilterEvent} event - What was asked for, and found.
     * @group Emits
     */
    @Output() onFilter: EventEmitter<TreeFilterEvent> = new EventEmitter<TreeFilterEvent>();
    /**
     * Emits when the field gets the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when it loses the focus, to the tree too.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when a node is not chosen any more.
     * @param {TreeNodeUnSelectEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeUnselect: EventEmitter<TreeNodeUnSelectEvent> = new EventEmitter<TreeNodeUnSelectEvent>();
    /**
     * Emits when a node is chosen.
     * @param {TreeNodeSelectEvent} event - The node.
     * @group Emits
     */
    @Output() onNodeSelect: EventEmitter<TreeNodeSelectEvent> = new EventEmitter<TreeNodeSelectEvent>();
    /**
     * What is shown of the value.
     * @group Templates
     */
    valueTemplate = contentChild<TemplateRef<TreeSelectValueTemplateContext>>('value', { descendants: false });
    /**
     * Content of a node.
     * @group Templates
     */
    nodeTemplate = contentChild<TemplateRef<TreeSelectNodeTemplateContext>>('node', { descendants: false });
    /**
     * Content over the tree.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<TreeSelectHeaderTemplateContext>>('header', { descendants: false });
    /**
     * Content in place of the nodes when there are none.
     * @group Templates
     */
    emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });
    /**
     * Content under the tree.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<TreeSelectHeaderTemplateContext>>('footer', { descendants: false });
    /**
     * Icon of the button that takes the value out.
     * @group Templates
     */
    clearIconTemplate = contentChild<TemplateRef<void>>('clearicon', { descendants: false });
    /**
     * Icon of the arrow. `dropdownicon` is the same.
     * @group Templates
     */
    triggerIconTemplate = contentChild<TemplateRef<void>>('triggericon', { descendants: false });
    /**
     * Icon of the arrow.
     * @group Templates
     */
    dropdownIconTemplate = contentChild<TemplateRef<void>>('dropdownicon', { descendants: false });
    /**
     * Icon in the field that narrows the nodes down.
     * @group Templates
     */
    filterIconTemplate = contentChild<TemplateRef<void>>('filtericon', { descendants: false });
    /**
     * Icon of the button that opens a node.
     * @group Templates
     */
    itemTogglerIconTemplate = contentChild<TemplateRef<TreeSelectItemTogglerIconTemplateContext>>('itemtogglericon', { descendants: false });
    /**
     * Icon in the checkbox of a node.
     * @group Templates
     */
    itemCheckboxIconTemplate = contentChild<TemplateRef<TreeSelectItemCheckboxIconTemplateContext>>('itemcheckboxicon', { descendants: false });
    /**
     * Icon that says that the nodes are still to come.
     * @group Templates
     */
    itemLoadingIconTemplate = contentChild<TemplateRef<void>>('itemloadingicon', { descendants: false });

    readonly open = signal(false);

    protected readonly focused = signal(false);

    protected readonly listId = uuid('pn_id_') + '_list';

    /** The nodes that are chosen. */
    protected readonly nodes = computed<TreeNode[]>(() => [this.modelValue() ?? []].flat());

    protected readonly label = computed(() => this.nodes().map(({ label }) => label).join(', '));

    protected readonly $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    protected readonly $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    private readonly parentFluid = inject(Fluid, { optional: true, host: true, skipSelf: true });

    private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

    private readonly clearButton = viewChild<ElementRef<HTMLElement>>('clearButton');

    private readonly overlay = viewChild.required(Overlay);

    private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

    private readonly tree = viewChild(Tree);

    private filterValue = '';

    /** The nodes that were opened to show what is chosen. */
    private opened: TreeNode[] = [];

    onChanges({ options }: SimpleChanges): void {
        if (options) this.follow();
    }

    /** Opens the way to what is chosen, and marks the nodes that some of it is in. */
    private follow(): void {
        const idOf = (node: TreeNode) => node.key || node;
        const chosen = new Set(this.nodes().map(idOf));
        const checks = this.selectionMode === 'checkbox';
        const visit = (node: TreeNode): boolean => {
            const inside = (node.children ?? []).map(visit).includes(true);
            const own = chosen.has(idOf(node));

            node.partialSelected = checks && this.propagateSelectionUp && inside && !own;
            // One that is checked is so with all that is in it.
            if (inside && !node.expanded && !(checks && own)) {
                node.expanded = true;
                this.opened.push(node);
            }

            return own || inside;
        };

        for (const node of this.opened.splice(0)) node.expanded = false;
        this.options?.forEach(visit);
    }

    get overlayVisible(): boolean {
        return this.open();
    }

    get hasFluid(): boolean {
        return this.fluid() ?? !!this.parentFluid;
    }

    /**
     * Shows the tree.
     * @group Method
     */
    show(): void {
        if (this.$disabled()) return;
        // One that was chosen among what was found is behind nodes that are not open.
        this.follow();
        this.open.set(true);
    }

    /**
     * Hides the tree.
     * @group Method
     */
    hide(): void {
        if (!this.open()) return;

        const { overlayEl: overlay, overlayMode: mode } = this.overlay();

        if (this.panel()?.nativeElement.contains(this.document.activeElement)) this.focus();
        this.open.set(false);
        if (this.resetFilterOnHide) this.filterValue = '';
        this.onModelTouched();
        this.onHide.emit({ overlay, target: this.el.nativeElement, mode: mode as OverlayModeType });
    }

    /**
     * Takes the value out.
     * @param {Event} event - Browser event.
     * @group Method
     */
    clear(event?: Event): void {
        this.update(null);
        this.follow();
        this.onClear.emit(event);
    }

    /**
     * Gives the focus to the field.
     * @group Method
     */
    focus(): void {
        this.input().nativeElement.focus({ preventScroll: true });
    }

    protected update(value: TreeNode | TreeNode[] | null | undefined): void {
        this.writeModelValue(value);
        this.onModelChange(value);
    }

    protected onSelect(event: TreeNodeSelectEvent): void {
        this.onNodeSelect.emit(event);
        if (this.selectionMode === 'single') this.hide();
    }

    protected onFiltered(event: TreeFilterEvent): void {
        if (event.filter !== this.filterValue) this.onFilter.emit(event);
        this.filterValue = event.filter;
        this.align();
    }

    /** The panel may have to go to the other side of the field, now that it has another height. */
    protected align(): void {
        afterNextRender(() => this.open() && this.overlay().alignOverlay(), { injector: this.injector });
    }

    protected onPanelEnter(): void {
        if (this.filterValue) this.tree()?._filter(this.filterValue);
        else this.tree()?.resetFilter();
        // Not to a node that is about to be drawn anew.
        afterNextRender(() => this.open() && this.enter(), { injector: this.injector });
    }

    /** Goes into the panel with the focus. */
    private enter(): void {
        const field = this.filter && this.filterInputAutoFocus ? this.panel()?.nativeElement.querySelector<HTMLElement>('input[type=search]') : null;

        if (field) field.focus({ preventScroll: true });
        else this.tree()?.focus();
    }

    protected onHostClick(event: MouseEvent): void {
        const path = event.composedPath();

        // The panel is in the field, unless it is appended to something else.
        if (this.$disabled() || path.includes(this.overlay().el.nativeElement)) return;
        this.focus();
        if (path.includes(this.clearButton()?.nativeElement as EventTarget)) this.clear(event);
        else if (this.open()) this.hide();
        else this.show();
    }

    protected onInputFocus(event: FocusEvent): void {
        this.focused.set(true);
        this.onFocus.emit(event);
    }

    protected onInputBlur(event: FocusEvent): void {
        this.focused.set(false);
        // Not on the way into the tree.
        if (!this.open()) this.onModelTouched();
        this.onBlur.emit(event);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { key } = event;
        const open = this.open();

        if (this.$disabled()) return;
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
            if (open) this.enter();
            else this.show();
        } else if (key === 'Backspace' && this.showClear && this.$filled()) {
            this.clear(event);
        } else if (key === 'Escape' && open) {
            // Not also a dialog that the field is in.
            event.stopPropagation();
            this.hide();
        } else if (key === 'Tab' && open) {
            const [first] = event.shiftKey ? [] : this.stops();

            if (!first) {
                this.hide();

                return;
            }
            first.focus();
        } else return;
        event.preventDefault();
    }

    private stops(): HTMLElement[] {
        const panel = this.panel()?.nativeElement;

        return panel ? (getFocusableElements(panel) as HTMLElement[]) : [];
    }

    protected onPanelKeyDown(event: KeyboardEvent): void {
        const { key, shiftKey, target } = event;

        if (key === 'Escape') {
            event.stopPropagation();
            event.preventDefault();
            this.hide();
        } else if (key === 'Tab') {
            const stops = this.stops();

            if (target !== stops[shiftKey ? 0 : stops.length - 1]) return;
            // The focus is on the field now, and the browser goes on from there.
            this.hide();
            if (shiftKey) event.preventDefault();
        }
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: unknown, setModelValue: (value: unknown) => void): void {
        setModelValue(value);
        this.follow();
        this.cd.markForCheck();
    }
}

@NgModule({
    imports: [TreeSelect, SharedModule],
    exports: [TreeSelect, SharedModule]
})
export class TreeSelectModule {}
