import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption, ScrollerOptions } from '@anguless/angulux/api';
/**
 * Defines valid pass-through options in ListBox component.
 * @template I Type of instance.
 *
 * @see {@link Listbox.pt}
 * @group Interface
 */
export interface ListBoxPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header's DOM element.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Checkbox component.
     */
    pcCheckbox?: any;
    /**
     * Used to pass attributes to the IconField component.
     */
    pcFilterContainer?: any;
    /**
     * Used to pass attributes to the filter input's DOM element.
     */
    pcFilter?: any;
    /**
     * Used to pass attributes to the InputIcon component.
     */
    pcFilterIconContainer?: any;
    /**
     * Used to pass attributes to the filter icon's DOM element.
     */
    filterIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the list container's DOM element.
     */
    listContainer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the VirtualScroller component.
     */
    virtualScroller?: any;
    /**
     * Used to pass attributes to the list's DOM element.
     */
    list?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to the option group's DOM element.
     */
    optionGroup?: PassThroughOption<HTMLLIElement, I, ListBoxContext>;
    /**
     * Used to pass attributes to the option's DOM element.
     */
    option?: PassThroughOption<HTMLLIElement, I, ListBoxContext>;
    /**
     * Used to pass attributes to the option check icon's DOM element.
     */
    optionCheckIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the option blank icon's DOM element.
     */
    optionBlankIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the empty message's DOM element.
     */
    emptyMessage?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the DOM element of what a screen reader is told: how many options were found, and are chosen.
     */
    hiddenSelectedMessage?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in ListBox component.
 * @see {@link ListBoxPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ListBoxPassThrough<I = unknown> = PassThrough<I, ListBoxPassThroughOptions<I>>;

/**
 * Filter options of listbox.
 * @group Interface
 */
export interface ListboxFilterOptions {
    /**
     * Callback to filter options.
     * @param {any} value - Filter value.
     */
    filter?: (value?: any) => void;
    /**
     * Callback to reset filter.
     */
    reset?: () => void;
}
/**
 * Custom change event.
 * @group Events
 */
export interface ListboxChangeEvent {
    /**
     * Original event
     */
    originalEvent: Event;
    /**
     * Selected option value
     */
    value: any;
}
/**
 * Custom change event.
 * @group Events
 */
export interface ListboxSelectAllChangeEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * Boolean value indicates whether all data is selected.
     */
    checked: boolean;
}
/**
 * Custom filter event.
 * @group Events
 */
export interface ListboxFilterEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * Filter value.
     */
    filter: any;
}
/**
 * Custom change event.
 * @group Events
 */
export interface ListboxClickEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * Value of the component.
     */
    value: any;
    /**
     * Selected option
     */
    option?: any;
}
/**
 * Custom change event.
 * @group Events
 */
export interface ListboxDoubleClickEvent extends ListboxClickEvent {}
/**
 * Custom drop event.
 * @template T Type of an option.
 * @group Events
 */
export interface ListboxDropEvent<T = unknown> {
    /**
     * Browser event: a pointer that lets go, or a key.
     */
    originalEvent: Event;
    /**
     * Place that the option had among the options of its list.
     */
    previousIndex: number;
    /**
     * Place that it has now, or, when it comes from another list, the place it is to have.
     */
    currentIndex: number;
    /**
     * The option that was dragged.
     */
    item: { data: T };
    /**
     * It and those that went along with it, in their order. The first of them has the place `currentIndex`.
     */
    items: T[];
    /**
     * The options of the list it was dropped on, with it in its new place.
     */
    value: T[];
    /**
     * The options that are left in the list it comes from. The same as `value` when it was only moved.
     */
    previousValue: T[];
    /**
     * The list it was dropped on, with its options.
     */
    container: { data: T[] };
    /**
     * The list it comes from, with its options. The same object as `container` when it was only moved.
     */
    previousContainer: { data: T[] };
}
/**
 * Custom item template context.
 * @group Interface
 */
export interface ListboxItemTemplateContext<T = any> {
    /**
     * Data of the option.
     */
    $implicit: T;
    /**
     * Index of the option.
     */
    index: number;
    /**
     * Whether the option is selected.
     */
    selected: boolean;
    /**
     * Whether the option is disabled.
     */
    disabled: boolean;
}

/**
 * Custom group template context.
 * @group Interface
 */
export interface ListboxGroupTemplateContext<T = any> {
    /**
     * Group option data.
     */
    $implicit: T;
}

/**
 * Custom header template context.
 * @group Interface
 */
export interface ListboxHeaderTemplateContext<T = any> {
    /**
     * Current model value.
     */
    $implicit: T;
    /**
     * Visible options.
     */
    options: any[];
}

/**
 * Custom filter template context.
 * @group Interface
 */
export interface ListboxFilterTemplateContext {
    /**
     * Filter options.
     */
    options: ListboxFilterOptions;
}

/**
 * Custom footer template context.
 * @group Interface
 */
export interface ListboxFooterTemplateContext<T = any> {
    /**
     * Current model value.
     */
    $implicit: T;
    /**
     * Visible options.
     */
    options: any[];
}

/**
 * Custom check icon template context.
 * @group Interface
 */
export interface ListboxCheckIconTemplateContext {
    /**
     * Whether the item is selected.
     */
    $implicit: boolean;
}

/**
 * Custom checkmark template context.
 * @group Interface
 */
export interface ListboxCheckmarkTemplateContext {
    /**
     * Whether the item is selected.
     */
    $implicit: boolean;
    /**
     * Whether the item is selected.
     */
    implicit: boolean;
}

/**
 * Custom loader template context.
 * @group Interface
 */
export interface ListboxLoaderTemplateContext {
    /**
     * Scroller options.
     */
    options: ScrollerOptions;
}

/**
 * Defines valid templates in Listbox.
 * @group Templates
 */
export interface ListboxTemplates {
    /**
     * Custom item template.
     * @param {Object} context - item data.
     */
    item(context: ListboxItemTemplateContext): TemplateRef<ListboxItemTemplateContext>;
    /**
     * Custom group template.
     * @param {Object} context - group data.
     */
    group(context: ListboxGroupTemplateContext): TemplateRef<ListboxGroupTemplateContext>;
    /**
     * Custom header template.
     * @param {Object} context - header context.
     */
    header(context: ListboxHeaderTemplateContext): TemplateRef<ListboxHeaderTemplateContext>;
    /**
     * Custom filter template.
     * @param {Object} context - filter options.
     */
    filter(context: ListboxFilterTemplateContext): TemplateRef<ListboxFilterTemplateContext>;
    /**
     * Custom footer template.
     * @param {Object} context - footer context.
     */
    footer(context: ListboxFooterTemplateContext): TemplateRef<ListboxFooterTemplateContext>;
    /**
     * Custom empty template.
     */
    empty(): TemplateRef<void>;
    /**
     * Custom empty filter template.
     */
    emptyfilter(): TemplateRef<void>;
    /**
     * Custom filter icon template.
     */
    filtericon(): TemplateRef<void>;
    /**
     * Custom check icon template.
     * @param {Object} context - check icon context.
     */
    checkicon(context: ListboxCheckIconTemplateContext): TemplateRef<ListboxCheckIconTemplateContext>;
    /**
     * Custom checkmark template.
     * @param {Object} context - checkmark context.
     */
    checkmark(context: ListboxCheckmarkTemplateContext): TemplateRef<ListboxCheckmarkTemplateContext>;
    /**
     * Custom loader template for virtual scroll.
     * @param {Object} context - loader context.
     */
    loader(context: ListboxLoaderTemplateContext): TemplateRef<ListboxLoaderTemplateContext>;
}

/**
 * Defines context options for ListBox passthrough.
 * @group Interface
 */
export interface ListBoxContext {
    /**
     * Whether the option is selected.
     */
    selected?: boolean;
    /**
     * Whether the option is focused.
     */
    focused?: boolean;
    /**
     * Whether the option is disabled.
     */
    disabled?: boolean;
}
