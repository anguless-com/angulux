import { NgTemplateOutlet } from '@angular/common';
import { afterRenderEffect, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, forwardRef, inject, Input, input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, viewChildren, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { MotionOptions } from '@anguless/angulux-motion';
import { equals, isPrintableCharacter, isRTL, resolveFieldData, uuid } from '@anguless/angulux-utils';
import { MenuItem, OverlayOptions, SharedModule, ɵisUsable, ɵMenuNavigation, ɵMenuNode } from '@anguless/angulux/api';
import { AutoFocus } from '@anguless/angulux/autofocus';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind } from '@anguless/angulux/bind';
import { ɵnestedPosition, ɵstyleOf, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { Fluid } from '@anguless/angulux/fluid';
import { AngleRightIcon } from '@anguless/angulux/icons/angleright';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { SpinnerIcon } from '@anguless/angulux/icons/spinner';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { Overlay } from '@anguless/angulux/overlay';
import { Ripple } from '@anguless/angulux/ripple';
import type {
    CascadeSelectBeforeHideEvent,
    CascadeSelectBeforeShowEvent,
    CascadeSelectChangeEvent,
    CascadeSelectHideEvent,
    CascadeSelectOptionTemplateContext,
    CascadeSelectPassThrough,
    CascadeSelectShowEvent,
    CascadeSelectValueTemplateContext
} from '@anguless/angulux/types/cascadeselect';
import { CascadeSelectStyle } from './style/cascadeselectstyle';

export const CASCADESELECT_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CascadeSelect),
    multi: true
};

/**
 * CascadeSelect is a field for one of many options that are in groups, such as a city of a country.
 * Each group opens beside the one it is in.
 * @group Components
 */
@Component({
    selector: 'agl-cascadeSelect, agl-cascadeselect, agl-cascade-select',
    imports: [NgTemplateOutlet, AngleRightIcon, AutoFocus, Bind, ChevronDownIcon, Overlay, Ripple, SpinnerIcon, TimesIcon],
    template: `
        <ng-template #options let-nodes>
            @for (node of nodes; track node.id) {
                <!-- The option is its line: the list it opens is not part of its name. -->
                <li role="none" [class]="cx('option', { node })" [aglBind]="getPTOptions(node, 'option')">
                    <div
                        aglRipple
                        [attr.id]="node.id"
                        [class]="cx('optionContent')"
                        role="treeitem"
                        [attr.aria-label]="node.name"
                        [attr.aria-level]="node.level + 1"
                        [attr.aria-setsize]="nodes.length"
                        [attr.aria-posinset]="node.index + 1"
                        [attr.aria-selected]="node.children.length ? null : node === selected()"
                        [attr.aria-expanded]="node.children.length ? menu.isOpen(node) : null"
                        [attr.aria-owns]="node.children.length && menu.isOpen(node) ? node.id + '_group' : null"
                        [attr.aria-disabled]="node.item.disabled || null"
                        [aglBind]="getPTOptions(node, 'optionContent')"
                    >
                        @if (optionTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: node.item['option'], level: node.level }" />
                        } @else {
                            <span [class]="cx('optionText')" [aglBind]="getPTOptions(node, 'optionText')">{{ node.item.label }}</span>
                        }
                        @if (node.children.length) {
                            <span [class]="cx('groupIcon')" aria-hidden="true" [aglBind]="getPTOptions(node, 'groupIcon')">
                                @if (groupIconTemplate(); as template) {
                                    <ng-container *ngTemplateOutlet="template" />
                                } @else {
                                    <svg data-p-icon="angle-right" />
                                }
                            </span>
                        }
                    </div>
                    @if (node.children.length && menu.isOpen(node)) {
                        <ul #submenu [attr.id]="node.id + '_group'" role="group" [class]="cx('optionList')" [attr.data-level]="node.level + 1" [aglBind]="ptm('optionList')">
                            <ng-container *ngTemplateOutlet="options; context: { $implicit: node.children }" />
                        </ul>
                    }
                </li>
            }
        </ng-template>
        <div class="p-hidden-accessible" [aglBind]="ptm('hiddenInputWrapper')">
            <input
                #input
                readonly
                type="text"
                role="combobox"
                [value]="selected()?.item?.label ?? ''"
                [attr.name]="name()"
                [attr.aria-required]="$required() || null"
                [attr.aria-invalid]="$invalid() || null"
                [attr.disabled]="$disabled() ? '' : null"
                [attr.placeholder]="placeholder"
                [attr.tabindex]="$disabled() ? -1 : tabindex"
                [attr.id]="inputId"
                [attr.aria-label]="ariaLabel || inputLabel"
                [attr.aria-labelledby]="ariaLabelledBy"
                aria-haspopup="tree"
                [attr.aria-expanded]="open()"
                [attr.aria-controls]="open() ? id + '_tree' : null"
                [attr.aria-activedescendant]="open() ? menu.active()?.id : null"
                (focus)="onInputFocus($event)"
                (blur)="onInputBlur($event)"
                (keydown)="onKeyDown($event)"
                [aglAutoFocus]="autofocus"
                [aglBind]="ptm('hiddenInput')"
            />
        </div>
        <span [class]="cx('label')" aria-hidden="true" [attr.aria-disabled]="$disabled() || null" [aglBind]="ptm('label')">
            @if (valueTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { $implicit: modelValue(), placeholder: placeholder }" />
            } @else {
                {{ label() || placeholder || '&nbsp;' }}
            }
        </span>
        @if (showClear && $filled() && !$disabled() && !loading) {
            <button #clearButton type="button" tabindex="-1" [class]="cx('clearIcon')" [attr.aria-label]="config.translation.clear" [aglBind]="ptm('clearIcon')">
                @if (clearIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="times" aria-hidden="true" />
                }
            </button>
        }
        <div [class]="cx('dropdown')" aria-hidden="true" [aglBind]="ptm('dropdown')">
            @if (loading) {
                @if (loadingIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else if (loadingIcon) {
                    <span [class]="cn(cx('loadingIcon'), 'pi-spin', loadingIcon)" [aglBind]="ptm('loadingIcon')"></span>
                } @else {
                    <svg data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" [aglBind]="ptm('loadingIcon')" />
                }
            } @else if (triggerIconTemplate(); as template) {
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
            (onBeforeShow)="onBeforeShow.emit($event)"
            (onShow)="onShow.emit($event)"
            (onBeforeHide)="onBeforeHide.emit($event)"
            (onHide)="hide()"
            (onAfterLeave)="onAfterLeave()"
        >
            <ng-template #content>
                <div [class]="cn(cx('overlay'), panelStyleClass)" [style]="panelStyle" [aglBind]="ptm('overlay')">
                    <ng-container *ngTemplateOutlet="headerTemplate() ?? null" />
                    <div [class]="cx('listContainer')" [aglBind]="ptm('listContainer')">
                        @if (menu.roots().length) {
                            <ul
                                role="tree"
                                tabindex="-1"
                                [attr.id]="id + '_tree'"
                                [attr.aria-label]="config.translation.aria?.listLabel"
                                [class]="cx('list')"
                                (mousedown)="$event.preventDefault()"
                                (click)="onListClick($event)"
                                (keydown)="onKeyDown($event)"
                                (pointerover)="onPointerOver($event)"
                                [aglBind]="ptm('list')"
                            >
                                <ng-container *ngTemplateOutlet="options; context: { $implicit: menu.roots() }" />
                            </ul>
                        } @else {
                            <div [class]="cx('emptyMessage')">{{ emptyMessage || config.translation.emptyMessage }}</div>
                        }
                    </div>
                    <span role="status" aria-live="polite" class="p-hidden-accessible" [aglBind]="ptm('selectedMessageText')">{{ status }}</span>
                    <ng-container *ngTemplateOutlet="footerTemplate() ?? null" />
                </div>
            </ng-template>
        </agl-overlay>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [CASCADESELECT_VALUE_ACCESSOR, CascadeSelectStyle, { provide: PARENT_INSTANCE, useExisting: CascadeSelect }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(click)': 'onHostClick($event)'
    },
    hostDirectives: [Bind]
})
export class CascadeSelect extends BaseEditableHolder<CascadeSelectPassThrough> {
    componentName = 'CascadeSelect';

    _componentStyle = inject(CascadeSelectStyle);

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
     * What a screen reader is told of the options when they open; `{0}` is how many there are.
     * @group Props
     */
    @Input() searchMessage: string | undefined;
    /**
     * Text in place of the options when there are none.
     * @group Props
     */
    @Input() emptyMessage: string | undefined;
    /**
     * What a screen reader is told of the value; `{0}` is how many options are chosen.
     * @group Props
     */
    @Input() selectionMessage: string | undefined;
    /**
     * What a screen reader is told when there are no options.
     * @group Props
     */
    @Input() emptySearchMessage: string | undefined;
    /**
     * What a screen reader is told when nothing is chosen.
     * @group Props
     */
    @Input() emptySelectionMessage: string | undefined;
    /**
     * Language of the options, for finding one by typing.
     * @group Props
     */
    @Input() searchLocale: string | undefined;
    /**
     * Field of an option that says whether it is out of use, or a function that does.
     * @group Props
     */
    @Input() optionDisabled: string | ((option: never) => boolean) | undefined;
    /**
     * Whether an option is marked, and a group opens, as the pointer goes over it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) focusOnHover: boolean = true;
    /**
     * Whether an option is chosen as soon as the arrow keys come to it.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) selectOnFocus: boolean = false;
    /**
     * Whether the first option is marked when the options open.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoOptionFocus: boolean = false;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * The options, and groups of them.
     * @group Props
     */
    @Input() options: unknown[] | string | undefined;
    /**
     * Field of an option with its text, or a function that gives it.
     * @group Props
     */
    @Input() optionLabel: string | ((option: never) => string) | undefined;
    /**
     * Field of an option with its value, or a function that gives it. Without it the value is the option.
     * @group Props
     */
    @Input() optionValue: string | ((option: never) => unknown) | undefined;
    /**
     * Field of a group with its text, or a function that gives it.
     * @group Props
     */
    @Input() optionGroupLabel: string | ((group: never) => string) | undefined;
    /**
     * Field of a group with what is in it: one for all levels, or one for each.
     * @group Props
     */
    @Input() optionGroupChildren: string[] | string | undefined | null;
    /**
     * Text in place of the value while there is none.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * The value, without a form.
     * @group Props
     */
    @Input() value: unknown;
    /**
     * Field that tells options apart, when the values are objects.
     * @group Props
     */
    @Input() dataKey: string | undefined;
    /**
     * Id of the field, for a label.
     * @group Props
     */
    @Input() inputId: string | undefined;
    /**
     * Place of the field in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined = 0;
    /**
     * Id of the element that names the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * What the field is called for a screen reader. `ariaLabel` is the same.
     * @group Props
     */
    @Input() inputLabel: string | undefined;
    /**
     * What the field is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Whether a button to take the value out is shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showClear: boolean = false;
    /**
     * Style class of the panel.
     * @group Props
     */
    @Input() panelStyleClass: string | undefined;
    /**
     * Inline style of the panel.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) panelStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Options of the panel.
     * @group Props
     */
    @Input() overlayOptions: OverlayOptions | undefined;
    /**
     * Whether the field gets the focus when it is shown.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autofocus: boolean | undefined;
    /**
     * Whether the options are still to come: the field cannot be opened.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) loading: boolean | undefined = false;
    /**
     * Icon in place of the arrow while they are.
     * @group Props
     */
    @Input() loadingIcon: string | undefined;
    /**
     * Width of the screen up to which groups open under their option and not beside it.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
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
     * Emits when an option is chosen, or the value is taken out.
     * @param {CascadeSelectChangeEvent} event - The value.
     * @group Emits
     */
    @Output() onChange: EventEmitter<CascadeSelectChangeEvent> = new EventEmitter<CascadeSelectChangeEvent>();
    /**
     * Emits when a group opens or closes.
     * @param {CascadeSelectChangeEvent} event - The group.
     * @group Emits
     */
    @Output() onGroupChange: EventEmitter<CascadeSelectChangeEvent> = new EventEmitter<CascadeSelectChangeEvent>();
    /**
     * Emits when the options are shown.
     * @param {CascadeSelectShowEvent} event - The panel.
     * @group Emits
     */
    @Output() onShow: EventEmitter<CascadeSelectShowEvent> = new EventEmitter<CascadeSelectShowEvent>();
    /**
     * Emits when the options are hidden.
     * @param {CascadeSelectHideEvent} event - The panel.
     * @group Emits
     */
    @Output() onHide: EventEmitter<CascadeSelectHideEvent> = new EventEmitter<CascadeSelectHideEvent>();
    /**
     * Emits when the value is taken out with the button.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onClear: EventEmitter<Event | undefined> = new EventEmitter<Event | undefined>();
    /**
     * Emits before the options are shown.
     * @param {CascadeSelectBeforeShowEvent} event - The panel.
     * @group Emits
     */
    @Output() onBeforeShow: EventEmitter<CascadeSelectBeforeShowEvent> = new EventEmitter<CascadeSelectBeforeShowEvent>();
    /**
     * Emits before the options are hidden.
     * @param {CascadeSelectBeforeHideEvent} event - The panel.
     * @group Emits
     */
    @Output() onBeforeHide: EventEmitter<CascadeSelectBeforeHideEvent> = new EventEmitter<CascadeSelectBeforeHideEvent>();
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
     * What is shown of the value.
     * @group Templates
     */
    valueTemplate = contentChild<TemplateRef<CascadeSelectValueTemplateContext>>('value', { descendants: false });
    /**
     * Content of an option.
     * @group Templates
     */
    optionTemplate = contentChild<TemplateRef<CascadeSelectOptionTemplateContext>>('option', { descendants: false });
    /**
     * Content over the options.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content under the options.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Icon of the arrow.
     * @group Templates
     */
    triggerIconTemplate = contentChild<TemplateRef<void>>('triggericon', { descendants: false });
    /**
     * Icon in place of the arrow while the options are still to come.
     * @group Templates
     */
    loadingIconTemplate = contentChild<TemplateRef<void>>('loadingicon', { descendants: false });
    /**
     * Icon of a group.
     * @group Templates
     */
    groupIconTemplate = contentChild<TemplateRef<void>>('optiongroupicon', { descendants: false });
    /**
     * Icon of the button that takes the value out.
     * @group Templates
     */
    clearIconTemplate = contentChild<TemplateRef<void>>('clearicon', { descendants: false });

    readonly open = signal(false);

    protected readonly menu = new ɵMenuNavigation();

    /** The option of the value. */
    protected readonly selected = computed(() => {
        const value = this.modelValue();
        const key = this.optionValue ? undefined : this.dataKey;
        const find = (nodes: ɵMenuNode[]): ɵMenuNode | undefined => {
            for (const node of nodes) {
                const found = node.children.length ? find(node.children) : equals(value, this.valueOf(node), key) ? node : undefined;

                if (found) return found;
            }

            return undefined;
        };

        return value === null || value === undefined || value === '' ? undefined : find(this.menu.roots());
    });

    protected readonly label = computed(() => this.selected()?.item.label);

    protected readonly $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    protected readonly $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    private readonly parentFluid = inject(Fluid, { optional: true, host: true, skipSelf: true });

    protected readonly focused = signal(false);

    private readonly narrow = signal(false);

    private readonly tooTall = signal(false);

    /** Groups are under their options: there is no room beside them. */
    protected readonly inList = computed(() => this.narrow() || this.tooTall());

    private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

    private readonly clearButton = viewChild<ElementRef<HTMLElement>>('clearButton');

    private readonly overlay = viewChild.required(Overlay);

    private readonly submenus = viewChildren<ElementRef<HTMLElement>>('submenu');

    constructor() {
        super();
        afterRenderEffect(() => {
            const inList = this.inList();

            for (const { nativeElement: submenu } of this.submenus()) {
                if (inList) submenu.removeAttribute('style');
                // Taller than the screen, it can only be scrolled to in the list.
                else if (ɵnestedPosition(submenu, Number(submenu.dataset['level']))) this.tooTall.set(true);
            }
            this.document.getElementById((this.open() && this.menu.active()?.id) || '')?.scrollIntoView({ block: 'nearest' });
        });
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
        this.load();
    }

    onChanges(changes: SimpleChanges): void {
        if (changes['value']) this.writeModelValue(this.value);
        if (this.id && ['options', 'optionLabel', 'optionGroupLabel', 'optionGroupChildren', 'optionDisabled'].some((name) => changes[name])) this.load();
    }

    private load(): void {
        const item = (option: unknown, level: number): MenuItem => {
            const { optionGroupChildren: names } = this;
            const items: unknown = resolveFieldData(option, Array.isArray(names) ? names[level] : names);
            const group = Array.isArray(items) && items.length > 0;
            const label = (group && this.optionGroupLabel) || this.optionLabel;

            return {
                option,
                label: String((label ? resolveFieldData(option, label) : option) ?? ''),
                disabled: !!this.optionDisabled && !!resolveFieldData(option, this.optionDisabled),
                items: group ? items.map((option) => item(option, level + 1)) : undefined
            };
        };

        this.menu.load(
            Array.isArray(this.options) ? this.options.map((option) => item(option, 0)) : [],
            this.id
        );
    }

    private valueOf({ item }: ɵMenuNode): unknown {
        return this.optionValue ? resolveFieldData(item['option'], this.optionValue) : item['option'];
    }

    get overlayVisible(): boolean {
        return this.open();
    }

    get hasFluid(): boolean {
        return this.fluid() ?? !!this.parentFluid;
    }

    /** What a screen reader is told in the panel. */
    protected get status(): string {
        const { translation } = this.config;
        const count = this.menu.roots().length;
        const chosen = this.selected() ? (this.selectionMessage || translation.selectionMessage)?.replace('{0}', '1') : this.emptySelectionMessage || translation.emptySelectionMessage;
        const found = count ? (this.searchMessage || translation.searchMessage)?.replace('{0}', String(count)) : this.emptySearchMessage || translation.emptySearchMessage;

        return this.open() ? `${found ?? ''} ${chosen ?? ''}`.trim() : '';
    }

    /**
     * Shows the options.
     * @group Method
     */
    show(): void {
        if (this.open() || this.$disabled() || this.loading) return;

        const { menu } = this;
        const selected = this.selected();

        this.narrow.set(!!this.document.defaultView?.matchMedia?.(`(max-width: ${this.breakpoint})`).matches);
        this.tooTall.set(false);
        menu.close();
        menu.active.set(selected ?? null);
        menu.open.set(selected?.parent ?? null);
        if (!selected && this.autoOptionFocus) menu.move(-Infinity);
        this.open.set(true);
    }

    /**
     * Hides the options.
     * @group Method
     */
    hide(): void {
        if (!this.open()) return;
        this.open.set(false);
        this.onHide.emit({ overlay: this.overlay().overlayEl, target: this.el.nativeElement });
    }

    protected onAfterLeave(): void {
        if (!this.open()) this.menu.close();
    }

    /**
     * Takes the value out.
     * @param {Event} event - Browser event.
     * @group Method
     */
    clear(event?: Event): void {
        this.update(null, event);
        this.menu.close();
        this.onClear.emit(event);
    }

    private update(value: unknown, originalEvent?: Event): void {
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ originalEvent, value });
    }

    protected onHostClick(event: MouseEvent): void {
        // As it was when the click began: what was clicked may be gone by now.
        const path = event.composedPath();

        if (this.$disabled() || this.loading || path.includes(this.overlay().el.nativeElement)) return;
        this.input().nativeElement.focus({ preventScroll: true });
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
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    protected onListClick(event: MouseEvent): void {
        const node = this.menu.at(event.target);

        if (node && ɵisUsable(node)) this.choose(node, event);
    }

    private choose(node: ɵMenuNode, event: Event): void {
        const { menu } = this;

        menu.active.set(node);
        if (node.children.length) {
            menu.open.set(menu.isOpen(node) ? node.parent : node);
            this.onGroupChange.emit({ originalEvent: event, value: node.item['option'] });
        } else {
            if (node !== this.selected()) this.update(this.valueOf(node), event);
            this.hide();
        }
    }

    protected onPointerOver(event: PointerEvent): void {
        const node = this.menu.at(event.target);

        if (!node || !this.focusOnHover || !ɵisUsable(node)) return;
        ɵwhenPointerMoves(event, () => {
            if (this.menu.active() === node) return;
            this.menu.active.set(node);
            if (!this.inList()) this.menu.open.set(node.children.length ? node : node.parent);
        });
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { menu } = this;
        const { key } = event;
        const letter = isPrintableCharacter(key) && !event.metaKey && !event.ctrlKey && !event.altKey;

        if (this.$disabled() || this.loading) return;
        if (!this.open()) {
            if (key === 'Backspace' && this.showClear && this.$filled()) this.clear(event);
            else if (['ArrowDown', 'ArrowUp', 'Enter', 'NumpadEnter'].includes(key) || letter) {
                this.show();
                if (letter && key !== ' ') menu.search(key, undefined, this.searchLocale);
                else if (!menu.active()) menu.move(key === 'ArrowUp' ? Infinity : -Infinity);
                event.preventDefault();
            }

            return;
        }

        const active = menu.active();
        const [open, close] = isRTL(this.el.nativeElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

        if (key === 'Tab') {
            this.hide();

            return;
        }
        if (key === 'Escape') {
            // Not also a dialog that the field is in.
            event.stopPropagation();
            this.hide();
        } else if (key === 'Enter' || (key === ' ' && active)) {
            if (active?.children.length) menu.enter(active);
            else if (active && !event.repeat) this.choose(active, event);
        } else {
            if (key === 'ArrowDown') menu.move(1);
            else if (key === 'ArrowUp') menu.move(-1);
            else if (key === 'Home') menu.move(-Infinity);
            else if (key === 'End') menu.move(Infinity);
            else if (key === open) active?.children.length && menu.enter(active);
            else if (key === close) menu.leave();
            else if (letter) menu.search(key, undefined, this.searchLocale);
            else return;

            const to = menu.active();

            if (this.selectOnFocus && to && to !== active && !to.children.length) this.update(this.valueOf(to), event);
        }
        event.preventDefault();
    }

    protected getPTOptions(node: ɵMenuNode, key: string) {
        return this.ptm(key, {
            context: { option: node.item['option'], index: node.index, level: node.level, optionGroup: node.children.length > 0, active: this.menu.isOpen(node), focused: this.menu.active() === node, selected: this.selected() === node, disabled: !!node.item.disabled }
        });
    }

    /**
     * Gives the focus to the field.
     * @group Method
     */
    focus(): void {
        this.input().nativeElement.focus();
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
        this.menu.destroy();
    }
}

@NgModule({
    imports: [CascadeSelect, SharedModule],
    exports: [CascadeSelect, SharedModule]
})
export class CascadeSelectModule {}
