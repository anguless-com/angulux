import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, forwardRef, inject, Input, input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, viewChildren, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { MotionOptions } from '@anguless/angulux-motion';
import { equals, isPrintableCharacter, isRTL, resolveFieldData, uuid } from '@anguless/angulux-utils';
import { OverlayModeType, OverlayOnHideEvent, OverlayOnShowEvent, OverlayOptions, ScrollerOptions, SharedModule } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseInput } from '@anguless/angulux/baseinput';
import { Bind } from '@anguless/angulux/bind';
import { Chip } from '@anguless/angulux/chip';
import { ɵstyleOf, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { SpinnerIcon } from '@anguless/angulux/icons/spinner';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { TimesCircleIcon } from '@anguless/angulux/icons/timescircle';
import { InputText } from '@anguless/angulux/inputtext';
import { Overlay } from '@anguless/angulux/overlay';
import { Ripple } from '@anguless/angulux/ripple';
import { Scroller } from '@anguless/angulux/scroller';
import type {
    AutoCompleteAddEvent,
    AutoCompleteCompleteEvent,
    AutoCompleteDropdownClickEvent,
    AutoCompleteGroupTemplateContext,
    AutoCompleteItemTemplateContext,
    AutoCompleteLazyLoadEvent,
    AutoCompleteLoaderTemplateContext,
    AutoCompletePassThrough,
    AutoCompleteRemoveIconTemplateContext,
    AutoCompleteSelectedItemTemplateContext,
    AutoCompleteSelectEvent,
    AutoCompleteUnselectEvent
} from '@anguless/angulux/types/autocomplete';
import { AutoCompleteStyle } from './style/autocompletestyle';

export const AUTOCOMPLETE_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => AutoComplete),
    multi: true
};

interface AutoCompleteRow {
    option: unknown;
    /** Whether it is the name of a group. */
    group: boolean;
    at: number;
    /** Its place among the options, without the groups. */
    place: number;
}

/**
 * AutoComplete is a text field that suggests options as somebody types.
 *
 * The suggestions come from the application: `completeMethod` asks for them, and they are shown once
 * `suggestions` is another array.
 * @group Components
 */
@Component({
    selector: 'agl-autoComplete, agl-autocomplete, agl-auto-complete',
    imports: [NgTemplateOutlet, AutoFocus, Bind, Chip, ChevronDownIcon, InputText, Overlay, Ripple, Scroller, SpinnerIcon, TimesCircleIcon, TimesIcon],
    template: `
        <ng-template #field>
            <input
                #input
                aglInputText
                [attr.type]="type"
                [attr.role]="suggests ? 'combobox' : null"
                [attr.value]="text()"
                [attr.id]="inputId"
                [attr.name]="name()"
                [attr.autocomplete]="autocomplete"
                [attr.placeholder]="chips.length ? null : placeholder"
                [attr.minlength]="minlength()"
                [attr.maxlength]="maxlength()"
                [attr.min]="min()"
                [attr.max]="max()"
                [attr.pattern]="pattern()"
                [attr.size]="inputSize()"
                [attr.tabindex]="$disabled() ? -1 : tabindex"
                [attr.required]="$required() && !chips.length ? '' : null"
                [attr.readonly]="readonly ? '' : null"
                [attr.disabled]="$disabled() ? '' : null"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="ariaLabelledBy"
                [attr.aria-required]="$required() || null"
                [attr.aria-invalid]="$invalid() || null"
                [attr.aria-autocomplete]="suggests ? 'list' : null"
                [attr.aria-expanded]="suggests ? open() : null"
                [attr.aria-controls]="open() && rows().length ? id + '_list' : null"
                [attr.aria-activedescendant]="open() && marked() >= 0 ? id + '_' + marked() : null"
                [class]="cn(cx('pcInputText'), inputStyleClass)"
                [style]="inputStyle"
                (input)="onInput($event)"
                (keydown)="onKeyDown($event)"
                (keyup)="onKeyUp.emit($event)"
                (focus)="onInputFocus($event)"
                (blur)="onInputBlur($event)"
                (paste)="onPaste($event)"
                [aglAutoFocus]="autofocus"
                [aglSize]="size()"
                [variant]="$variant()"
                [invalid]="$invalid()"
                [fluid]="hasFluid"
                [pt]="ptm('pcInputText')"
                [pInputTextUnstyled]="multiple || unstyled()"
            />
        </ng-template>
        <ng-template #list let-rows let-options="options">
            <ul
                role="listbox"
                tabindex="-1"
                [attr.id]="id + '_list'"
                [attr.aria-label]="config.translation.aria?.listLabel"
                [attr.aria-multiselectable]="multiple || null"
                [class]="cn(cx('list'), options?.contentStyleClass)"
                [style]="options?.contentStyle"
                (mousedown)="$event.preventDefault()"
                (click)="onListClick($event)"
                (keydown)="onKeyDown($event)"
                (pointerover)="onPointerOver($event)"
                [aglBind]="ptm('list')"
            >
                @for (row of rows; track row.at) {
                    @if (row.group) {
                        <li role="presentation" [class]="cx('optionGroup')" [style.height.px]="options?.itemSize" [aglBind]="ptm('optionGroup')">
                            @if (groupTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: row.option }" />
                            } @else {
                                {{ groupLabelOf(row.option) }}
                            }
                        </li>
                    } @else {
                        <li
                            aglRipple
                            role="option"
                            [attr.id]="id + '_' + row.at"
                            [attr.aria-label]="labelOf(row.option)"
                            [attr.aria-selected]="isSelected(row.option)"
                            [attr.aria-disabled]="isDisabled(row.option) || null"
                            [attr.aria-setsize]="count()"
                            [attr.aria-posinset]="row.place"
                            [class]="cx('option', { row })"
                            [style.height.px]="options?.itemSize"
                            [aglBind]="getPTOptions(row, 'option')"
                        >
                            @if (itemTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: row.option, index: row.at }" />
                            } @else {
                                <span>{{ labelOf(row.option) }}</span>
                            }
                        </li>
                    }
                }
            </ul>
        </ng-template>
        @if (multiple) {
            <ul [class]="cx('inputMultiple')" [aglBind]="ptm('inputMultiple')">
                @for (option of chips; track $index) {
                    <li [class]="cx('chipItem')" [aglBind]="ptm('chipItem')">
                        <agl-chip [class]="cx('pcChip')" [unstyled]="unstyled()" [pt]="ptm('pcChip')">
                            @if (selectedItemTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: option }" />
                            } @else {
                                <div class="p-chip-label">{{ labelOf(option) }}</div>
                            }
                            @if (!readonly && !$disabled()) {
                                <button
                                    #chipButton
                                    type="button"
                                    tabindex="-1"
                                    [class]="cx('chipIcon')"
                                    [attr.aria-label]="(config.translation.aria?.removeLabel ?? '') + ' ' + labelOf(option)"
                                    (click)="remove($event, $index)"
                                    (keydown)="onChipKeyDown($event, $index)"
                                    [aglBind]="ptm('chipIcon')"
                                >
                                    @if (removeIconTemplate(); as template) {
                                        <ng-container *ngTemplateOutlet="template; context: { removeCallback: remover, index: $index, class: cx('chipIcon') }" />
                                    } @else {
                                        <svg data-p-icon="times-circle" aria-hidden="true" />
                                    }
                                </button>
                            }
                        </agl-chip>
                    </li>
                }
                <li [class]="cx('inputChip')" [aglBind]="ptm('inputChip')"><ng-container *ngTemplateOutlet="field" /></li>
            </ul>
        } @else {
            <ng-container *ngTemplateOutlet="field" />
        }
        @if (loading()) {
            @if (loadingIconTemplate(); as template) {
                <span [class]="cx('loader')" aria-hidden="true" [aglBind]="ptm('loader')"><ng-container *ngTemplateOutlet="template" /></span>
            } @else {
                <svg data-p-icon="spinner" [spin]="true" [class]="cx('loader')" aria-hidden="true" [aglBind]="ptm('loader')" />
            }
        } @else if (showClear && !readonly && !$disabled() && ($filled() || text())) {
            <button type="button" tabindex="-1" [class]="cx('clearIcon')" [attr.aria-label]="config.translation.clear" (click)="clear($event); focus()" [aglBind]="ptm('clearIcon')">
                @if (clearIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="times" aria-hidden="true" />
                }
            </button>
        }
        @if (dropdown) {
            <!-- No stop for Tab: the arrow down key does the same in the field. -->
            <button
                type="button"
                tabindex="-1"
                aglRipple
                [class]="cx('dropdown')"
                [disabled]="$disabled()"
                [attr.aria-label]="dropdownAriaLabel || config.translation.aria?.listLabel"
                [attr.aria-expanded]="open()"
                (click)="onDropdown($event)"
                [aglBind]="ptm('dropdown')"
            >
                @if (dropdownIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else if (dropdownIcon) {
                    <span [class]="dropdownIcon" aria-hidden="true"></span>
                } @else {
                    <svg data-p-icon="chevron-down" aria-hidden="true" />
                }
            </button>
        }
        <span role="status" aria-live="polite" class="p-hidden-accessible">{{ status }}</span>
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
            (onBeforeEnter)="reveal(marked() < 0 ? selectedAt() : marked())"
            (onShow)="onShow.emit($event)"
            (onHide)="hide()"
        >
            <ng-template #content>
                <div [class]="cn(cx('overlay'), panelStyleClass)" [style]="panelStyle" [aglBind]="ptm('overlay')">
                    <ng-container *ngTemplateOutlet="headerTemplate() ?? null" />
                    @if (!rows().length) {
                        <div [class]="cx('emptyMessage')" [aglBind]="ptm('emptyMessage')">
                            @if (emptyTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template" />
                            } @else {
                                {{ emptyMessage || config.translation.emptySearchMessage }}
                            }
                        </div>
                    } @else if (virtualScroll) {
                        <agl-scroller
                            #scroller
                            hostName="autocomplete"
                            [items]="$any(rows())"
                            [tabindex]="-1"
                            [style]="{ height: scrollHeight }"
                            [itemSize]="virtualScrollItemSize!"
                            [autoSize]="true"
                            [lazy]="lazy"
                            (onLazyLoad)="onLazyLoad.emit($event)"
                            [options]="virtualScrollOptions"
                            [pt]="ptm('pcScroller')"
                        >
                            <ng-template #content let-rows let-options="options">
                                <ng-container *ngTemplateOutlet="list; context: { $implicit: rows, options }" />
                            </ng-template>
                            @if (loaderTemplate(); as template) {
                                <ng-template #loader let-options="options">
                                    <ng-container *ngTemplateOutlet="template; context: { options }" />
                                </ng-template>
                            }
                        </agl-scroller>
                    } @else {
                        <div [class]="cx('listContainer')" [style.max-height]="scrollHeight" [aglBind]="ptm('listContainer')">
                            <ng-container *ngTemplateOutlet="list; context: { $implicit: rows() }" />
                        </div>
                    }
                    <ng-container *ngTemplateOutlet="footerTemplate() ?? null" />
                </div>
            </ng-template>
        </agl-overlay>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [AUTOCOMPLETE_VALUE_ACCESSOR, AutoCompleteStyle, { provide: PARENT_INSTANCE, useExisting: AutoComplete }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(click)': 'onHostClick($event)'
    },
    hostDirectives: [Bind]
})
export class AutoComplete extends BaseInput<AutoCompletePassThrough> {
    componentName = 'AutoComplete';

    _componentStyle = inject(AutoCompleteStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * How many characters it takes to ask for suggestions.
     * @deprecated since v20.0.0, use `minQueryLength` instead.
     * @defaultValue 1
     * @group Props
     */
    @Input({ transform: numberAttribute }) minLength: number = 1;
    /**
     * How many characters it takes to ask for suggestions.
     * @group Props
     */
    @Input({ transform: numberAttribute }) minQueryLength: number | undefined;
    /**
     * How long to wait after a key before asking for them, in milliseconds.
     * @defaultValue 300
     * @group Props
     */
    @Input({ transform: numberAttribute }) delay: number = 300;
    /**
     * Inline style of the panel.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) panelStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Style class of the panel.
     * @group Props
     */
    @Input() panelStyleClass: string | undefined;
    /**
     * Inline style of the field.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) inputStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Id of the field, for a label.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Style class of the field.
     * @group Props
     */
    @Input() inputStyleClass: string | undefined;
    /**
     * Text in the field while it is empty.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * Whether nothing can be typed. An option can still be chosen with `dropdown`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean | undefined;
    /**
     * Height past which the suggestions scroll.
     * @defaultValue 200px
     * @group Props
     */
    @Input() scrollHeight: string = '200px';
    /**
     * Whether suggestions are loaded as they are scrolled to, with `virtualScroll`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) lazy: boolean = false;
    /**
     * Whether only the suggestions that are seen are in the page.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) virtualScroll: boolean | undefined;
    /**
     * Height of a suggestion, in pixels, with `virtualScroll`.
     * @group Props
     */
    @Input({ transform: numberAttribute }) virtualScrollItemSize: number | undefined;
    /**
     * Options of the scroller, with `virtualScroll`.
     * @group Props
     */
    @Input() virtualScrollOptions: ScrollerOptions | undefined;
    /**
     * Whether the first suggestion is marked when they are shown. `autoOptionFocus` is the same.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoHighlight: boolean | undefined;
    /**
     * Whether the value has to be one of the suggestions. What was typed and is none of them goes when the field is left.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) forceSelection: boolean | undefined;
    /**
     * Type of the field.
     * @defaultValue text
     * @group Props
     */
    @Input() type: string = 'text';
    /**
     * What the field is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * What the button of `dropdown` is called for a screen reader.
     * @group Props
     */
    @Input() dropdownAriaLabel: string | undefined;
    /**
     * Id of the element that names the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Icon of the button of `dropdown`.
     * @group Props
     */
    @Input() dropdownIcon: string | undefined;
    /**
     * Whether the same value cannot be chosen twice, with `multiple`.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) unique: boolean = true;
    /**
     * Whether the suggestions are groups, with options in each.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) group: boolean | undefined;
    /**
     * Whether suggestions are asked for as soon as the field gets the focus.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) completeOnFocus: boolean = false;
    /**
     * Whether a button to take the value out is shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showClear: boolean = false;
    /**
     * Whether a button beside the field shows the suggestions.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) dropdown: boolean | undefined;
    /**
     * Whether the panel says so when there are no suggestions, or does not open.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showEmptyMessage: boolean | undefined = true;
    /**
     * Whether that button asks for all suggestions (`blank`) or for those of the text in the field (`current`).
     * @defaultValue blank
     * @group Props
     */
    @Input() dropdownMode: string = 'blank';
    /**
     * Whether there are several values.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) multiple: boolean | undefined;
    /**
     * Whether Tab adds the text as a value, with `multiple` and without `typeahead`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) addOnTab: boolean = false;
    /**
     * Place of the field in the order of Tab.
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined;
    /**
     * Field that tells options apart, when the values are objects.
     * @group Props
     */
    @Input() dataKey: string | undefined;
    /**
     * Text in the panel when there are no suggestions.
     * @group Props
     */
    @Input() emptyMessage: string | undefined;
    /**
     * Whether the field gets the focus when it is shown.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * What the browser may fill in itself.
     * @defaultValue off
     * @group Props
     */
    @Input() autocomplete: string = 'off';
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
     * Options of the panel.
     * @group Props
     */
    @Input() overlayOptions: OverlayOptions | undefined;
    /**
     * The options that are suggested. Another array ends the search.
     * @group Props
     */
    @Input() suggestions: unknown[] | null | undefined;
    /**
     * Field of an option with its text, or a function that gives it.
     * @group Props
     */
    @Input() optionLabel: string | ((item: never) => string) | undefined;
    /**
     * Field of an option with its value, or a function that gives it. Without it that is `value` of the option, or the option.
     * @group Props
     */
    @Input() optionValue: string | ((item: never) => unknown) | undefined;
    /**
     * Id of the component. Those of the options start with it.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * What a screen reader is told of the suggestions; `{0}` is how many there are.
     * @group Props
     */
    @Input() searchMessage: string | undefined;
    /**
     * What a screen reader is told with that when nothing is chosen.
     * @group Props
     */
    @Input() emptySelectionMessage: string | undefined;
    /**
     * What a screen reader is told with that of the values, with `multiple`; `{0}` is how many there are.
     * @group Props
     */
    @Input() selectionMessage: string | undefined;
    /**
     * Whether the first suggestion is marked when they are shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoOptionFocus: boolean | undefined = false;
    /**
     * Whether an option is chosen as soon as the arrow keys come to it. Not with `multiple`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) selectOnFocus: boolean | undefined;
    /**
     * Language of the options, for finding what was typed among them.
     * @group Props
     */
    @Input() searchLocale: string | undefined;
    /**
     * Field of an option that says whether it is out of use, or a function that does.
     * @group Props
     */
    @Input() optionDisabled: string | ((item: never) => boolean) | undefined;
    /**
     * Whether an option is marked as the pointer goes over it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusOnHover: boolean | undefined = true;
    /**
     * Whether there are suggestions. Without them, Enter adds the text as a value, with `multiple`.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) typeahead: boolean = true;
    /**
     * Whether leaving the field adds the text as a value, with `multiple` and without `typeahead`.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) addOnBlur: boolean = false;
    /**
     * What stands between values in a text, with `multiple` and without `typeahead`.
     * @group Props
     */
    @Input() separator: string | RegExp | undefined;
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
     * Emits when suggestions are wanted for a text.
     * @param {AutoCompleteCompleteEvent} event - The text.
     * @group Emits
     */
    @Output() completeMethod: EventEmitter<AutoCompleteCompleteEvent> = new EventEmitter<AutoCompleteCompleteEvent>();
    /**
     * Emits when an option is chosen.
     * @param {AutoCompleteSelectEvent} event - The option.
     * @group Emits
     */
    @Output() onSelect: EventEmitter<AutoCompleteSelectEvent> = new EventEmitter<AutoCompleteSelectEvent>();
    /**
     * Emits when a value is taken out, with `multiple`.
     * @param {AutoCompleteUnselectEvent} event - The value.
     * @group Emits
     */
    @Output() onUnselect: EventEmitter<AutoCompleteUnselectEvent> = new EventEmitter<AutoCompleteUnselectEvent>();
    /**
     * Emits when a text is added as a value, with `multiple` and without `typeahead`.
     * @param {AutoCompleteAddEvent} event - The value.
     * @group Emits
     */
    @Output() onAdd: EventEmitter<AutoCompleteAddEvent> = new EventEmitter<AutoCompleteAddEvent>();
    /**
     * Emits when the field gets the focus.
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
     * Emits on a click on the button of `dropdown`.
     * @param {AutoCompleteDropdownClickEvent} event - The text.
     * @group Emits
     */
    @Output() onDropdownClick: EventEmitter<AutoCompleteDropdownClickEvent> = new EventEmitter<AutoCompleteDropdownClickEvent>();
    /**
     * Emits when the field is emptied.
     * @param {Event | undefined} event - Browser event.
     * @group Emits
     */
    @Output() onClear: EventEmitter<Event | undefined> = new EventEmitter<Event | undefined>();
    /**
     * Emits on a key in the field, before it is used.
     * @param {KeyboardEvent} event - Browser event.
     * @group Emits
     */
    @Output() onInputKeydown: EventEmitter<KeyboardEvent> = new EventEmitter<KeyboardEvent>();
    /**
     * Emits when a key in the field is let go.
     * @param {KeyboardEvent} event - Browser event.
     * @group Emits
     */
    @Output() onKeyUp: EventEmitter<KeyboardEvent> = new EventEmitter<KeyboardEvent>();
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
     * Emits when more suggestions are to be loaded, with `lazy`.
     * @param {AutoCompleteLazyLoadEvent} event - The places that are seen.
     * @group Emits
     */
    @Output() onLazyLoad: EventEmitter<AutoCompleteLazyLoadEvent> = new EventEmitter<AutoCompleteLazyLoadEvent>();
    /**
     * Content of an option.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<AutoCompleteItemTemplateContext>>('item', { descendants: false });
    /**
     * Content in the panel when there are no suggestions.
     * @group Templates
     */
    emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });
    /**
     * Content over the suggestions.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content under the suggestions.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * What is shown of a value, with `multiple`.
     * @group Templates
     */
    selectedItemTemplate = contentChild<TemplateRef<AutoCompleteSelectedItemTemplateContext>>('selecteditem', { descendants: false });
    /**
     * Name of a group.
     * @group Templates
     */
    groupTemplate = contentChild<TemplateRef<AutoCompleteGroupTemplateContext>>('group', { descendants: false });
    /**
     * What is shown in place of suggestions that are still to come, with `virtualScroll`.
     * @group Templates
     */
    loaderTemplate = contentChild<TemplateRef<AutoCompleteLoaderTemplateContext>>('loader', { descendants: false });
    /**
     * Icon of the button that takes a value out, with `multiple`.
     * @group Templates
     */
    removeIconTemplate = contentChild<TemplateRef<AutoCompleteRemoveIconTemplateContext>>('removeicon', { descendants: false });
    /**
     * Icon while suggestions are looked for.
     * @group Templates
     */
    loadingIconTemplate = contentChild<TemplateRef<void>>('loadingicon', { descendants: false });
    /**
     * Icon of the button that empties the field.
     * @group Templates
     */
    clearIconTemplate = contentChild<TemplateRef<void>>('clearicon', { descendants: false });
    /**
     * Icon of the button of `dropdown`.
     * @group Templates
     */
    dropdownIconTemplate = contentChild<TemplateRef<void>>('dropdownicon', { descendants: false });

    readonly open = signal(false);

    /** Whether suggestions were asked for and have not come. */
    readonly loading = signal(false);

    /** The text in the field. */
    protected readonly text = signal('');

    protected readonly focused = signal(false);

    /** The options and the names of their groups, one after another. */
    protected readonly rows = signal<AutoCompleteRow[]>([]);

    protected readonly count = computed(() => this.rows().filter(({ group }) => !group).length);

    /** Place of the option that has the ring. */
    protected readonly marked = signal(-1);

    protected readonly $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');

    private readonly chipButtons = viewChildren<ElementRef<HTMLElement>>('chipButton');

    private readonly overlay = viewChild.required(Overlay);

    private readonly scroller = viewChild<Scroller>('scroller');

    protected readonly remover = (event: Event, index: number): void => this.remove(event, index);

    private timer: ReturnType<typeof setTimeout> | undefined;

    /** The text that the suggestions are for. */
    private query: string | undefined;

    /** Whether the field was left while a text waited for its suggestions, with `forceSelection`. */
    private left = false;

    /** Whether the value came from a form and is not among the suggestions so far. */
    private unknown = false;

    onInit(): void {
        this.id ||= uuid('pn_id_');
    }

    onChanges(changes: SimpleChanges): void {
        if (['suggestions', 'group', 'optionGroupLabel', 'optionGroupChildren'].some((name) => changes[name])) this.load(!!changes['suggestions']);
    }

    private load(found: boolean): void {
        let place = 0;
        const rows: Omit<AutoCompleteRow, 'at'>[] = (this.suggestions ?? []).flatMap((option) => {
            if (!this.group) return { option, group: false, place: ++place };

            const options = (resolveFieldData(option, this.optionGroupChildren) ?? []) as unknown[];

            return [{ option, group: true, place: 0 }, ...options.map((option) => ({ option, group: false, place: ++place }))];
        });

        this.rows.set(rows.map((row, at) => ({ ...row, at })));
        if (this.unknown) {
            const model = this.modelValue();
            const label = this.labelOf(model);

            this.modelValue.set(this.resolve(model));
            // Not what somebody is typing.
            if (!this.multiple && this.text() === label) this.write(this.labelOf(this.modelValue()));
        }
        this.marked.set(-1);
        if (found && this.loading()) {
            this.loading.set(false);
            if (this.left) this.enforce();
            else if (rows.length || this.showEmptyMessage || this.emptyTemplate()) this.show();
            else this.hide();
        }
        // The panel may have to go to the other side of the field, now that it has another height.
        afterNextRender(() => this.open() && this.overlay().alignOverlay(), { injector: this.injector });
    }

    /** The options of a value of the form, as far as they are known. */
    private resolve(value: unknown): unknown {
        const known = (value: unknown) => {
            const row = this.rows().find(({ option, group }) => !group && (this.same(value, option) || equals(value, this.valueOf(option), this.key)));

            this.unknown ||= !row;

            return row ? row.option : value;
        };

        this.unknown = false;
        if (this.multiple) return Array.isArray(value) ? value.map(known) : value;

        return value === null || value === undefined || value === '' ? value : known(value);
    }

    private get key(): string | undefined {
        return this.optionValue ? undefined : this.dataKey;
    }

    private same(one: unknown, other: unknown): boolean {
        return equals(one, other, this.key) || (!!this.optionValue && equals(this.valueOf(one), this.valueOf(other)));
    }

    protected labelOf(option: unknown): string {
        const { optionLabel } = this;
        const field = typeof option === 'object' ? (optionLabel ?? 'label') : typeof optionLabel === 'function' ? optionLabel : undefined;
        const label: unknown = option === null || option === undefined ? '' : field ? resolveFieldData(option, field) : option;

        return String(label ?? (optionLabel ? '' : option));
    }

    private valueOf(option: unknown): unknown {
        const { optionValue } = this;

        if (typeof option !== 'object' || !option) return typeof optionValue === 'function' ? resolveFieldData(option, optionValue) : option;
        if (optionValue) return resolveFieldData(option, optionValue);

        return (option as { value?: unknown }).value ?? option;
    }

    protected groupLabelOf(group: unknown): string {
        return String((this.optionGroupLabel ? resolveFieldData(group, this.optionGroupLabel) : group) ?? '');
    }

    protected isDisabled(option: unknown): boolean {
        return !!this.optionDisabled && !!resolveFieldData(option, this.optionDisabled);
    }

    protected isSelected(option: unknown): boolean {
        return this.multiple ? this.unique && this.chips.some((chip) => this.same(chip, option)) : this.$filled() && this.same(this.modelValue(), option);
    }

    /** The values, with `multiple`. */
    protected get chips(): unknown[] {
        const value = this.multiple ? this.modelValue() : null;

        return Array.isArray(value) ? value : [];
    }

    /** Whether there is anything to show in the panel. */
    protected get suggests(): boolean {
        return this.typeahead || !!this.dropdown;
    }

    protected get status(): string {
        const { translation } = this.config;
        const [count, chosen] = [this.count(), this.chips.length];
        const found = count ? (this.searchMessage || translation.searchMessage)?.replaceAll('{0}', String(count)) : this.emptyMessage || translation.emptySearchMessage;
        const selection = chosen ? (this.selectionMessage || translation.selectionMessage)?.replaceAll('{0}', String(chosen)) : this.$filled() ? '' : this.emptySelectionMessage;

        return this.open() ? `${found ?? ''} ${selection ?? ''}`.trim() : '';
    }

    get overlayVisible(): boolean {
        return this.open();
    }

    /** Puts a text into the field. */
    private write(text: string): void {
        this.text.set(text);

        const field = this.input()?.nativeElement;

        if (field && field.value !== text) field.value = text;
    }

    private update(model: unknown): void {
        this.unknown = false;
        this.writeModelValue(model);
        this.onModelChange(Array.isArray(model) && this.multiple ? model.map((option) => this.valueOf(option)) : this.valueOf(model));
    }

    /**
     * Asks the application for suggestions.
     * @param {Event} originalEvent - Browser event.
     * @param {string} query - Text that they are for.
     * @group Method
     */
    search(originalEvent: Event, query: string | null | undefined): void {
        if (query === undefined || query === null) return;
        this.query = query;
        this.timer = undefined;
        this.loading.set(true);
        this.completeMethod.emit({ originalEvent, query });
    }

    /**
     * Shows the suggestions there are.
     * @param {boolean} isFocus - Whether the field gets the focus.
     * @group Method
     */
    show(isFocus = false): void {
        if (isFocus) this.focus();
        if (this.marked() < 0 && (this.autoOptionFocus || this.autoHighlight)) this.move(1);
        this.open.set(true);
    }

    /**
     * Hides the suggestions.
     * @param {boolean} isFocus - Whether the field gets the focus.
     * @group Method
     */
    hide(isFocus = false): void {
        this.stop();
        if (isFocus) this.focus();
        if (!this.open()) return;

        const { overlayEl: overlay, overlayMode: mode } = this.overlay();

        this.open.set(false);
        this.marked.set(-1);
        this.onHide.emit({ overlay, target: this.el.nativeElement, mode: mode as OverlayModeType });
        if (!this.focused()) this.enforce();
    }

    /** What was asked for is not wanted any more. */
    private stop(): void {
        clearTimeout(this.timer);
        this.timer = undefined;
        this.left = false;
        this.loading.set(false);
    }

    /**
     * Empties the field.
     * @param {Event} event - Browser event.
     * @group Method
     */
    clear(event?: Event): void {
        this.write('');
        this.update(null);
        this.hide();
        this.onClear.emit(event);
    }

    /**
     * Gives the focus to the field.
     * @group Method
     */
    focus(): void {
        this.input()?.nativeElement.focus();
    }

    private choose(option: unknown, originalEvent: Event): void {
        if (this.multiple) {
            const chosen = this.isSelected(option);

            this.write('');
            if (chosen) return;
            this.update([...this.chips, option]);
        } else {
            this.update(option);
            this.write(this.labelOf(option));
        }
        this.onSelect.emit({ originalEvent, value: option });
    }

    /** With `forceSelection`: what was typed is an option, or it goes. */
    private enforce(event: Event = new Event('blur')): void {
        const text = this.text();
        const plain = (text: string) => text.toLocaleLowerCase(this.searchLocale);

        if (!this.forceSelection || !text || (!this.multiple && text === this.labelOf(this.modelValue()))) return;

        const row = this.rows().find(({ option, group }) => !group && !this.isDisabled(option) && plain(this.labelOf(option)) === plain(text));

        if (row) {
            this.choose(row.option, event);
        } else {
            this.write('');
            if (!this.multiple && this.$filled()) {
                this.update(null);
                this.onClear.emit(event);
            }
        }
    }

    /** Adds texts as values. */
    private add(texts: string[], originalEvent: Event): boolean {
        const values = [...this.chips];
        const added: string[] = [];

        for (const text of texts.map((text) => text.trim())) {
            if (!text || (this.unique && values.some((value) => this.same(value, text)))) continue;
            values.push(text);
            added.push(text);
        }
        if (!added.length) return false;
        this.write('');
        this.update(values);
        added.forEach((value) => this.onAdd.emit({ originalEvent, value }));

        return true;
    }

    protected remove(event: Event, index: number): void {
        const value = this.chips[index];
        const left = this.chips.length - 1;
        // Enter on the button is a click without a pointer.
        const keyed = event.type === 'keydown' || (event as MouseEvent).detail === 0;

        event.stopPropagation();
        if (keyed && left && event.target !== this.input()?.nativeElement) this.chipButtons()[Math.min(index, left - 1)].nativeElement.focus();
        else this.focus();
        this.update(this.chips.filter((_, at) => at !== index));
        this.onUnselect.emit({ originalEvent: event, value });
    }

    protected onHostClick(event: MouseEvent): void {
        const path = event.composedPath();

        // The panel is in the field, unless it is appended to something else.
        if (this.$disabled() || path.includes(this.overlay().el.nativeElement) || path.some((element) => /^(BUTTON|INPUT)$/.test((element as Element).tagName))) return;
        this.focus();
    }

    protected onDropdown(event: Event): void {
        const query = this.open() ? undefined : this.text();

        this.focus();
        if (this.open()) this.hide();
        else this.ask(event);
        this.onDropdownClick.emit({ originalEvent: event, query });
    }

    private ask(event: Event): void {
        this.search(event, this.dropdownMode === 'current' ? this.text() : '');
    }

    protected onInput(event: Event): void {
        const { value } = event.target as HTMLInputElement;
        const query = value.slice(0, this.maxlength() ?? undefined);

        this.text.set(value);
        if (this.multiple && !this.typeahead) {
            const texts = this.separator ? value.split(this.separator) : [value];

            if (texts.length > 1) {
                const rest = texts.pop()!;

                this.add(texts, event);
                this.write(rest);
            }
        } else if (!this.multiple && !value) {
            if (this.$filled()) this.update(null);
            this.onClear.emit(event);
        } else if (!this.multiple && !this.forceSelection) {
            this.unknown = false;
            this.writeModelValue(query);
            this.onModelChange(query);
        }
        if (!this.typeahead) return;
        this.marked.set(-1);
        if (query.trim() && query.length >= (this.minQueryLength || this.minLength)) {
            clearTimeout(this.timer);
            this.timer = setTimeout(() => this.search(event, query), this.delay);
        } else {
            this.hide();
        }
    }

    protected onPaste(event: ClipboardEvent): void {
        if (!this.multiple || this.typeahead || !this.separator || this.readonly) return;
        if (this.add((event.clipboardData?.getData('text') ?? '').split(this.separator), event)) event.preventDefault();
    }

    protected onInputFocus(event: FocusEvent): void {
        this.focused.set(true);
        this.left = false;
        if (this.completeOnFocus && !this.open()) this.search(event, this.text());
        this.onFocus.emit(event);
    }

    protected onInputBlur(event: FocusEvent): void {
        this.focused.set(false);
        if (this.addOnBlur && this.multiple && !this.typeahead) this.add([this.text()], event);
        // Whether the text is one of the options is not known before the suggestions have come.
        this.left = !!this.forceSelection && !!this.text() && (this.loading() || !!this.timer);
        if (!this.open() && !this.left) {
            // Suggestions that come now would open over what somebody went on to.
            this.stop();
            this.enforce(event);
        }
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    /** The option of an element in the list. */
    private rowAt(target: EventTarget | null): AutoCompleteRow | undefined {
        const id = (target as Element | null)?.closest('[role=option]')?.id;

        return id ? this.rows()[Number(id.slice(`${this.id}_`.length))] : undefined;
    }

    protected onListClick(event: MouseEvent): void {
        const row = this.rowAt(event.target);

        if (!row || this.isDisabled(row.option)) return;
        this.choose(row.option, event);
        this.hide(true);
    }

    protected onPointerOver(event: PointerEvent): void {
        if (!this.focusOnHover) return;

        ɵwhenPointerMoves(event, () => {
            const row = this.rowAt(event.target);

            if (row && !this.isDisabled(row.option)) this.marked.set(row.at);
        });
    }

    protected selectedAt(): number {
        return this.rows().findIndex(({ option, group }) => !group && this.isSelected(option));
    }

    /** Goes on from the option that is marked, or from what is chosen, or from the start or the end. */
    private move(step: number): void {
        const rows = this.rows().filter(({ option, group }) => !group && !this.isDisabled(option));
        const at = rows.findIndex(({ at }) => at === this.marked());
        const start = [rows.findIndex(({ option }) => this.isSelected(option)), step > 0 ? 0 : rows.length - 1].find((at) => at >= 0);
        const to = rows[at < 0 ? (start ?? 0) : Math.max(0, Math.min(rows.length - 1, at + step))];

        this.marked.set(to?.at ?? -1);
        this.reveal(this.marked());
    }

    /** Scrolls to an option. */
    protected reveal(at: number, frames = 10): void {
        if (at < 0 || !this.open()) return;

        const option = this.document.getElementById(`${this.id}_${at}`);

        if (option) {
            option.scrollIntoView({ block: 'nearest' });
        } else if (frames) {
            // It is put into the page once the scroller has come to it, and that takes one that has just been shown a while.
            this.scroller()?.scrollToIndex(at);
            requestAnimationFrame(() => this.reveal(at, frames - 1));
        }
    }

    protected onKeyDown(event: KeyboardEvent): void {
        // The keys are for the window in which a letter is put together.
        if (event.isComposing) return;
        this.onInputKeydown.emit(event);

        const { key } = event;
        const open = this.open();
        const row = open ? this.rows()[this.marked()] : undefined;
        const adds = this.multiple && !this.typeahead && !this.forceSelection;
        const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[key];

        if (this.$disabled()) return;
        if (step) {
            if (!open) {
                if (key !== 'ArrowDown' || !this.reopen(event)) return;
            } else if (event.altKey && key === 'ArrowUp') {
                if (row) this.choose(row.option, event);
                this.hide();
            } else {
                this.move(step);

                const to = this.rows()[this.marked()];

                if (this.selectOnFocus && !this.multiple && to && to !== row) this.choose(to.option, event);
            }
            event.stopPropagation();
            event.preventDefault();
        } else if (key === 'Enter') {
            if (row) this.choose(row.option, event);
            else if (adds && this.text().trim()) this.add([this.text()], event);
            else if (!open) {
                // Before the form is sent.
                this.enforce(event);

                return;
            }
            this.hide();
            if (!row) this.enforce(event);
            event.preventDefault();
        } else if (key === 'Escape') {
            if (!open) return;
            // Not also a dialog that the field is in.
            event.stopPropagation();
            event.preventDefault();
            this.hide();
        } else if (key === 'Tab') {
            if (row) this.choose(row.option, event);
            else if (adds && this.addOnTab && this.add([this.text()], event)) event.preventDefault();
            this.hide();
        } else if (key === 'Backspace') {
            if (this.chips.length && !this.text() && !this.readonly) this.remove(event, this.chips.length - 1);
        } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
            this.onCaretKey(event);
        }
    }

    /** Shows the suggestions again, or asks for them. */
    private reopen(event: Event): boolean {
        if (this.dropdown) this.ask(event);
        else if (this.typeahead && this.rows().length && this.query === this.text()) this.show();
        else if (this.completeOnFocus) this.search(event, this.text());
        else return false;

        return true;
    }

    private onCaretKey(event: KeyboardEvent): void {
        const { key, shiftKey } = event;
        const field = this.input()!.nativeElement;
        const last = this.chipButtons().at(-1)?.nativeElement;

        // The caret goes: the letters are what is used again.
        this.marked.set(-1);
        if (key === 'Home' || key === 'End') {
            const { value, selectionStart } = field;
            const [from, to] = shiftKey ? [0, value.length] : key === 'Home' ? [0, 0] : [value.length, value.length];

            // On a Mac these keys scroll. A field of some types has no caret to ask for.
            if (selectionStart === null) return;
            field.setSelectionRange(from, to);
            event.preventDefault();
        } else if (last && !field.value && key === (isRTL(this.el.nativeElement) ? 'ArrowRight' : 'ArrowLeft')) {
            last.focus();
            event.preventDefault();
        }
    }

    protected onChipKeyDown(event: KeyboardEvent, index: number): void {
        const { key } = event;
        const buttons = this.chipButtons();
        const [back, on] = isRTL(this.el.nativeElement) ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];

        if (key === back) {
            buttons[Math.max(0, index - 1)].nativeElement.focus();
        } else if (key === on) {
            (buttons[index + 1] ?? this.input()!).nativeElement.focus();
        } else if (key === 'Backspace' || key === 'Delete') {
            this.remove(event, index);
        } else {
            // A letter is typed into the field.
            if (key !== ' ' && isPrintableCharacter(key) && !event.metaKey && !event.ctrlKey) this.focus();

            return;
        }
        event.preventDefault();
    }

    protected getPTOptions({ option, at }: AutoCompleteRow, key: string) {
        return this.ptm(key, { context: { option, index: at, selected: this.isSelected(option), focused: this.marked() === at, disabled: this.isDisabled(option) } });
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: unknown, setModelValue: (value: unknown) => void): void {
        const model = this.resolve(value);

        setModelValue(model);
        this.write(this.multiple ? '' : this.labelOf(model));
        this.cd.markForCheck();
    }

    onDestroy(): void {
        clearTimeout(this.timer);
    }
}

@NgModule({
    imports: [AutoComplete, SharedModule],
    exports: [AutoComplete, SharedModule]
})
export class AutoCompleteModule {}
