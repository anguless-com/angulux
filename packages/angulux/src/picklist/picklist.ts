import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, contentChild, EventEmitter, inject, Input, model, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChildren, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { equals, resolveFieldData, uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button, ButtonProps } from '@anguless/angulux/button';
import { ɵstyleOf, ɵwatchBreakpoints } from '@anguless/angulux/dom';
import { AngleDoubleDownIcon } from '@anguless/angulux/icons/angledoubledown';
import { AngleDoubleLeftIcon } from '@anguless/angulux/icons/angledoubleleft';
import { AngleDoubleRightIcon } from '@anguless/angulux/icons/angledoubleright';
import { AngleDoubleUpIcon } from '@anguless/angulux/icons/angledoubleup';
import { AngleDownIcon } from '@anguless/angulux/icons/angledown';
import { AngleLeftIcon } from '@anguless/angulux/icons/angleleft';
import { AngleRightIcon } from '@anguless/angulux/icons/angleright';
import { AngleUpIcon } from '@anguless/angulux/icons/angleup';
import { Listbox, ɵMove, ɵmoveItems, ɵPHONE, ɵwriteItems } from '@anguless/angulux/listbox';
import type { ListboxChangeEvent, ListboxDoubleClickEvent, ListboxDropEvent, ListboxFilterEvent } from '@anguless/angulux/types/listbox';
import type {
    PickListFilterTemplateContext,
    PickListItemTemplateContext,
    PickListMoveAllToSourceEvent,
    PickListMoveAllToTargetEvent,
    PickListMoveToSourceEvent,
    PickListMoveToTargetEvent,
    PickListPassThrough,
    PickListSourceFilterEvent,
    PickListSourceReorderEvent,
    PickListSourceSelectEvent,
    PickListTargetFilterEvent,
    PickListTargetReorderEvent,
    PickListTargetSelectEvent,
    PickListTransferIconTemplateContext
} from '@anguless/angulux/types/picklist';
import { PickListStyle } from './style/pickliststyle';

type Side = 'source' | 'target';

type Transfer = 'toTarget' | 'allToTarget' | 'toSource' | 'allToSource';

/**
 * PickList moves items between two lists, and puts them in an order: with buttons that move what is chosen, with a
 * double click on an item, and, with `dragdrop`, by dragging. Alt and an arrow key move an item within its list then.
 *
 * On a phone, and with `responsive` on any screen narrower than `breakpoint`, the lists are under one another.
 * @group Components
 */
@Component({
    selector: 'agl-pickList, agl-picklist, agl-pick-list',
    imports: [NgTemplateOutlet, FormsModule, AngleDoubleDownIcon, AngleDoubleLeftIcon, AngleDoubleRightIcon, AngleDoubleUpIcon, AngleDownIcon, AngleLeftIcon, AngleRightIcon, AngleUpIcon, Bind, Button, Listbox],
    template: `
        <ng-template #symbol let-name let-iconClass="class">
            @switch (name) {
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
                @case ('toTarget') {
                    <svg data-p-icon="angle-right" [class]="iconClass" aria-hidden="true" />
                }
                @case ('allToTarget') {
                    <svg data-p-icon="angle-double-right" [class]="iconClass" aria-hidden="true" />
                }
                @case ('toSource') {
                    <svg data-p-icon="angle-left" [class]="iconClass" aria-hidden="true" />
                }
                @case ('allToSource') {
                    <svg data-p-icon="angle-double-left" [class]="iconClass" aria-hidden="true" />
                }
            }
        </ng-template>
        <ng-template #button let-name let-props="props" let-label="label" let-off="off" let-template="template" let-press="press" let-part="part">
            <agl-button [buttonProps]="props" [ariaLabel]="label" [disabled]="off" (onClick)="press($event)" [pt]="ptm(part)" [unstyled]="unstyled()">
                @if (template) {
                    <ng-template #icon><ng-container *ngTemplateOutlet="template; context: { $implicit: stacked() }" /></ng-template>
                } @else if (!props.icon) {
                    <ng-template #icon let-iconClass="class"><ng-container *ngTemplateOutlet="symbol; context: { $implicit: name, class: iconClass }" /></ng-template>
                }
            </agl-button>
        </ng-template>
        <ng-template #controls let-side>
            <div role="group" [attr.aria-label]="labelOf(side)" [attr.aria-labelledby]="labelledBy(side)" [class]="cx(side + 'Controls')" [aglBind]="ptm(side + 'Controls')">
                @for (move of moves; track move) {
                    <ng-container *ngTemplateOutlet="button; context: moveButton(side, move)" />
                }
            </div>
        </ng-template>
        <ng-template #list let-side>
            @let source = side === 'source';
            <div [class]="cx(side + 'ListContainer')" [aglBind]="ptm(side + 'ListContainer')">
                <agl-listbox
                    [id]="id + '_' + side"
                    [multiple]="true"
                    [options]="items[side]()"
                    [ngModel]="chosen[side]()"
                    (onChange)="onChange(side, $event)"
                    [optionLabel]="optionLabel ?? dataKey ?? 'name'"
                    [dataKey]="dataKey"
                    [optionDisabled]="source ? sourceOptionDisabled : targetOptionDisabled"
                    [trackBy]="(source ? sourceTrackBy : targetTrackBy) ?? trackBy"
                    [ariaLabel]="labelOf(side)"
                    [listStyle]="source ? sourceStyle : targetStyle"
                    [striped]="stripedRows"
                    [tabindex]="tabindex"
                    [disabled]="disabled"
                    [metaKeySelection]="metaKeySelection"
                    [scrollHeight]="scrollHeight"
                    [autoOptionFocus]="autoOptionFocus"
                    [filter]="!!filterBy && (source ? showSourceFilter : showTargetFilter)"
                    [filterBy]="filterBy"
                    [filterLocale]="filterLocale"
                    [filterMatchMode]="filterMatchMode"
                    [filterPlaceHolder]="source ? sourceFilterPlaceholder : targetFilterPlaceholder"
                    [ariaFilterLabel]="source ? ariaSourceFilterLabel : ariaTargetFilterLabel"
                    (onFilter)="onFilter(side, $event)"
                    [dragdrop]="dragdrop"
                    [dragSelection]="true"
                    [dropScope]="id"
                    (onDrop)="onDrop(side, $event)"
                    (onDblClick)="onDoubleClick(side, $event)"
                    (onFocus)="onFocus.emit($event)"
                    (onBlur)="onBlur.emit($event)"
                    [pt]="ptm('pcListbox')"
                    [unstyled]="unstyled()"
                >
                    @if (source ? sourceHeaderTemplate() : targetHeaderTemplate(); as template) {
                        <ng-template #header><ng-container *ngTemplateOutlet="template" /></ng-template>
                    } @else if (source ? sourceHeader : targetHeader; as text) {
                        <ng-template #header>{{ text }}</ng-template>
                    }
                    @if (source ? sourceFilterTemplate() : targetFilterTemplate(); as template) {
                        <ng-template #filter let-options="options"><ng-container *ngTemplateOutlet="template; context: { options }" /></ng-template>
                    }
                    @if (source ? sourceFilterIconTemplate() : targetFilterIconTemplate(); as template) {
                        <ng-template #filtericon><ng-container *ngTemplateOutlet="template" /></ng-template>
                    }
                    @if (itemTemplate(); as template) {
                        <ng-template #item let-item let-index="index" let-selected="selected" let-disabled="disabled">
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: item, index, selected, disabled }" />
                        </ng-template>
                    }
                    @if (source ? emptyMessageSourceTemplate() : emptyMessageTargetTemplate(); as template) {
                        <ng-template #empty><ng-container *ngTemplateOutlet="template" /></ng-template>
                    }
                    @if (source ? emptyFilterMessageSourceTemplate() : emptyFilterMessageTargetTemplate(); as template) {
                        <ng-template #emptyfilter><ng-container *ngTemplateOutlet="template" /></ng-template>
                    }
                </agl-listbox>
            </div>
        </ng-template>
        @if (showSourceControls) {
            <ng-container *ngTemplateOutlet="controls; context: { $implicit: 'source' }" />
        }
        <ng-container *ngTemplateOutlet="list; context: { $implicit: 'source' }" />
        <div [class]="cx('transferControls')" [aglBind]="ptm('transferControls')">
            @for (transfer of transfers; track transfer) {
                <ng-container *ngTemplateOutlet="button; context: transferButton(transfer)" />
            }
        </div>
        <ng-container *ngTemplateOutlet="list; context: { $implicit: 'target' }" />
        @if (showTargetControls) {
            <ng-container *ngTemplateOutlet="controls; context: { $implicit: 'target' }" />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [PickListStyle, { provide: PARENT_INSTANCE, useExisting: PickList }],
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class PickList<T = unknown> extends BaseComponent<PickListPassThrough> {
    componentName = 'PickList';

    _componentStyle = inject(PickListStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Items of the first list. A move changes this array, and `sourceChange` gives a new one.
     * @group Props
     */
    source = model<T[]>([]);
    /**
     * Items of the second list. A move changes this array, and `targetChange` gives a new one.
     * @group Props
     */
    target = model<T[]>([]);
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
     * Text over the first list.
     * @group Props
     */
    @Input() sourceHeader: string | undefined;
    /**
     * Place of the lists in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined = 0;
    /**
     * What the button that moves what is chosen to the second list is called for a screen reader.
     * @group Props
     */
    @Input() rightButtonAriaLabel: string | undefined;
    /**
     * What the button that moves what is chosen to the first list is called for a screen reader.
     * @group Props
     */
    @Input() leftButtonAriaLabel: string | undefined;
    /**
     * What the button that moves all to the second list is called for a screen reader.
     * @group Props
     */
    @Input() allRightButtonAriaLabel: string | undefined;
    /**
     * What the button that moves all to the first list is called for a screen reader.
     * @group Props
     */
    @Input() allLeftButtonAriaLabel: string | undefined;
    /**
     * What the button that moves one place up is called for a screen reader.
     * @group Props
     */
    @Input() upButtonAriaLabel: string | undefined;
    /**
     * What the button that moves one place down is called for a screen reader.
     * @group Props
     */
    @Input() downButtonAriaLabel: string | undefined;
    /**
     * What the button that moves to the top is called for a screen reader.
     * @group Props
     */
    @Input() topButtonAriaLabel: string | undefined;
    /**
     * What the button that moves to the bottom is called for a screen reader.
     * @group Props
     */
    @Input() bottomButtonAriaLabel: string | undefined;
    /**
     * What the first list is called for a screen reader. Without it that is what is over it.
     * @group Props
     */
    @Input() sourceAriaLabel: string | undefined;
    /**
     * What the second list is called for a screen reader. Without it that is what is over it.
     * @group Props
     */
    @Input() targetAriaLabel: string | undefined;
    /**
     * Text over the second list.
     * @group Props
     */
    @Input() targetHeader: string | undefined;
    /**
     * Whether the lists are under one another on a screen that is narrower than `breakpoint`. On a phone they always are.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) responsive: boolean | undefined;
    /**
     * Fields of an item that are searched, with commas between them. With it there are fields that narrow the lists down.
     * @group Props
     */
    @Input() filterBy: string | undefined;
    /**
     * Language of the items, for finding a text in them.
     * @group Props
     */
    @Input() filterLocale: string | undefined;
    /**
     * What tells items apart from one time to the next, so that those that stay are not drawn again.
     * @group Props
     */
    @Input() trackBy: Function | undefined;
    /**
     * The same, for the first list.
     * @group Props
     */
    @Input() sourceTrackBy: Function | undefined;
    /**
     * The same, for the second list.
     * @group Props
     */
    @Input() targetTrackBy: Function | undefined;
    /**
     * Whether the first list has a field that narrows it down, with `filterBy`.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showSourceFilter: boolean = true;
    /**
     * Whether the second list has one.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showTargetFilter: boolean = true;
    /**
     * Whether a click takes the place of what was chosen, unless the Command or the Control key is held. On a touch screen it never does.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) metaKeySelection: boolean = false;
    /**
     * Whether items can be dragged, in a list and to the other one. What is chosen goes along with an item that is chosen.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dragdrop: boolean = false;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Inline style of the element that scrolls the items of the first list.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) sourceStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Inline style of the element that scrolls the items of the second list.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) targetStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Whether there are buttons for the order of the first list.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showSourceControls: boolean = true;
    /**
     * Whether there are buttons for the order of the second list.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showTargetControls: boolean = true;
    /**
     * Text in the field of the first list while it is empty.
     * @group Props
     */
    @Input() sourceFilterPlaceholder: string | undefined;
    /**
     * Text in the field of the second list while it is empty.
     * @group Props
     */
    @Input() targetFilterPlaceholder: string | undefined;
    /**
     * Whether it is out of use.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean = false;
    /**
     * Field of an item in the first list that says whether it is out of use, or a function that does.
     * @group Props
     */
    @Input() sourceOptionDisabled: string | ((item: T) => boolean) | undefined;
    /**
     * Field of an item in the second list that says whether it is out of use, or a function that does.
     * @group Props
     */
    @Input() targetOptionDisabled: string | ((item: T) => boolean) | undefined;
    /**
     * What the field that narrows the first list down is called for a screen reader.
     * @group Props
     */
    @Input() ariaSourceFilterLabel: string | undefined;
    /**
     * What the field that narrows the second list down is called for a screen reader.
     * @group Props
     */
    @Input() ariaTargetFilterLabel: string | undefined;
    /**
     * How the text of those fields is looked for: a name of a rule of `FilterService`.
     * @defaultValue contains
     * @group Props
     */
    @Input() filterMatchMode: string = 'contains';
    /**
     * Whether every other item has another background.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) stripedRows: boolean | undefined;
    /**
     * Whether items are still chosen after they were moved to the other list.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) keepSelection: boolean = false;
    /**
     * Height past which the items scroll.
     * @defaultValue 14rem
     * @group Props
     */
    @Input() scrollHeight: string = '14rem';
    /**
     * Whether an item is marked as soon as a list gets the focus, though none is chosen.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoOptionFocus: boolean = true;
    /**
     * Properties of all buttons.
     * @group Props
     */
    @Input() buttonProps: ButtonProps | undefined = { severity: 'secondary' };
    /**
     * Properties of the buttons that move one place up.
     * @group Props
     */
    @Input() moveUpButtonProps: ButtonProps | undefined;
    /**
     * Properties of the buttons that move to the top.
     * @group Props
     */
    @Input() moveTopButtonProps: ButtonProps | undefined;
    /**
     * Properties of the buttons that move one place down.
     * @group Props
     */
    @Input() moveDownButtonProps: ButtonProps | undefined;
    /**
     * Properties of the buttons that move to the bottom.
     * @group Props
     */
    @Input() moveBottomButtonProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves what is chosen to the second list.
     * @group Props
     */
    @Input() moveToTargetProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves all to the second list.
     * @group Props
     */
    @Input() moveAllToTargetProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves what is chosen to the first list.
     * @group Props
     */
    @Input() moveToSourceProps: ButtonProps | undefined;
    /**
     * Properties of the button that moves all to the first list.
     * @group Props
     */
    @Input() moveAllToSourceProps: ButtonProps | undefined;
    /**
     * Width of the screen under which the lists are under one another, with `responsive`.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
    /**
     * Emits when items are moved to the first list.
     * @param {PickListMoveToSourceEvent} event - The items.
     * @group Emits
     */
    @Output() onMoveToSource: EventEmitter<PickListMoveToSourceEvent> = new EventEmitter<PickListMoveToSourceEvent>();
    /**
     * Emits when all items are moved to the first list.
     * @param {PickListMoveAllToSourceEvent} event - The items.
     * @group Emits
     */
    @Output() onMoveAllToSource: EventEmitter<PickListMoveAllToSourceEvent> = new EventEmitter<PickListMoveAllToSourceEvent>();
    /**
     * Emits when all items are moved to the second list.
     * @param {PickListMoveAllToTargetEvent} event - The items.
     * @group Emits
     */
    @Output() onMoveAllToTarget: EventEmitter<PickListMoveAllToTargetEvent> = new EventEmitter<PickListMoveAllToTargetEvent>();
    /**
     * Emits when items are moved to the second list.
     * @param {PickListMoveToTargetEvent} event - The items.
     * @group Emits
     */
    @Output() onMoveToTarget: EventEmitter<PickListMoveToTargetEvent> = new EventEmitter<PickListMoveToTargetEvent>();
    /**
     * Emits when items get another place in the first list.
     * @param {PickListSourceReorderEvent} event - The items.
     * @group Emits
     */
    @Output() onSourceReorder: EventEmitter<PickListSourceReorderEvent> = new EventEmitter<PickListSourceReorderEvent>();
    /**
     * Emits when items get another place in the second list.
     * @param {PickListTargetReorderEvent} event - The items.
     * @group Emits
     */
    @Output() onTargetReorder: EventEmitter<PickListTargetReorderEvent> = new EventEmitter<PickListTargetReorderEvent>();
    /**
     * Emits when what is chosen in the first list changes.
     * @param {PickListSourceSelectEvent} event - What is chosen.
     * @group Emits
     */
    @Output() onSourceSelect: EventEmitter<PickListSourceSelectEvent> = new EventEmitter<PickListSourceSelectEvent>();
    /**
     * Emits when what is chosen in the second list changes.
     * @param {PickListTargetSelectEvent} event - What is chosen.
     * @group Emits
     */
    @Output() onTargetSelect: EventEmitter<PickListTargetSelectEvent> = new EventEmitter<PickListTargetSelectEvent>();
    /**
     * Emits when the first list is narrowed down.
     * @param {PickListSourceFilterEvent} event - The text, and the items that are left.
     * @group Emits
     */
    @Output() onSourceFilter: EventEmitter<PickListSourceFilterEvent> = new EventEmitter<PickListSourceFilterEvent>();
    /**
     * Emits when the second list is narrowed down.
     * @param {PickListTargetFilterEvent} event - The text, and the items that are left.
     * @group Emits
     */
    @Output() onTargetFilter: EventEmitter<PickListTargetFilterEvent> = new EventEmitter<PickListTargetFilterEvent>();
    /**
     * Emits when a list gets the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when a list loses the focus.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<PickListItemTemplateContext>>('item', { descendants: false });
    /**
     * Content over the first list.
     * @group Templates
     */
    sourceHeaderTemplate = contentChild<TemplateRef<void>>('sourceHeader', { descendants: false });
    /**
     * Content over the second list.
     * @group Templates
     */
    targetHeaderTemplate = contentChild<TemplateRef<void>>('targetHeader', { descendants: false });
    /**
     * The field that narrows the first list down.
     * @group Templates
     */
    sourceFilterTemplate = contentChild<TemplateRef<PickListFilterTemplateContext>>('sourceFilter', { descendants: false });
    /**
     * The field that narrows the second list down.
     * @group Templates
     */
    targetFilterTemplate = contentChild<TemplateRef<PickListFilterTemplateContext>>('targetFilter', { descendants: false });
    /**
     * Content in place of the items of the first list when there are none.
     * @group Templates
     */
    emptyMessageSourceTemplate = contentChild<TemplateRef<void>>('emptymessagesource', { descendants: false });
    /**
     * Content in place of the items of the first list when what was typed is in none of them.
     * @group Templates
     */
    emptyFilterMessageSourceTemplate = contentChild<TemplateRef<void>>('emptyfiltermessagesource', { descendants: false });
    /**
     * Content in place of the items of the second list when there are none.
     * @group Templates
     */
    emptyMessageTargetTemplate = contentChild<TemplateRef<void>>('emptymessagetarget', { descendants: false });
    /**
     * Content in place of the items of the second list when what was typed is in none of them.
     * @group Templates
     */
    emptyFilterMessageTargetTemplate = contentChild<TemplateRef<void>>('emptyfiltermessagetarget', { descendants: false });
    /**
     * Icon of the buttons that move one place up.
     * @group Templates
     */
    moveUpIconTemplate = contentChild<TemplateRef<void>>('moveupicon', { descendants: false });
    /**
     * Icon of the buttons that move to the top.
     * @group Templates
     */
    moveTopIconTemplate = contentChild<TemplateRef<void>>('movetopicon', { descendants: false });
    /**
     * Icon of the buttons that move one place down.
     * @group Templates
     */
    moveDownIconTemplate = contentChild<TemplateRef<void>>('movedownicon', { descendants: false });
    /**
     * Icon of the buttons that move to the bottom.
     * @group Templates
     */
    moveBottomIconTemplate = contentChild<TemplateRef<void>>('movebottomicon', { descendants: false });
    /**
     * Icon of the button that moves what is chosen to the second list.
     * @group Templates
     */
    moveToTargetIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movetotargeticon', { descendants: false });
    /**
     * Icon of the button that moves all to the second list.
     * @group Templates
     */
    moveAllToTargetIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movealltotargeticon', { descendants: false });
    /**
     * Icon of the button that moves what is chosen to the first list.
     * @group Templates
     */
    moveToSourceIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movetosourceicon', { descendants: false });
    /**
     * Icon of the button that moves all to the first list.
     * @group Templates
     */
    moveAllToSourceIconTemplate = contentChild<TemplateRef<PickListTransferIconTemplateContext>>('movealltosourceicon', { descendants: false });
    /**
     * Icon in the field of the second list.
     * @group Templates
     */
    targetFilterIconTemplate = contentChild<TemplateRef<void>>('targetfiltericon', { descendants: false });
    /**
     * Icon in the field of the first list.
     * @group Templates
     */
    sourceFilterIconTemplate = contentChild<TemplateRef<void>>('sourcefiltericon', { descendants: false });

    protected readonly moves: readonly ɵMove[] = ['up', 'top', 'down', 'bottom'];

    protected readonly transfers: readonly Transfer[] = ['toTarget', 'allToTarget', 'toSource', 'allToSource'];

    readonly id = uuid('pn_id_');

    /** The items in the order in which they are shown. */
    protected readonly items = { source: signal<T[]>([]), target: signal<T[]>([]) };

    /** The items that are chosen. */
    protected readonly chosen = { source: signal<T[]>([]), target: signal<T[]>([]) };

    /** Whether the lists are under one another. */
    protected readonly stacked = signal(false);

    private readonly listboxes = viewChildren<Listbox<T>>(Listbox);

    /** The arrays of the application. */
    private readonly given: { source?: T[]; target?: T[] } = {};

    private stopWatching: (() => void) | undefined;

    onInit(): void {
        this.watch();
    }

    onChanges({ source, target, responsive, breakpoint }: SimpleChanges): void {
        if (source) this.items.source.set([...((this.given.source = this.source()) ?? [])]);
        if (target) this.items.target.set([...((this.given.target = this.target()) ?? [])]);
        if (this.stopWatching && (responsive || breakpoint)) this.watch();
    }

    /** Follows the width of the screen. */
    private watch(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopWatching?.();
        this.stopWatching = ɵwatchBreakpoints(this.document.defaultView!, [{ breakpoint: this.responsive ? this.breakpoint : ɵPHONE }], (option) => this.stacked.set(!!option));
    }

    private listbox(side: Side): Listbox<T> | undefined {
        return this.listboxes().find(({ id }) => id === `${this.id}_${side}`);
    }

    /** The items of a list that a filter leaves, and that are in use. */
    private usable(side: Side): T[] {
        return ((this.listbox(side)?.visibleOptions ?? []) as T[]).filter((item) => !this.isDisabled(side, item));
    }

    protected labelOf(side: Side): string | undefined {
        return side === 'source' ? this.sourceAriaLabel : this.targetAriaLabel;
    }

    /** Id of what names a list. */
    protected labelledBy(side: Side): string | null {
        const header = side === 'source' ? this.sourceHeader || this.sourceHeaderTemplate() : this.targetHeader || this.targetHeaderTemplate();

        return !this.labelOf(side) && header ? `${this.id}_${side}_header` : null;
    }

    private isDisabled(side: Side, item: T): boolean {
        const off = side === 'source' ? this.sourceOptionDisabled : this.targetOptionDisabled;

        return !!(typeof off === 'function' ? off(item) : off && resolveFieldData(item, off));
    }

    private isChosen(side: Side, item: T): boolean {
        return this.chosen[side]().some((other) => other === item || equals(other, item, this.dataKey));
    }

    /** What the template of a button is given. */
    protected moveButton(side: Side, move: ɵMove) {
        const { aria } = this.config.translation;
        const [props, label, template, ofSource, ofTarget] = {
            up: [this.moveUpButtonProps, this.upButtonAriaLabel || aria?.moveUp, this.moveUpIconTemplate(), 'pcSourceMoveUpButton', 'pcTargetMoveUpButton'] as const,
            top: [this.moveTopButtonProps, this.topButtonAriaLabel || aria?.moveTop, this.moveTopIconTemplate(), 'pcSourceMoveTopButton', 'pcTargetMoveTopButton'] as const,
            down: [this.moveDownButtonProps, this.downButtonAriaLabel || aria?.moveDown, this.moveDownIconTemplate(), 'pcSourceMoveDownButton', 'pcTargetMoveDownButton'] as const,
            bottom: [this.moveBottomButtonProps, this.bottomButtonAriaLabel || aria?.moveBottom, this.moveBottomIconTemplate(), 'pcSourceMoveBottomButton', 'pcTargetMoveBottomButton'] as const
        }[move];

        return {
            $implicit: move,
            props: { ...this.buttonProps, ...props },
            label,
            template,
            part: side === 'source' ? ofSource : ofTarget,
            off: this.disabled || !this.usable(side).some((item) => this.isChosen(side, item)),
            press: () => this.move(side, move)
        };
    }

    protected transferButton(transfer: Transfer) {
        const { aria } = this.config.translation;
        const [props, label, template, part, side, all] = {
            toTarget: [this.moveToTargetProps, this.rightButtonAriaLabel || aria?.moveToTarget, this.moveToTargetIconTemplate(), 'pcMoveToTargetButton', 'source', false] as const,
            allToTarget: [this.moveAllToTargetProps, this.allRightButtonAriaLabel || aria?.moveAllToTarget, this.moveAllToTargetIconTemplate(), 'pcMoveAllToTargetButton', 'source', true] as const,
            toSource: [this.moveToSourceProps, this.leftButtonAriaLabel || aria?.moveToSource, this.moveToSourceIconTemplate(), 'pcMoveToSourceButton', 'target', false] as const,
            allToSource: [this.moveAllToSourceProps, this.allLeftButtonAriaLabel || aria?.moveAllToSource, this.moveAllToSourceIconTemplate(), 'pcMoveAllToSourceButton', 'target', true] as const
        }[transfer];
        // All that are seen, or all that are chosen, seen or not.
        const items = () => (all ? this.usable(side) : this.items[side]().filter((item) => this.isChosen(side, item) && !this.isDisabled(side, item)));

        return {
            $implicit: transfer,
            props: { ...this.buttonProps, ...props },
            label,
            template,
            part,
            off: this.disabled || !items().length,
            press: (event: MouseEvent) => {
                this.stay(event, side);
                this.transfer(side, items(), all);
            }
        };
    }

    /** Takes the focus to the list when the button that was pressed has nothing more to do. */
    private stay(event: MouseEvent, side: Side): void {
        const button = (event.target as Element).closest('button');

        if (this.document.activeElement !== button) return;
        afterNextRender(() => button?.disabled && this.listbox(side)?.focus(), { injector: this.injector });
    }

    protected move(side: Side, to: ɵMove): void {
        const isChosen = (item: T) => this.isChosen(side, item);
        const items = this.items[side]();
        const seen = (this.listbox(side)?.visibleOptions ?? []) as T[];
        const order = ɵmoveItems(items, seen, isChosen, to);

        if (order.every((item, at) => item === items[at])) return;
        this.write(side, order);
        this.reordered(side, seen.filter(isChosen));
        this.listbox(side)?.ɵtell(order.flatMap((item, at) => (isChosen(item) ? [at] : [])));
    }

    private reordered(side: Side, items: T[]): void {
        (side === 'source' ? this.onSourceReorder : this.onTargetReorder).emit({ items });
    }

    /** Takes items out of a list and puts them at the end of the other one. */
    private transfer(from: Side, moved: readonly T[], all = false): void {
        if (!moved.length) return;

        const to = from === 'source' ? 'target' : 'source';
        const left = [...moved];
        const rest = this.items[from]().filter((item) => {
            const at = left.indexOf(item);

            if (at >= 0) left.splice(at, 1);

            return at < 0;
        });
        const place = this.items[to]().length;

        this.moved(from, moved, rest, [...this.items[to](), ...moved], all);
        this.listbox(to)?.ɵtell(moved.map((_, at) => place + at));
    }

    private moved(from: Side, moved: readonly T[], rest: T[], all: T[], whole = false): void {
        const to = from === 'source' ? 'target' : 'source';
        const kept = moved.filter((item) => this.isChosen(from, item));
        const items = [...moved];

        this.write(from, rest);
        this.write(to, all);
        this.chosen[from].update((chosen) => chosen.filter((item) => !kept.some((other) => other === item || equals(other, item, this.dataKey))));
        if (this.keepSelection) this.chosen[to].update((chosen) => [...chosen, ...kept]);
        if (to === 'target') (whole ? this.onMoveAllToTarget : this.onMoveToTarget).emit({ items });
        else (whole ? this.onMoveAllToSource : this.onMoveToSource).emit({ items });
    }

    private write(side: Side, items: T[]): void {
        this.items[side].set(items);
        ɵwriteItems(this.given[side], items);
        this[side].set([...items]);
    }

    protected onDrop(side: Side, { value, previousValue, items, container, previousContainer }: ListboxDropEvent<T>): void {
        if (container === previousContainer) {
            this.write(side, value);
            this.reordered(side, items);
        } else {
            this.moved(side === 'source' ? 'target' : 'source', items, previousValue, value);
        }
    }

    protected onDoubleClick(side: Side, { option }: ListboxDoubleClickEvent): void {
        this.transfer(side, [option]);
    }

    protected onChange(side: Side, { originalEvent, value }: ListboxChangeEvent): void {
        this.chosen[side].set(value);
        (side === 'source' ? this.onSourceSelect : this.onTargetSelect).emit({ originalEvent, items: value });
    }

    protected onFilter(side: Side, { filter }: ListboxFilterEvent): void {
        (side === 'source' ? this.onSourceFilter : this.onTargetFilter).emit({ query: filter, value: this.listbox(side)?.visibleOptions });
    }

    /**
     * Shows all the items of both lists again.
     * @group Method
     */
    resetFilter(): void {
        this.listboxes().forEach((listbox) => listbox.resetFilter());
    }

    onDestroy(): void {
        this.stopWatching?.();
    }
}

@NgModule({
    imports: [PickList, SharedModule],
    exports: [PickList, SharedModule]
})
export class PickListModule {}
