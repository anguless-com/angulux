import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, forwardRef, inject, Input, input, NgModule, numberAttribute, Output, Provider, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { equals, isPrintableCharacter, resolveFieldData, uuid } from '@anguless/angulux-utils';
import { FilterService, ScrollerOptions, SharedModule, ɵTypeahead } from '@anguless/angulux/api';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { Checkbox } from '@anguless/angulux/checkbox';
import { ɵstyleOf, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { IconField } from '@anguless/angulux/iconfield';
import { BlankIcon } from '@anguless/angulux/icons/blank';
import { CheckIcon } from '@anguless/angulux/icons/check';
import { SearchIcon } from '@anguless/angulux/icons/search';
import { InputIcon } from '@anguless/angulux/inputicon';
import { InputText } from '@anguless/angulux/inputtext';
import { Ripple } from '@anguless/angulux/ripple';
import { Scroller } from '@anguless/angulux/scroller';
import type {
    ListboxChangeEvent,
    ListboxCheckIconTemplateContext,
    ListboxCheckmarkTemplateContext,
    ListboxClickEvent,
    ListboxDoubleClickEvent,
    ListboxDropEvent,
    ListboxFilterEvent,
    ListboxFilterOptions,
    ListboxFilterTemplateContext,
    ListboxFooterTemplateContext,
    ListboxGroupTemplateContext,
    ListboxHeaderTemplateContext,
    ListboxItemTemplateContext,
    ListboxLoaderTemplateContext,
    ListBoxPassThrough,
    ListboxSelectAllChangeEvent
} from '@anguless/angulux/types/listbox';
import type { ScrollerLazyLoadEvent } from '@anguless/angulux/types/scroller';
import { OptionDrag, OptionDragList, optionDragLists } from './optiondrag';
import { ListBoxStyle } from './style/listboxstyle';

export const LISTBOX_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Listbox),
    multi: true
};

interface ListboxRow {
    option: unknown;
    /** Whether it is the name of a group. */
    group: boolean;
    at: number;
    /** Its place among the options that are seen, without the groups, from 1. */
    place: number;
    /** Its place among all of `options`, from 0. */
    index: number;
}

/**
 * Listbox shows a list of options in the page, to choose one of them or several.
 *
 * It is one stop for Tab. The arrow keys go from option to option, Space and Enter choose, Shift
 * with them chooses all on the way, and a letter goes to the next option that begins with it. With
 * `dragdrop`, Alt and an arrow key move the option, for those who do not drag.
 * @group Components
 */
@Component({
    selector: 'agl-listbox, agl-listBox, agl-list-box',
    imports: [NgTemplateOutlet, FormsModule, Bind, BlankIcon, Checkbox, CheckIcon, IconField, InputIcon, InputText, Ripple, Scroller, SearchIcon],
    template: `
        <ng-template #list let-rows let-options="options">
            <ul
                #listElement
                role="listbox"
                [attr.id]="id + '_list'"
                [attr.tabindex]="$disabled() ? null : (tabindex || 0)"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="ariaLabelledBy || (!ariaLabel && headerTemplate() ? id + '_header' : null)"
                [attr.aria-multiselectable]="multiple || null"
                [attr.aria-disabled]="$disabled() || null"
                [attr.aria-readonly]="readonly || null"
                [attr.aria-required]="$required() || null"
                [attr.aria-invalid]="$invalid() || null"
                [attr.aria-activedescendant]="focused() ? markedId : null"
                [attr.aria-keyshortcuts]="drags ? 'Alt+ArrowUp Alt+ArrowDown' : null"
                [class]="cn(cx('list'), options?.contentStyleClass)"
                [style]="options?.contentStyle"
                (focus)="onListFocus($event)"
                (blur)="onListBlur($event)"
                (pointerdown)="onPointerDown($event)"
                (mousedown)="onMouseDown($event)"
                (pointerover)="onPointerOver($event)"
                (click)="onListClick($event)"
                (dblclick)="onDoubleClick($event)"
                (keydown)="onListKeyDown($event)"
                [aglBind]="ptm('list')"
            >
                @for (row of rows; track trackOf(row)) {
                    @if (row.group) {
                        <li role="presentation" [class]="cx('optionGroup')" [style.height.px]="options?.itemSize" [aglBind]="getPTOptions(row, false, 'optionGroup')">
                            @if (groupTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: row.option }" />
                            } @else {
                                {{ groupLabelOf(row.option) }}
                            }
                        </li>
                    } @else {
                        @let selected = isSelected(row.option);
                        <li
                            aglRipple
                            role="option"
                            [attr.id]="id + '_' + row.at"
                            [attr.data-row]="row.at"
                            [attr.aria-selected]="selected"
                            [attr.aria-disabled]="isDisabled(row.option) || null"
                            [attr.aria-setsize]="count()"
                            [attr.aria-posinset]="row.place"
                            [class]="cx('option', { row, selected })"
                            [style.height.px]="options?.itemSize"
                            [aglBind]="getPTOptions(row, selected, 'option')"
                        >
                            @if (checkbox && multiple) {
                                <!-- It shows the state of the option, which is what is chosen. A click goes through it to the option. -->
                                <agl-checkbox
                                    inert
                                    aria-hidden="true"
                                    [class]="cx('optionCheckIcon')"
                                    [ngModel]="selected"
                                    [ngModelOptions]="{ standalone: true }"
                                    [binary]="true"
                                    [disabled]="$disabled() || isDisabled(row.option)"
                                    [variant]="variant"
                                    [tabindex]="-1"
                                    [pt]="ptm('pcCheckbox')"
                                    [unstyled]="unstyled()"
                                >
                                    @if (checkIconTemplate(); as template) {
                                        <ng-template #icon><ng-container *ngTemplateOutlet="template; context: { $implicit: selected }" /></ng-template>
                                    }
                                </agl-checkbox>
                            }
                            @if (checkmark) {
                                @if (checkmarkTemplate(); as template) {
                                    <ng-container *ngTemplateOutlet="template; context: { $implicit: selected, implicit: selected }" />
                                } @else if (selected) {
                                    <svg data-p-icon="check" [class]="cx('optionCheckIcon')" [aglBind]="ptm('optionCheckIcon')" />
                                } @else {
                                    <svg data-p-icon="blank" [class]="cx('optionBlankIcon')" [aglBind]="ptm('optionBlankIcon')" />
                                }
                            }
                            @if (itemTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: row.option, index: row.at, selected, disabled: isDisabled(row.option) }" />
                            } @else {
                                <span>{{ labelOf(row.option) }}</span>
                            }
                        </li>
                    }
                } @empty {
                    <!-- An option that cannot be chosen: a list has nothing else in it, and stays where the focus is. -->
                    <li role="option" aria-selected="false" aria-disabled="true" [class]="cx('emptyMessage')" [aglBind]="ptm('emptyMessage')">
                        @if ((filterText() && emptyFilterTemplate()) || emptyTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            {{ emptyText }}
                        }
                    </li>
                }
            </ul>
        </ng-template>
        @if (headerTemplate(); as template) {
            <div [attr.id]="id + '_header'" [class]="cx('header')" [aglBind]="ptm('header')">
                <ng-container *ngTemplateOutlet="template; context: { $implicit: modelValue(), options: visibleOptions }" />
            </div>
        }
        @if (checksAll || filter || filterTemplate()) {
            <div [class]="cx('header')" [aglBind]="ptm('header')">
                @if (checksAll) {
                    <agl-checkbox
                        [class]="cx('optionCheckIcon')"
                        [ngModel]="allSelected()"
                        [ngModelOptions]="{ standalone: true }"
                        [binary]="true"
                        [disabled]="$disabled()"
                        [readonly]="!!readonly"
                        [variant]="variant"
                        [ariaLabel]="config.translation.aria?.[allSelected() ? 'selectAll' : 'unselectAll']"
                        (onChange)="toggleAll($event.originalEvent!)"
                        [pt]="ptm('pcCheckbox')"
                        [unstyled]="unstyled()"
                    >
                        @if (checkIconTemplate(); as template) {
                            <ng-template #icon><ng-container *ngTemplateOutlet="template; context: { $implicit: allSelected() }" /></ng-template>
                        }
                    </agl-checkbox>
                }
                @if (filterTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: { options: filterOptions }" />
                } @else if (filter) {
                    <agl-iconfield [pt]="ptm('pcFilterContainer')" [unstyled]="unstyled()">
                        <input
                            aglInputText
                            type="search"
                            autocomplete="off"
                            [class]="cx('pcFilter')"
                            [value]="filterText()"
                            [attr.disabled]="$disabled() ? '' : null"
                            [attr.placeholder]="filterPlaceHolder"
                            [attr.aria-label]="ariaFilterLabel || filterPlaceHolder || ariaLabel"
                            [attr.aria-labelledby]="ariaFilterLabel || filterPlaceHolder ? null : ariaLabelledBy"
                            [attr.aria-controls]="id + '_list'"
                            [attr.aria-activedescendant]="markedId"
                            (input)="onFilterInput($event)"
                            (keydown)="onFilterKeyDown($event)"
                            (blur)="marked.set(-1)"
                            [pt]="ptm('pcFilter')"
                            [unstyled]="unstyled()"
                        />
                        <agl-inputicon [pt]="ptm('pcFilterIconContainer')" [unstyled]="unstyled()">
                            @if (filterIconTemplate(); as template) {
                                <span aria-hidden="true" [aglBind]="ptm('filterIcon')"><ng-container *ngTemplateOutlet="template" /></span>
                            } @else {
                                <svg data-p-icon="search" [aglBind]="ptm('filterIcon')" />
                            }
                        </agl-inputicon>
                    </agl-iconfield>
                }
            </div>
        }
        @if (virtualScroll && rows().length) {
            <agl-scroller
                #scroller
                hostName="listbox"
                [items]="$any(rows())"
                [tabindex]="-1"
                [styleClass]="cn(cx('listContainer'), listStyleClass)"
                [style]="{ height: scrollHeight, ...listStyle }"
                [itemSize]="virtualScrollItemSize!"
                [autoSize]="true"
                [lazy]="lazy"
                (onLazyLoad)="onLazyLoad.emit($event)"
                [options]="virtualScrollOptions"
                [pt]="ptm('virtualScroller')"
            >
                <ng-template #content let-rows let-options="options"><ng-container *ngTemplateOutlet="list; context: { $implicit: rows, options }" /></ng-template>
                @if (loaderTemplate(); as template) {
                    <ng-template #loader let-options="options"><ng-container *ngTemplateOutlet="template; context: { options }" /></ng-template>
                }
            </agl-scroller>
        } @else {
            <div [class]="cn(cx('listContainer'), listStyleClass)" [style]="listStyle" [style.max-height]="scrollHeight || null" [aglBind]="ptm('listContainer')">
                <ng-container *ngTemplateOutlet="list; context: { $implicit: rows() }" />
            </div>
        }
        @if (footerTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: { $implicit: modelValue(), options: visibleOptions }" />
        }
        <span role="status" aria-live="polite" class="p-hidden-accessible" [aglBind]="ptm('hiddenSelectedMessage')">{{ status }}</span>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [LISTBOX_VALUE_ACCESSOR, ListBoxStyle, { provide: PARENT_INSTANCE, useExisting: Listbox }],
    host: {
        '[attr.id]': 'id',
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class Listbox<T = unknown> extends BaseEditableHolder<ListBoxPassThrough> {
    componentName = 'Listbox';

    _componentStyle = inject(ListBoxStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Id of the component. Those of the options start with it.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * What a screen reader is told of the options that a text is found in; `{0}` is how many there are. `filterMessage` is the same.
     * @group Props
     */
    @Input() searchMessage: string | undefined;
    /**
     * What a screen reader is told when nothing is chosen.
     * @group Props
     */
    @Input() emptySelectionMessage: string | undefined;
    /**
     * What a screen reader is told of what is chosen, with `multiple`; `{0}` is how many there are.
     * @group Props
     */
    @Input() selectionMessage: string | undefined;
    /**
     * Whether an option is marked as soon as the list gets the focus, though none is chosen.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoOptionFocus: boolean | undefined = true;
    /**
     * What the list is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the list for a screen reader. Without it, or `ariaLabel`, that is the `header` template.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Whether an option is chosen as soon as the arrow keys come to it. Not with `multiple`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) selectOnFocus: boolean | undefined;
    /**
     * Language of the options, for finding one by its first letters. Without it that is `filterLocale`.
     * @group Props
     */
    @Input() searchLocale: string | undefined;
    /**
     * Whether an option is marked as the pointer goes over it, while the list has the focus.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusOnHover: boolean | undefined = true;
    /**
     * What a screen reader is told of the options that a text is found in; `{0}` is how many there are.
     * @group Props
     */
    @Input() filterMessage: string | undefined;
    /**
     * Fields of an option that are searched. `filterBy` comes before it.
     * @group Props
     */
    @Input() filterFields: string[] | undefined;
    /**
     * Whether options are loaded as they are scrolled to, with `virtualScroll`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) lazy: boolean = false;
    /**
     * Whether only the options that are seen are in the page.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) virtualScroll: boolean | undefined;
    /**
     * Height of an option, in pixels, with `virtualScroll`.
     * @group Props
     */
    @Input({ transform: numberAttribute }) virtualScrollItemSize: number | undefined;
    /**
     * Options of the scroller, with `virtualScroll`.
     * @group Props
     */
    @Input() virtualScrollOptions: ScrollerOptions | undefined;
    /**
     * Height past which the options scroll.
     * @defaultValue 14rem
     * @group Props
     */
    @Input() scrollHeight: string = '14rem';
    /**
     * Place of the list in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined = 0;
    /**
     * Whether several options can be chosen.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) multiple: boolean | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Inline style of the element that scrolls the options.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) listStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the element that scrolls the options.
     * @group Props
     */
    @Input() listStyleClass: string | undefined;
    /**
     * Whether what is chosen is shown and cannot be changed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Whether each option has a checkbox, with `multiple`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) checkbox: boolean = false;
    /**
     * Whether there is a field that narrows the options down.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) filter: boolean = false;
    /**
     * Fields of an option that are searched, with commas between them. Without it that is its text.
     * @group Props
     */
    @Input() filterBy: string | undefined;
    /**
     * How the text of that field is looked for: a name of a rule of `FilterService`.
     * @defaultValue contains
     * @group Props
     */
    @Input() filterMatchMode: string = 'contains';
    /**
     * Language of the options, for finding a text in them.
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
     * Field that tells options apart, when the values are objects.
     * @group Props
     */
    @Input() dataKey: string | undefined;
    /**
     * Whether a checkbox over the options chooses all of them, with `checkbox` and `multiple`.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showToggleAll: boolean = true;
    /**
     * Field of an option with its text. Without it that is `label` of the option, or the option.
     * @group Props
     */
    @Input() optionLabel: string | undefined;
    /**
     * Field of an option with its value. Without it, and without `optionLabel`, that is `value` of the option, or the option.
     * @group Props
     */
    @Input() optionValue: string | undefined;
    /**
     * Field of a group with its options.
     * @defaultValue items
     * @group Props
     */
    @Input() optionGroupChildren: string | undefined = 'items';
    /**
     * Field of a group with its name.
     * @defaultValue label
     * @group Props
     */
    @Input() optionGroupLabel: string | undefined = 'label';
    /**
     * Field of an option that says whether it is out of use, or a function that does.
     * @group Props
     */
    @Input() optionDisabled: string | ((item: never) => boolean) | undefined;
    /**
     * What the field that narrows the options down is called for a screen reader.
     * @group Props
     */
    @Input() ariaFilterLabel: string | undefined;
    /**
     * Text in that field while it is empty.
     * @group Props
     */
    @Input() filterPlaceHolder: string | undefined;
    /**
     * Text in place of the options when what was typed is in none of them.
     * @group Props
     */
    @Input() emptyFilterMessage: string | undefined;
    /**
     * Text in place of the options when there are none.
     * @group Props
     */
    @Input() emptyMessage: string | undefined;
    /**
     * Whether the options are groups, with options in each.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) group: boolean | undefined;
    /**
     * The options.
     * @group Props
     */
    @Input() options: readonly T[] | null | undefined;
    /**
     * Text that the options are narrowed down by.
     * @group Props
     */
    @Input() filterValue: string | null | undefined;
    /**
     * Whether all options are chosen, when the application answers `onSelectAllChange` itself, as it does with `lazy`.
     * @group Props
     */
    @Input() selectAll: boolean | null | undefined = null;
    /**
     * Whether every other option has another background.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) striped: boolean | undefined = false;
    /**
     * Whether an option that is chosen has another background.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) highlightOnSelect: boolean = true;
    /**
     * Whether an option that is chosen has a tick.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) checkmark: boolean = false;
    /**
     * Whether options can be dragged to another place in the list. Not with `group`.
     *
     * The list shows the new order, and `onDrop` tells the application, which keeps it.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dragdrop: boolean = false;
    /**
     * Lists with the same one take options of one another, with `dragdrop`. `onDrop` of the list they are dropped on tells
     * the application, which moves them.
     * @group Props
     */
    @Input() dropScope: string | undefined;
    /**
     * Whether all that is chosen goes along with an option that is dragged, when that one is chosen too.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dragSelection: boolean = false;
    /**
     * What `data` of the list is in the event of `onDrop`. Without it that is `options`.
     * @group Props
     */
    @Input() dropListData: T[] | undefined;
    /**
     * What tells options apart from one time to the next, so that those that stay are not drawn again.
     * @group Props
     */
    @Input() trackBy: Function | undefined;
    /**
     * Whether the list takes the whole width of what it is in.
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Emits when what is chosen changes.
     * @param {ListboxChangeEvent} event - The value.
     * @group Emits
     */
    @Output() onChange: EventEmitter<ListboxChangeEvent> = new EventEmitter<ListboxChangeEvent>();
    /**
     * Emits when an option is pressed, with the value from before that.
     * @param {ListboxClickEvent} event - The option.
     * @group Emits
     */
    @Output() onClick: EventEmitter<ListboxClickEvent> = new EventEmitter<ListboxClickEvent>();
    /**
     * Emits on a double click on an option.
     * @param {ListboxDoubleClickEvent} event - The option.
     * @group Emits
     */
    @Output() onDblClick: EventEmitter<ListboxDoubleClickEvent> = new EventEmitter<ListboxDoubleClickEvent>();
    /**
     * Emits when the options are narrowed down.
     * @param {ListboxFilterEvent} event - The text.
     * @group Emits
     */
    @Output() onFilter: EventEmitter<ListboxFilterEvent> = new EventEmitter<ListboxFilterEvent>();
    /**
     * Emits when the list gets the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when it loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when the checkbox over the options is pressed, with `selectAll`.
     * @param {ListboxSelectAllChangeEvent} event - Whether all are to be chosen.
     * @group Emits
     */
    @Output() onSelectAllChange: EventEmitter<ListboxSelectAllChangeEvent> = new EventEmitter<ListboxSelectAllChangeEvent>();
    /**
     * Emits when more options are to be loaded, with `lazy`.
     * @param {ScrollerLazyLoadEvent} event - The places that are seen.
     * @group Emits
     */
    @Output() onLazyLoad: EventEmitter<ScrollerLazyLoadEvent> = new EventEmitter<ScrollerLazyLoadEvent>();
    /**
     * Emits when an option is moved to another place, or comes from another list.
     * @param {ListboxDropEvent} event - The option, and where it was and is.
     * @group Emits
     */
    @Output() onDrop: EventEmitter<ListboxDropEvent<T>> = new EventEmitter<ListboxDropEvent<T>>();
    /**
     * Content of an option.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<ListboxItemTemplateContext>>('item', { descendants: false });
    /**
     * Name of a group.
     * @group Templates
     */
    groupTemplate = contentChild<TemplateRef<ListboxGroupTemplateContext>>('group', { descendants: false });
    /**
     * Content over the options.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<ListboxHeaderTemplateContext>>('header', { descendants: false });
    /**
     * The field that narrows the options down.
     * @group Templates
     */
    filterTemplate = contentChild<TemplateRef<ListboxFilterTemplateContext>>('filter', { descendants: false });
    /**
     * Content under the options.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<ListboxFooterTemplateContext>>('footer', { descendants: false });
    /**
     * Content in place of the options when what was typed is in none of them.
     * @group Templates
     */
    emptyFilterTemplate = contentChild<TemplateRef<void>>('emptyfilter', { descendants: false });
    /**
     * Content in place of the options when there are none.
     * @group Templates
     */
    emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });
    /**
     * Icon in the field that narrows them down.
     * @group Templates
     */
    filterIconTemplate = contentChild<TemplateRef<void>>('filtericon', { descendants: false });
    /**
     * Icon in the checkbox of an option.
     * @group Templates
     */
    checkIconTemplate = contentChild<TemplateRef<ListboxCheckIconTemplateContext>>('checkicon', { descendants: false });
    /**
     * Tick of an option, with `checkmark`.
     * @group Templates
     */
    checkmarkTemplate = contentChild<TemplateRef<ListboxCheckmarkTemplateContext>>('checkmark', { descendants: false });
    /**
     * What is shown in place of options that are still to come, with `virtualScroll`.
     * @group Templates
     */
    loaderTemplate = contentChild<TemplateRef<ListboxLoaderTemplateContext>>('loader', { descendants: false });

    /** What the template of the field is given. */
    readonly filterOptions: ListboxFilterOptions = {
        filter: (value) => this.narrow(value instanceof Event ? (value.target as HTMLInputElement).value : String(value ?? ''), value instanceof Event ? value : new Event('input')),
        reset: () => this.resetFilter()
    };

    /** The options that are seen, and the names of their groups, one after another. */
    protected readonly rows = signal<ListboxRow[]>([]);

    protected readonly count = computed(() => this.rows().filter(({ group }) => !group).length);

    protected readonly filterText = signal('');

    protected readonly focused = signal(false);

    /** Place of the option that has the ring. */
    protected readonly marked = signal(-1);

    /** The options that are on their way to another place. */
    protected readonly dragged = signal<readonly ListboxRow[]>([]);

    /** What is dragged goes before the row with this number. */
    protected readonly dropPlace = signal<number | null>(null);

    /** Where the options are that were moved last, for a screen reader. */
    private readonly told = signal('');

    private readonly filterService = inject(FilterService);

    private readonly scroller = viewChild<Scroller>('scroller');

    private readonly listElement = viewChild<ElementRef<HTMLElement>>('listElement');

    private readonly typeahead = new ɵTypeahead();

    /** The options in the order in which they are shown. */
    private items: readonly unknown[] = [];

    /** The option that was chosen last: Shift chooses from there. */
    private anchor = -1;

    /** The option that was marked when Shift went down. */
    private start = -1;

    private byTouch = false;

    /** The option under the pointer, while the focus comes to the list with a press. */
    private pressed: ListboxRow | undefined;

    private listens = false;

    private drag: OptionDrag<Listbox> | undefined;

    private readonly dragList: OptionDragList<Listbox> = {
        owner: this,
        element: this.el.nativeElement,
        takes: (from) => from === this || (this.drags && !!this.dropScope && this.dropScope === from.dropScope),
        mark: (place) => this.dropPlace.set(place)
    };

    constructor() {
        super();
        afterNextRender(() => optionDragLists.add(this.dragList));
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
    }

    onChanges({ options, filterValue, dragdrop, ...others }: SimpleChanges): void {
        if (dragdrop && this.dragdrop && !this.listens) {
            this.listens = true;
            // The list does not scroll under a finger that drags. From the start: Safari does not heed one that is added during a touch.
            this.el.nativeElement.addEventListener('touchmove', (event: TouchEvent) => this.dragged().length && event.cancelable && event.preventDefault(), { passive: false });
        }
        if (options) this.items = this.options ?? [];
        if (filterValue) this.filterText.set(this.filterValue ?? '');
        if (options || filterValue || ['group', 'optionGroupChildren', 'optionLabel', 'filterBy', 'filterFields', 'filterMatchMode', 'filterLocale'].some((name) => others[name])) this.load();
    }

    private load(): void {
        const text = this.filterText().trim();
        const fields = this.filterBy ? this.filterBy.split(',').map((field) => field.trim()) : this.filterFields;
        const rule = (this.filterService.filters as Record<string, (value: unknown, text: string, locale?: string) => boolean>)[this.filterMatchMode];
        const texts = (option: unknown): unknown[] => fields?.map((field) => resolveFieldData(option, field)) ?? [this.labelOf(option)];
        const find = (options: readonly unknown[]) => (text ? options.filter((option) => texts(option).some((value) => rule(value, text, this.filterLocale))) : options);
        let [place, index] = [0, -1];
        // In their order, so that a text that is there twice is told apart.
        const row = (option: unknown) => ({ option, group: false, place: ++place, index: this.group ? -1 : (index = this.items.indexOf(option, index + 1)) });
        const rows: Omit<ListboxRow, 'at'>[] = this.group
            ? this.items.flatMap((option) => {
                  const options = find((resolveFieldData(option, this.optionGroupChildren) ?? []) as unknown[]);

                  return text && !options.length ? [] : [{ option, group: true, place: 0, index: -1 }, ...options.map(row)];
              })
            : find(this.items).map(row);

        this.rows.set(rows.map((row, at) => ({ ...row, at })));
        this.anchor = this.start = -1;
        if (this.marked() >= rows.length) this.marked.set(rows.length - 1);
        if (this.dragged().some(({ option, index }) => this.items[index] !== option)) this.cancelDrag();
    }

    /** The options that are seen. */
    get visibleOptions(): unknown[] {
        return this.rows().flatMap(({ option, group }) => (group ? [] : [option]));
    }

    protected get markedId(): string | null {
        return this.marked() < 0 ? null : `${this.id}_${this.marked()}`;
    }

    protected get variant(): 'filled' | 'outlined' {
        return this.config.inputStyle() === 'filled' || this.config.inputVariant() === 'filled' ? 'filled' : 'outlined';
    }

    protected get checksAll(): boolean {
        return this.checkbox && !!this.multiple && this.showToggleAll;
    }

    protected get drags(): boolean {
        return this.dragdrop && !this.group && !this.readonly && !this.$disabled();
    }

    protected get emptyText(): string | undefined {
        const { translation } = this.config;

        return this.filterText() ? this.emptyFilterMessage || translation.emptySearchMessage : this.emptyMessage || translation.emptyMessage;
    }

    protected get status(): string {
        const { translation } = this.config;
        const count = this.count();
        const chosen = this.multiple ? this.values.length : 0;
        const found = !this.filterText() ? '' : count ? (this.filterMessage || this.searchMessage || translation.searchMessage)?.replaceAll('{0}', String(count)) : this.emptyText;
        const selection = chosen ? (this.selectionMessage || translation.selectionMessage)?.replaceAll('{0}', String(chosen)) : this.$filled() ? '' : this.emptySelectionMessage;

        return `${this.told()} ${found ?? ''} ${selection ?? ''}`.trim();
    }

    protected get dataP(): string | undefined {
        return this.cn({ invalid: this.$invalid(), disabled: this.$disabled() });
    }

    /** The values that are chosen, with `multiple`. */
    private get values(): unknown[] {
        const value = this.modelValue();

        return Array.isArray(value) ? value : [];
    }

    protected trackOf(row: ListboxRow): unknown {
        const { option, at } = row;

        // The same text may be there twice.
        return this.trackBy ? this.trackBy(at, option) : typeof option === 'object' && option ? option : at;
    }

    protected labelOf(option: unknown): string {
        const label: unknown = typeof option !== 'object' || !option ? option : this.optionLabel ? resolveFieldData(option, this.optionLabel) : (option as { label?: unknown }).label;

        return label === null || label === undefined || typeof label === 'object' ? '' : String(label);
    }

    private valueOf(option: unknown): unknown {
        if (typeof option !== 'object' || !option) return option;
        if (this.optionValue) return resolveFieldData(option, this.optionValue);

        const value = this.optionLabel ? undefined : (option as { value?: unknown }).value;

        return value === undefined ? option : value;
    }

    protected groupLabelOf(group: unknown): string {
        return String((this.optionGroupLabel ? resolveFieldData(group, this.optionGroupLabel) : group) ?? '');
    }

    protected isDisabled(option: unknown): boolean {
        const { optionDisabled } = this;

        return !!(typeof optionDisabled === 'function' ? optionDisabled(option as never) : optionDisabled && resolveFieldData(option, optionDisabled));
    }

    private same(one: unknown, other: unknown): boolean {
        return one === other || equals(one, other, this.optionValue ? undefined : this.dataKey);
    }

    protected isSelected(option: unknown): boolean {
        const value = this.valueOf(option);

        if (!this.multiple) return this.same(this.modelValue(), value);

        const { values } = this;

        return values.includes(value) || values.some((other) => this.same(other, value));
    }

    protected allSelected(): boolean {
        const options = this.visibleOptions.filter((option) => !this.isDisabled(option));

        return this.selectAll ?? (options.length > 0 && options.every((option) => this.isSelected(option)));
    }

    /**
     * Updates the model value.
     * @group Method
     */
    updateModel(value: unknown, originalEvent = new Event('change')): void {
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ originalEvent, value });
    }

    private choose({ option, at }: ListboxRow, event: MouseEvent | KeyboardEvent): void {
        if (this.$disabled() || this.readonly || this.isDisabled(option)) return;

        const model = this.modelValue();
        const value = this.valueOf(option);
        const selected = this.isSelected(option);
        this.told.set('');

        const replaces = this.metaKeySelection && !this.byTouch && !event.metaKey && !event.ctrlKey;

        this.onClick.emit({ originalEvent: event, option, value: model });
        this.marked.set(at);
        if (this.multiple) {
            const others = replaces ? [] : this.values.filter((other) => !this.same(other, value));

            this.updateModel(selected && !replaces ? others : [...others, value], event);
        } else if (!selected || !replaces) {
            this.updateModel(selected ? null : value, event);
        }
        this.anchor = at;
    }

    /** Chooses what is between two options, and no others. */
    private chooseRange(from: number, to: number, event: Event): void {
        if (this.$disabled() || this.readonly) return;

        const rows = this.rows().slice(Math.min(from, to), Math.max(from, to) + 1);

        this.updateModel(
            rows.filter(({ option, group }) => !group && !this.isDisabled(option)).map(({ option }) => this.valueOf(option)),
            event
        );
    }

    /** Chooses the options that are seen, or none of them. What is not seen, or out of use, stays as it is. */
    private chooseAll(select: boolean, event: Event): void {
        if (this.$disabled() || this.readonly) return;

        const seen = this.visibleOptions.filter((option) => !this.isDisabled(option)).map((option) => this.valueOf(option));
        const others = this.values.filter((value) => !seen.some((other) => this.same(value, other)));

        this.updateModel(select ? [...others, ...seen] : others, event);
    }

    protected toggleAll(originalEvent: Event): void {
        const checked = !this.allSelected();

        if (this.selectAll === null || this.selectAll === undefined) this.chooseAll(checked, originalEvent);
        else this.onSelectAllChange.emit({ originalEvent, checked });
    }

    /** The option of an element in the list. */
    private rowAt(target: EventTarget | null): ListboxRow | undefined {
        const at = (target as Element | null)?.closest<HTMLElement>('[data-row]')?.dataset['row'];

        return at === undefined ? undefined : this.rows()[Number(at)];
    }

    protected onPointerDown(event: PointerEvent): void {
        const { target, pointerType, button, isPrimary } = event;
        const row = this.rowAt(target);

        this.byTouch = pointerType === 'touch';
        if (!row || !this.drags || button || !isPrimary || this.isDisabled(row.option)) return;
        this.cancelDrag();

        const option = (target as Element).closest<HTMLElement>('[data-row]')!;

        this.drag = new OptionDrag(
            this.dragList,
            option,
            event,
            () => this.preview(option, row),
            (end, over, place) => {
                const moved = this.dragged();

                this.dragged.set([]);
                if (over && place !== undefined) over.take(this, row, moved, place, end);
            }
        );
    }

    private cancelDrag(): void {
        this.drag?.stop();
        this.dragged.set([]);
    }

    /** What goes along with the pointer: the option, and how many go with it. */
    private preview(element: HTMLElement, row: ListboxRow): HTMLElement {
        const preview = this.document.createElement('div');
        const copy = element.cloneNode(true) as HTMLElement;
        const moved = this.along(row);

        this.dragged.set(moved);
        for (const name of ['id', 'data-row', 'role']) copy.removeAttribute(name);
        copy.querySelectorAll('[id]').forEach((part) => part.removeAttribute('id'));
        preview.append(copy);
        if (moved.length > 1) {
            const count = this.document.createElement('span');

            count.className = this.cx('dragCount') ?? '';
            count.textContent = String(moved.length);
            preview.append(count);
        }
        preview.className = this.cx('dragPreview') ?? '';

        return preview;
    }

    /** The options that go with one that is dragged, in their order. What is not seen stays. */
    private along(row: ListboxRow): ListboxRow[] {
        return this.dragSelection && this.multiple && this.isSelected(row.option) ? this.usable().filter(({ option }) => this.isSelected(option)) : [row];
    }

    /** Takes options of a list, this one or another, before the row with a number. */
    private take(from: Listbox, row: ListboxRow, moved: readonly ListboxRow[], place: number, originalEvent: Event): void {
        const rows = this.rows();
        // Before the next one that is seen, or after the last.
        const at = rows[place]?.index ?? (rows.at(-1)?.index ?? -1) + 1;
        const same = from === this;
        const indexes = new Set(moved.map(({ index }) => index));
        const items = moved.map(({ option }) => option);
        const previousValue = from.items.filter((_, index) => !indexes.has(index));
        const currentIndex = same ? at - moved.filter(({ index }) => index < at).length : at;
        const value = same ? previousValue : [...this.items];

        value.splice(currentIndex, 0, ...items);
        if (same) {
            if (value.every((option, index) => option === this.items[index])) return;
            this.items = value;
            this.load();
            this.marked.set(this.rows().findIndex(({ index }) => index === currentIndex + moved.indexOf(row)));
        }

        const data = (list: Listbox) => ({ data: list.dropListData ?? ((list.options ?? []) as unknown[]) });
        const previousContainer = data(from);

        this.onDrop.emit({
            originalEvent,
            previousIndex: row.index,
            currentIndex,
            item: { data: row.option },
            items,
            value: [...value],
            previousValue: [...previousValue],
            container: same ? previousContainer : data(this),
            previousContainer
        } as ListboxDropEvent<T>);
        // The application may have changed the arrays, and not put others in their place.
        if (!same) [from, this].forEach((list) => list.reload());
        this.ɵtell(
            items.map((_, at) => currentIndex + at),
            currentIndex + moved.indexOf(row)
        );
    }

    /** Scrolls to options that were moved, once they are there, and tells where they are now: the first three of them. */
    ɵtell(indexes: readonly number[], marked = indexes[0]): void {
        const tell = () => {
            const rows = this.rows();
            const at = rows.findIndex(({ index }) => index === marked);
            const places = rows.filter(({ index }) => indexes.includes(index)).slice(0, 3);

            this.told.set(places.map(({ option, place }) => `${this.labelOf(option)} ${place} / ${this.count()}`.trim()).join(', '));
            if (this.focused()) this.marked.set(at);
            this.reveal(at);
        };

        afterNextRender(tell, { injector: this.injector });
        this.cd.markForCheck();
    }

    private reload(): void {
        this.items = this.options ?? [];
        this.load();
    }

    /** Moves the option that is marked, for those who do not drag. */
    private shift(step: number, event: KeyboardEvent): void {
        const rows = this.rows();
        const row = rows[this.marked()] as ListboxRow | undefined;

        if (!row || this.isDisabled(row.option)) return;

        const moved = this.along(row);
        const place = step < 0 ? moved[0].at - 1 : moved.at(-1)!.at + 2;

        if (place < 0 || place > rows.length) return;
        this.take(this, row, moved, place, event);
    }

    protected onMouseDown(event: MouseEvent): void {
        const row = this.rowAt(event.target);

        // The list is about to get the focus, and is not to scroll away from under the pointer.
        if (!this.focused()) this.pressed = row;
        else if (row) this.marked.set(row.at);
        if (row && event.shiftKey && this.multiple) {
            // Not a piece of the text.
            event.preventDefault();
            this.focus();
        }
    }

    protected onListClick(event: MouseEvent): void {
        const row = this.rowAt(event.target);

        if (!row) return;
        if (event.shiftKey && this.multiple && this.anchor >= 0) this.chooseRange(this.anchor, row.at, event);
        else this.choose(row, event);
    }

    protected onDoubleClick(originalEvent: MouseEvent): void {
        const row = this.rowAt(originalEvent.target);

        if (row && !this.$disabled() && !this.readonly && !this.isDisabled(row.option)) this.onDblClick.emit({ originalEvent, option: row.option, value: this.modelValue() });
    }

    protected onPointerOver(event: PointerEvent): void {
        if (!this.focusOnHover) return;

        ɵwhenPointerMoves(event, () => {
            const row = this.rowAt(event.target);

            if (row && this.focused() && !this.dragged().length && !this.isDisabled(row.option)) this.marked.set(row.at);
        });
    }

    protected onListFocus(event: FocusEvent): void {
        const { pressed } = this;

        this.pressed = undefined;
        this.focused.set(true);
        if (pressed) {
            this.marked.set(pressed.at);
        } else if (this.marked() < 0) {
            const rows = this.usable();
            const row = rows.find(({ option }) => this.isSelected(option)) ?? (this.autoOptionFocus ? rows[0] : undefined);

            this.marked.set(row?.at ?? -1);
            this.reveal(this.marked());
            if (row && this.selectOnFocus && !this.multiple && !this.isSelected(row.option)) this.pick(row, event);
        }
        this.onFocus.emit(event);
    }

    protected onListBlur(event: FocusEvent): void {
        this.focused.set(false);
        this.marked.set(-1);
        this.start = -1;
        this.typeahead.clear();
        this.onBlur.emit(event);
    }

    protected onFocusOut({ relatedTarget }: FocusEvent): void {
        if (!this.el.nativeElement.contains(relatedTarget as Node | null)) this.onModelTouched();
    }

    /** The options that can be chosen. */
    private usable(): ListboxRow[] {
        return this.rows().filter(({ option, group }) => !group && !this.isDisabled(option));
    }

    /** Chooses an option without a press on it. */
    private pick({ option, at }: ListboxRow, event: Event): void {
        if (this.$disabled() || this.readonly) return;
        this.updateModel(this.valueOf(option), event);
        this.anchor = at;
    }

    /** Goes on from the option that is marked, or to the first or the last one. */
    private move(step: number, event: KeyboardEvent): void {
        const rows = this.usable();
        const marked = this.marked();
        const at = rows.findIndex(({ at }) => at === marked);
        const chosen = rows.findIndex(({ option }) => this.isSelected(option));
        const start = chosen >= 0 && Number.isFinite(step) ? chosen : step > 0 ? 0 : rows.length - 1;
        const to = !Number.isFinite(step) ? rows.at(step < 0 ? 0 : -1) : at < 0 ? rows[start] : rows[Math.max(0, Math.min(rows.length - 1, at + step))];

        if (!to) return;
        this.marked.set(to.at);
        this.reveal(to.at);
        if (this.multiple && event.shiftKey && (Number.isFinite(step) || event.ctrlKey || event.metaKey)) this.chooseRange(this.start < 0 ? (marked < 0 ? to.at : marked) : this.start, to.at, event);
        else if (this.selectOnFocus && !this.multiple && to.at !== marked && !this.isSelected(to.option)) this.pick(to, event);
    }

    /** Scrolls to an option. */
    private reveal(at: number, frames = 10): void {
        if (at < 0) return;

        const option = this.document.getElementById(`${this.id}_${at}`);

        if (option) {
            option.scrollIntoView({ block: 'nearest' });
        } else if (frames) {
            // It is put into the page once the scroller has come to it, and that takes one that has just been shown a while.
            this.scroller()?.scrollToIndex(at);
            requestAnimationFrame(() => this.reveal(at, frames - 1));
        }
    }

    private step(key: string): number | undefined {
        return { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[key];
    }

    protected onListKeyDown(event: KeyboardEvent): void {
        const { key, altKey, shiftKey } = event;
        const meta = event.metaKey || event.ctrlKey;
        const row = this.rows()[this.marked()] as ListboxRow | undefined;
        const step = key === 'Home' ? -Infinity : key === 'End' ? Infinity : this.step(key);

        if (this.$disabled() || event.defaultPrevented) return;
        if (altKey) {
            if (!this.drags || (step !== 1 && step !== -1)) return;
            this.shift(step, event);
        } else if (key === 'Shift') {
            if (!event.repeat) this.start = this.marked();

            return;
        } else if (step) {
            this.move(step, event);
        } else if (key === 'Enter' || key === ' ') {
            this.byTouch = false;
            if (row && shiftKey && this.multiple && this.anchor >= 0) this.chooseRange(this.anchor, row.at, event);
            else if (row && !event.repeat) this.choose(row, event);
        } else if (meta) {
            if (key.toLowerCase() !== 'a' || !this.multiple) return;
            this.chooseAll(true, event);
        } else if (isPrintableCharacter(key)) {
            const to = this.typeahead.find(key, this.usable(), row, ({ option }) => this.labelOf(option), this.searchLocale || this.filterLocale);

            if (to) {
                this.marked.set(to.at);
                this.reveal(to.at);
                if (this.selectOnFocus && !this.multiple && !this.isSelected(to.option)) this.pick(to, event);
            }
        } else {
            return;
        }
        event.preventDefault();
    }

    protected onFilterKeyDown(event: KeyboardEvent): void {
        const { key } = event;
        const step = this.step(key);

        // The keys are for the window in which a letter is put together.
        if (event.isComposing) return;
        if (step) {
            this.move(step, event);
        } else if (key === 'Enter') {
            const row = this.rows()[this.marked()] as ListboxRow | undefined;

            this.byTouch = false;
            if (row) this.choose(row, event);
        } else {
            // The caret goes: the letters are what is used again.
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) this.marked.set(-1);

            return;
        }
        event.preventDefault();
    }

    protected onFilterInput(event: Event): void {
        this.narrow((event.target as HTMLInputElement).value, event);
    }

    private narrow(filter: string, originalEvent: Event): void {
        this.filterText.set(filter);
        this.told.set('');
        this.marked.set(-1);
        this.load();
        this.scroller()?.scrollToIndex(0);
        this.onFilter.emit({ originalEvent, filter });
        this.cd.markForCheck();
    }

    /**
     * Shows all the options again.
     * @group Method
     */
    resetFilter(): void {
        this.filterText.set('');
        this.load();
    }

    /**
     * Gives the focus to the list.
     * @group Method
     */
    focus(): void {
        this.listElement()?.nativeElement.focus();
    }

    /**
     * Scrolls to an option.
     * @param {number} index - Its place among those that are seen.
     * @group Method
     */
    scrollInView(index: number): void {
        this.reveal(index);
    }

    protected getPTOptions({ at, option }: ListboxRow, selected: boolean, key: string) {
        return this.ptm(key, { context: { selected, focused: this.marked() === at, disabled: this.isDisabled(option) } });
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: unknown, setModelValue: (value: unknown) => void): void {
        setModelValue(value);
        this.cd.markForCheck();
    }

    onDestroy(): void {
        this.typeahead.destroy();
        this.drag?.stop();
        optionDragLists.delete(this.dragList);
    }
}

@NgModule({
    imports: [Listbox, SharedModule],
    exports: [Listbox, SharedModule]
})
export class ListboxModule {}
