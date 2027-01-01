import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, EventEmitter, inject, Input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { equals, uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button, ButtonProps } from '@anguless/angulux/button';
import { ɵstyleOf, ɵwatchBreakpoints } from '@anguless/angulux/dom';
import { AngleDoubleDownIcon } from '@anguless/angulux/icons/angledoubledown';
import { AngleDoubleUpIcon } from '@anguless/angulux/icons/angledoubleup';
import { AngleDownIcon } from '@anguless/angulux/icons/angledown';
import { AngleUpIcon } from '@anguless/angulux/icons/angleup';
import { Listbox, ɵMove, ɵmoveItems, ɵPHONE, ɵwriteItems } from '@anguless/angulux/listbox';
import type { ListboxChangeEvent, ListboxDropEvent, ListboxFilterEvent } from '@anguless/angulux/types/listbox';
import type { OrderListFilterEvent, OrderListFilterTemplateContext, OrderListItemTemplateContext, OrderListPassThrough, OrderListSelectionChangeEvent } from '@anguless/angulux/types/orderlist';
import { OrderListStyle } from './style/orderliststyle';

/**
 * OrderList is used to put the items of a list in an order: with buttons that move what is chosen, and, with
 * `dragdrop`, by dragging or with Alt and an arrow key.
 *
 * On a phone, and with `responsive` on any screen narrower than `breakpoint`, the buttons are in a row over the list.
 * @group Components
 */
@Component({
    selector: 'agl-orderList, agl-orderlist, agl-order-list',
    imports: [NgTemplateOutlet, FormsModule, AngleDoubleDownIcon, AngleDoubleUpIcon, AngleDownIcon, AngleUpIcon, Bind, Button, Listbox],
    template: `
        <ng-template #controls>
            <div role="group" [attr.aria-label]="ariaLabel" [attr.aria-labelledby]="labelledBy" [class]="cx('controls')" [aglBind]="ptm('controls')">
                @for (move of moves; track move) {
                    @let props = propsOf(move);
                    <agl-button [buttonProps]="props" [ariaLabel]="nameOf(move)" [disabled]="!movable" (onClick)="this.move(move)" [pt]="ptm(partOf(move))" [unstyled]="unstyled()">
                        @if (iconOf(move); as template) {
                            <ng-template #icon><ng-container *ngTemplateOutlet="template" /></ng-template>
                        } @else if (!props.icon) {
                            <ng-template #icon let-iconClass="class">
                                @switch (move) {
                                    @case ('up') {
                                        <svg data-p-icon="angle-up" [class]="iconClass" aria-hidden="true" />
                                    }
                                    @case ('top') {
                                        <svg data-p-icon="angle-double-up" [class]="iconClass" aria-hidden="true" />
                                    }
                                    @case ('down') {
                                        <svg data-p-icon="angle-down" [class]="iconClass" aria-hidden="true" />
                                    }
                                    @case ('bottom') {
                                        <svg data-p-icon="angle-double-down" [class]="iconClass" aria-hidden="true" />
                                    }
                                }
                            </ng-template>
                        }
                    </agl-button>
                }
            </div>
        </ng-template>
        @if (controlsPosition !== 'right') {
            <ng-container *ngTemplateOutlet="controls" />
        }
        <agl-listbox
            [id]="id + '_list'"
            [multiple]="true"
            [options]="items()"
            [ngModel]="selection"
            (onChange)="onChange($event)"
            [optionLabel]="optionLabel ?? dataKey ?? 'name'"
            [dataKey]="dataKey"
            [trackBy]="trackBy"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [listStyle]="listStyle"
            [striped]="stripedRows"
            [tabindex]="tabindex"
            [disabled]="disabled"
            [metaKeySelection]="metaKeySelection"
            [scrollHeight]="scrollHeight"
            [autoOptionFocus]="autoOptionFocus"
            [filter]="!!filterBy"
            [filterBy]="filterBy"
            [filterLocale]="filterLocale"
            [filterMatchMode]="filterMatchMode"
            [filterPlaceHolder]="filterPlaceholder"
            [ariaFilterLabel]="ariaFilterLabel"
            (onFilter)="onFilter($event)"
            [dragdrop]="dragdrop"
            [dragSelection]="true"
            (onDrop)="onDrop($event)"
            (onFocus)="onFocus.emit($event)"
            (onBlur)="onBlur.emit($event)"
            [pt]="ptm('pcListbox')"
            [unstyled]="unstyled()"
        >
            @if (headerTemplate(); as template) {
                <ng-template #header><ng-container *ngTemplateOutlet="template" /></ng-template>
            } @else if (header) {
                <ng-template #header>{{ this.header }}</ng-template>
            }
            @if (itemTemplate(); as template) {
                <ng-template #item let-option let-selected="selected" let-index="index"><ng-container *ngTemplateOutlet="template; context: { $implicit: option, selected, index }" /></ng-template>
            }
            @if (emptyMessageTemplate(); as template) {
                <ng-template #empty><ng-container *ngTemplateOutlet="template" /></ng-template>
            }
            @if (emptyFilterMessageTemplate(); as template) {
                <ng-template #emptyfilter><ng-container *ngTemplateOutlet="template" /></ng-template>
            }
            @if (filterIconTemplate(); as template) {
                <ng-template #filtericon><ng-container *ngTemplateOutlet="template" /></ng-template>
            }
            @if (filterTemplate(); as template) {
                <ng-template #filter let-options="options"><ng-container *ngTemplateOutlet="template; context: { options }" /></ng-template>
            }
        </agl-listbox>
        @if (controlsPosition === 'right') {
            <ng-container *ngTemplateOutlet="controls" />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [OrderListStyle, { provide: PARENT_INSTANCE, useExisting: OrderList }],
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class OrderList<T = unknown> extends BaseComponent<OrderListPassThrough> {
    componentName = 'OrderList';

    _componentStyle = inject(OrderListStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Text over the list.
     * @group Props
     */
    @Input() header: string | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Place of the list in the order of Tab.
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined;
    /**
     * What the list is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the list for a screen reader. Without it, or `ariaLabel`, that is what is over the list.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Inline style of the element that scrolls the items.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) listStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Whether the buttons are over the list on a screen that is narrower than `breakpoint`. On a phone they always are.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) responsive: boolean | undefined;
    /**
     * Fields of an item that are searched, with commas between them. With it there is a field that narrows the items down.
     * @group Props
     */
    @Input() filterBy: string | undefined;
    /**
     * Text in that field while it is empty.
     * @group Props
     */
    @Input() filterPlaceholder: string | undefined;
    /**
     * Language of the items, for finding a text in them.
     * @group Props
     */
    @Input() filterLocale: string | undefined;
    /**
     * Whether a click takes the place of what was chosen, unless the Command or the Control key is held. On a touch screen it never does.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) metaKeySelection: boolean = false;
    /**
     * Whether items can be dragged, or moved with Alt and an arrow key. What is chosen goes along with an item that is chosen.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dragdrop: boolean = false;
    /**
     * Side of the list that the buttons are on.
     * @defaultValue left
     * @group Props
     */
    @Input() controlsPosition: 'left' | 'right' = 'left';
    /**
     * What the field that narrows the items down is called for a screen reader.
     * @group Props
     */
    @Input() ariaFilterLabel: string | undefined;
    /**
     * How the text of that field is looked for.
     * @defaultValue contains
     * @group Props
     */
    @Input() filterMatchMode: 'contains' | 'startsWith' | 'endsWith' | 'equals' | 'notEquals' | 'in' | 'lt' | 'lte' | 'gt' | 'gte' = 'contains';
    /**
     * Width of the screen under which the buttons are over the list, with `responsive`.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
    /**
     * Whether every other item has another background.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) stripedRows: boolean | undefined;
    /**
     * Whether it is out of use.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean = false;
    /**
     * What tells items apart from one time to the next, so that those that stay are not drawn again.
     * @group Props
     */
    @Input() trackBy: Function | undefined;
    /**
     * Height past which the items scroll.
     * @defaultValue 14rem
     * @group Props
     */
    @Input() scrollHeight: string = '14rem';
    /**
     * Whether an item is marked as soon as the list gets the focus, though none is chosen.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoOptionFocus: boolean = true;
    /**
     * Field that tells items apart. Without `optionLabel` it is the text of an item too.
     * @group Props
     */
    @Input() dataKey: string | undefined;
    /**
     * Field of an item with its text, which is shown, found by its first letters, and told to a screen reader when the
     * item is moved. Without it that is `dataKey`, or `name`.
     * @group Props
     */
    @Input() optionLabel: string | undefined;
    /**
     * The items that are chosen.
     * @group Props
     */
    @Input() selection: T[] | null | undefined = [];
    /**
     * The items. A move changes this array, and `valueChange` gives a new one.
     * @group Props
     */
    @Input() value: T[] | null | undefined;
    /**
     * Properties of all buttons.
     * @group Props
     */
    @Input() buttonProps: ButtonProps | undefined = { severity: 'secondary' };
    /**
     * Properties of the button that moves one place up.
     * @group Props
     */
    @Input() moveUpButtonProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves to the top.
     * @group Props
     */
    @Input() moveTopButtonProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves one place down.
     * @group Props
     */
    @Input() moveDownButtonProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves to the bottom.
     * @group Props
     */
    @Input() moveBottomButtonProps: ButtonProps | undefined;
    /**
     * Emits when the order changes, with a new array.
     * @param {T[]} value - The items in their new order.
     * @group Emits
     */
    @Output() valueChange: EventEmitter<T[]> = new EventEmitter<T[]>();
    /**
     * Emits when what is chosen changes.
     * @param {T[]} value - The items that are chosen.
     * @group Emits
     */
    @Output() selectionChange: EventEmitter<T[]> = new EventEmitter<T[]>();
    /**
     * Emits when items are moved.
     * @param {T[]} value - The items that were moved.
     * @group Emits
     */
    @Output() onReorder: EventEmitter<T[]> = new EventEmitter<T[]>();
    /**
     * Emits when what is chosen changes, with the event of the browser.
     * @param {OrderListSelectionChangeEvent} event - The items that are chosen.
     * @group Emits
     */
    @Output() onSelectionChange: EventEmitter<OrderListSelectionChangeEvent> = new EventEmitter<OrderListSelectionChangeEvent>();
    /**
     * Emits when the items are narrowed down.
     * @param {OrderListFilterEvent} event - The items that are left.
     * @group Emits
     */
    @Output() onFilterEvent: EventEmitter<OrderListFilterEvent> = new EventEmitter<OrderListFilterEvent>();
    /**
     * Emits when the list gets the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when it loses the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<OrderListItemTemplateContext>>('item', { descendants: false });
    /**
     * Content in place of the items when there are none.
     * @group Templates
     */
    emptyMessageTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });
    /**
     * Content in place of the items when what was typed is in none of them.
     * @group Templates
     */
    emptyFilterMessageTemplate = contentChild<TemplateRef<void>>('emptyfilter', { descendants: false });
    /**
     * The field that narrows the items down.
     * @group Templates
     */
    filterTemplate = contentChild<TemplateRef<OrderListFilterTemplateContext>>('filter', { descendants: false });
    /**
     * Content over the items.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Icon of the button that moves one place up.
     * @group Templates
     */
    moveUpIconTemplate = contentChild<TemplateRef<void>>('moveupicon', { descendants: false });
    /**
     * Icon of the button that moves to the top.
     * @group Templates
     */
    moveTopIconTemplate = contentChild<TemplateRef<void>>('movetopicon', { descendants: false });
    /**
     * Icon of the button that moves one place down.
     * @group Templates
     */
    moveDownIconTemplate = contentChild<TemplateRef<void>>('movedownicon', { descendants: false });
    /**
     * Icon of the button that moves to the bottom.
     * @group Templates
     */
    moveBottomIconTemplate = contentChild<TemplateRef<void>>('movebottomicon', { descendants: false });
    /**
     * Icon in the field that narrows the items down.
     * @group Templates
     */
    filterIconTemplate = contentChild<TemplateRef<void>>('filtericon', { descendants: false });

    protected readonly moves: readonly ɵMove[] = ['up', 'top', 'down', 'bottom'];

    readonly id = uuid('pn_id_');

    /** The items in the order in which they are shown. */
    protected readonly items = signal<T[]>([]);

    /** Whether the buttons are over the list. */
    protected readonly stacked = signal(false);

    private readonly listbox = viewChild.required<Listbox<T>>(Listbox);

    private stopWatching: (() => void) | undefined;

    onInit(): void {
        this.watch();
    }

    onChanges({ value, responsive, breakpoint }: SimpleChanges): void {
        if (value) this.items.set([...(this.value ?? [])]);
        if (this.stopWatching && (responsive || breakpoint)) this.watch();
    }

    /** Follows the width of the screen. */
    private watch(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopWatching?.();
        this.stopWatching = ɵwatchBreakpoints(this.document.defaultView!, [{ breakpoint: this.responsive ? this.breakpoint : ɵPHONE }], (option) => this.stacked.set(!!option));
    }

    /** Whether a button has something to move: what is chosen and seen. */
    protected get movable(): boolean {
        return !this.disabled && this.listbox().visibleOptions.some((item) => this.isChosen(item as T));
    }

    /** Id of what names the list. */
    protected get labelledBy(): string | null {
        return this.ariaLabelledBy || (!this.ariaLabel && (this.header || this.headerTemplate()) ? this.id + '_list_header' : null);
    }

    protected propsOf(move: ɵMove): ButtonProps {
        const props = { up: this.moveUpButtonProps, top: this.moveTopButtonProps, down: this.moveDownButtonProps, bottom: this.moveBottomButtonProps }[move];

        return { ...this.buttonProps, ...props };
    }

    protected nameOf(move: ɵMove): string | undefined {
        const { aria } = this.config.translation;

        return { up: aria?.moveUp, top: aria?.moveTop, down: aria?.moveDown, bottom: aria?.moveBottom }[move];
    }

    protected iconOf(move: ɵMove): TemplateRef<void> | undefined {
        return { up: this.moveUpIconTemplate(), top: this.moveTopIconTemplate(), down: this.moveDownIconTemplate(), bottom: this.moveBottomIconTemplate() }[move];
    }

    protected partOf(move: ɵMove): string {
        return { up: 'pcMoveUpButton', top: 'pcMoveTopButton', down: 'pcMoveDownButton', bottom: 'pcMoveBottomButton' }[move];
    }

    private isChosen(item: T): boolean {
        return !!this.selection?.some((other) => other === item || equals(other, item, this.dataKey));
    }

    protected move(to: ɵMove): void {
        const isChosen = (item: T) => this.isChosen(item);
        const items = this.items();
        const seen = this.listbox().visibleOptions as T[];
        const order = ɵmoveItems(items, seen, isChosen, to);

        if (order.every((item, at) => item === items[at])) return;
        this.reorder(order, seen.filter(isChosen));
        this.listbox().ɵtell(order.flatMap((item, at) => (isChosen(item) ? [at] : [])));
    }

    protected onDrop({ value, items }: ListboxDropEvent<T>): void {
        this.reorder(value, items);
    }

    private reorder(order: T[], moved: T[]): void {
        this.items.set(order);
        ɵwriteItems(this.value, order);
        this.valueChange.emit([...order]);
        this.onReorder.emit(moved);
    }

    protected onChange({ originalEvent, value }: ListboxChangeEvent): void {
        this.selection = value;
        this.selectionChange.emit(value);
        this.onSelectionChange.emit({ originalEvent, value });
    }

    protected onFilter({ originalEvent }: ListboxFilterEvent): void {
        this.onFilterEvent.emit({ originalEvent, value: this.listbox().visibleOptions });
    }

    /**
     * Shows all the items again.
     * @group Method
     */
    resetFilter(): void {
        this.listbox().resetFilter();
    }

    onDestroy(): void {
        this.stopWatching?.();
    }
}

@NgModule({
    imports: [OrderList, SharedModule],
    exports: [OrderList, SharedModule]
})
export class OrderListModule {}
