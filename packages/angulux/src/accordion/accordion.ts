import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, EventEmitter, forwardRef, inject, InjectionToken, Input, input, model, NgModule, Output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { MotionOptions } from '@anguless/angulux-motion';
import { uuid } from '@anguless/angulux-utils';
import { BlockableUI, SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ChevronDownIcon, ChevronUpIcon } from '@anguless/angulux/icons';
import { MotionModule } from '@anguless/angulux/motion';
import { Ripple } from '@anguless/angulux/ripple';
import { AccordionContentPassThrough, AccordionHeaderPassThrough, AccordionPanelPassThrough, AccordionPassThrough } from '@anguless/angulux/types/accordion';
import { AccordionStyle } from './style/accordionstyle';

/**
 * Custom tab open event.
 * @see {@link onOpen}
 * @group Interface
 */
export interface AccordionTabOpenEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * The `value` of the panel.
     */
    index: string | number;
}

/**
 * Custom tab close event.
 * @see {@link onClose}
 * @extends {AccordionTabOpenEvent}
 * @group Interface
 */
export interface AccordionTabCloseEvent extends AccordionTabOpenEvent {}

/**
 * Toggle icon template context.
 * @group Interface
 */
export interface AccordionToggleIconTemplateContext {
    /**
     * Represents the active status of the panel.
     */
    active: boolean;
}
const ACCORDION_PANEL_INSTANCE = new InjectionToken<AccordionPanel>('ACCORDION_PANEL_INSTANCE');
const ACCORDION_HEADER_INSTANCE = new InjectionToken<AccordionHeader>('ACCORDION_HEADER_INSTANCE');
const ACCORDION_CONTENT_INSTANCE = new InjectionToken<AccordionContent>('ACCORDION_CONTENT_INSTANCE');
const ACCORDION_INSTANCE = new InjectionToken<Accordion>('ACCORDION_INSTANCE');

/** The id of a part of a panel. A value may be any text, and an id with a space in it is two ids to `aria-controls`. */
const partId = (accordion: Accordion, part: string, value: string | number) => `${accordion.id()}_${part}_${String(value).replace(/\s/g, (space) => '_' + space.charCodeAt(0).toString(16))}`;

/**
 * AccordionPanel is one panel of an Accordion: a header and its content.
 * @group Components
 */
@Component({
    selector: 'agl-accordion-panel, agl-accordionpanel',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("panel")',
        '[attr.data-p-disabled]': 'disabled()',
        '[attr.data-p-active]': 'active()'
    },
    hostDirectives: [Bind],
    providers: [AccordionStyle, { provide: ACCORDION_PANEL_INSTANCE, useExisting: AccordionPanel }, { provide: PARENT_INSTANCE, useExisting: AccordionPanel }]
})
export class AccordionPanel extends BaseComponent<AccordionPanelPassThrough> {
    $pcAccordionPanel: AccordionPanel | undefined = inject(ACCORDION_PANEL_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'AccordionPanel';

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('root'));
    }

    pcAccordion = inject(forwardRef(() => Accordion));
    /**
     * What the accordion's `value` holds while this panel is open. A panel without one opens and closes on its own name.
     * @defaultValue undefined
     * @group Props
     */
    value = model<undefined | null | string | number>(undefined);
    /**
     * Disables the panel: it keeps the state it is in.
     * @defaultValue false
     * @group Props
     */
    disabled = input(false, { transform: booleanAttribute });

    private ownKey = uuid('pn_id_');

    /** The value, or without one a name of its own: the panels of no value were all open, and none could be closed. */
    key = computed(() => this.value() ?? this.ownKey);

    active = computed(() => this.valueEquals(this.pcAccordion.value(), this.key()));

    valueEquals(currentValue: unknown, value: unknown): boolean {
        return this.pcAccordion.multiple() && Array.isArray(currentValue) ? currentValue.includes(value) : currentValue === value;
    }

    _componentStyle = inject(AccordionStyle);
}
/**
 * AccordionHeader is the button that opens and closes a panel of an Accordion.
 * @group Components
 */
@Component({
    selector: 'agl-accordion-header, agl-accordionheader',
    imports: [NgTemplateOutlet, ChevronDownIcon, ChevronUpIcon, BindModule],
    template: `
        <ng-content />
        @if (toggleIconTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: { active: active() }" />
        } @else if (icon(); as icon) {
            <span [class]="cn(cx('toggleicon'), icon)" aria-hidden="true" [aglBind]="ptm('toggleicon')"></span>
        } @else if (active()) {
            <svg data-p-icon="chevron-up" [class]="cx('toggleicon')" [aglBind]="ptm('toggleicon')" aria-hidden="true" />
        } @else {
            <svg data-p-icon="chevron-down" [class]="cx('toggleicon')" [aglBind]="ptm('toggleicon')" aria-hidden="true" />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('header')",
        '[attr.id]': 'id()',
        '[attr.aria-expanded]': 'active()',
        '[attr.aria-controls]': 'ariaControls()',
        '[attr.aria-disabled]': 'disabled()',
        role: 'button',
        '[attr.tabindex]': 'disabled() ? -1 : 0',
        '[attr.data-p-active]': 'active()',
        '[attr.data-p-disabled]': 'disabled()',
        '[style.user-select]': '"none"',
        '[attr.data-p]': 'dataP',
        '(mousedown)': 'onMouseDown()',
        '(click)': 'onClick($event)',
        '(focus)': 'onFocus($event)',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Ripple, Bind],
    providers: [AccordionStyle, { provide: ACCORDION_HEADER_INSTANCE, useExisting: AccordionHeader }, { provide: PARENT_INSTANCE, useExisting: AccordionHeader }]
})
export class AccordionHeader extends BaseComponent<AccordionHeaderPassThrough> {
    $pcAccordionHeader: AccordionHeader | undefined = inject(ACCORDION_HEADER_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'AccordionHeader';

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('root'));
    }

    pcAccordion = inject(forwardRef(() => Accordion));

    pcAccordionPanel = inject(forwardRef(() => AccordionPanel));

    id = computed(() => partId(this.pcAccordion, 'accordionheader', this.pcAccordionPanel.key()));

    active = computed(() => this.pcAccordionPanel.active());

    disabled = computed(() => this.pcAccordionPanel.disabled());

    ariaControls = computed(() => partId(this.pcAccordion, 'accordioncontent', this.pcAccordionPanel.key()));
    /**
     * Toggle icon template.
     * @type {TemplateRef<AccordionToggleIconTemplateContext>} context - Context of the template
     * @example
     * ```html
     * <ng-template #toggleicon let-active="active"> </ng-template>
     * ```
     * @see {@link AccordionToggleIconTemplateContext}
     * @group Templates
     */
    toggleIconTemplate = contentChild<TemplateRef<AccordionToggleIconTemplateContext>>('toggleicon');

    protected icon() {
        return this.active() ? this.pcAccordion.collapseIcon() : this.pcAccordion.expandIcon();
    }

    /** With `selectOnFocus` the press opens the panel before its click comes, and the click closed it again. */
    private openedByPress = false;

    onMouseDown() {
        this.openedByPress = this.pcAccordion.selectOnFocus() && !this.active();
    }

    onClick(event: MouseEvent) {
        const opened = this.openedByPress && this.active();

        this.openedByPress = false;

        // A button or a link in the header has its own work to do.
        if (!opened && (event.target as Element).closest('a, button, input, select, textarea, label, [role="button"], [tabindex]') === this.el.nativeElement) {
            this.toggle(event);
        }
    }

    onFocus(event: FocusEvent) {
        if (this.pcAccordion.selectOnFocus() && !this.active()) {
            this.toggle(event);
        }
    }

    onKeydown(event: KeyboardEvent) {
        // The key of a control in the header is that control's, and with a modifier the browser's.
        if (event.target !== this.el.nativeElement || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }

        switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp':
            case 'Home':
            case 'End':
                this.pcAccordion.moveFocus(this.el.nativeElement, event.key);
                break;

            case 'Enter':
            case ' ':
                // Held down, the key opened and closed the panel for as long as it was.
                if (!event.repeat) this.toggle(event);
                break;

            default:
                return;
        }

        event.preventDefault();
    }

    _componentStyle = inject(AccordionStyle);

    /** Opens the panel or closes it, and says so. */
    private toggle(event: Event) {
        if (this.disabled()) {
            return;
        }

        const index = this.pcAccordionPanel.key();

        this.pcAccordion.updateValue(index);
        (this.active() ? this.pcAccordion.onOpen : this.pcAccordion.onClose).emit({ originalEvent: event, index });
    }

    get dataP() {
        return this.cn({
            active: this.active()
        });
    }
}

/**
 * AccordionContent is what a panel of an Accordion shows while it is open.
 * @group Components
 */
@Component({
    selector: 'agl-accordion-content, agl-accordioncontent',
    imports: [BindModule, MotionModule],
    template: `
        <agl-motion [visible]="active()" name="p-collapsible" hideStrategy="visibility" [mountOnEnter]="false" [unmountOnLeave]="false" [options]="computedMotionOptions()">
            <div [aglBind]="ptm('contentWrapper', ptParams())" [class]="cx('contentWrapper')">
                <div [aglBind]="ptm('content', ptParams())" [class]="cx('content')">
                    <ng-content />
                </div>
            </div>
        </agl-motion>
    `,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("contentContainer")',
        '[attr.id]': 'id()',
        role: 'region',
        '[attr.data-p-active]': 'active()',
        '[attr.aria-labelledby]': 'ariaLabelledby()'
    },
    hostDirectives: [Bind],
    providers: [AccordionStyle, { provide: ACCORDION_CONTENT_INSTANCE, useExisting: AccordionContent }, { provide: PARENT_INSTANCE, useExisting: AccordionContent }]
})
export class AccordionContent extends BaseComponent<AccordionContentPassThrough> {
    $pcAccordionContent: AccordionContent | undefined = inject(ACCORDION_CONTENT_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'AccordionContent';

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('root'));
    }

    pcAccordion = inject(forwardRef(() => Accordion));

    pcAccordionPanel = inject(forwardRef(() => AccordionPanel));

    active = computed(() => this.pcAccordionPanel.active());

    ariaLabelledby = computed(() => partId(this.pcAccordion, 'accordionheader', this.pcAccordionPanel.key()));

    id = computed(() => partId(this.pcAccordion, 'accordioncontent', this.pcAccordionPanel.key()));

    _componentStyle = inject(AccordionStyle);

    ptParams = computed(() => ({ context: this.active() }));

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion', this.ptParams()),
            ...this.pcAccordion.computedMotionOptions()
        };
    });
}

/**
 * Accordion stacks panels of content, each under a header that opens and closes it.
 *
 * Keyboard: Enter or Space on a header opens its panel and closes it. ArrowDown and ArrowUp go from
 * one header to the next, round the ends, and Home and End to the first and the last. The keys of
 * what is inside a panel, or of a button in a header, are left to it.
 *
 * A screen reader lists the headers among the headings of the page where each is in one:
 * `<h3><agl-accordion-header>…</agl-accordion-header></h3>`. It looks the same.
 * @group Components
 */
@Component({
    selector: 'agl-accordion',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind],
    providers: [AccordionStyle, { provide: ACCORDION_INSTANCE, useExisting: Accordion }, { provide: PARENT_INSTANCE, useExisting: Accordion }]
})
export class Accordion extends BaseComponent<AccordionPassThrough> implements BlockableUI {
    componentName = 'Accordion';

    $pcAccordion: Accordion | undefined = inject(ACCORDION_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('root'));
    }

    /**
     * The `value` of the open panel, or with `multiple` an array of them.
     * @defaultValue undefined
     * @group Props
     */
    value = model<undefined | null | string | number | string[] | number[]>(undefined);
    /**
     * When enabled, more than one panel can be open at a time.
     * @defaultValue false
     * @group Props
     */
    multiple = input(false, { transform: booleanAttribute });
    /**
     * Class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @defaultValue undefined
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Class of the icon of a closed panel, in place of an arrow down.
     * @defaultValue undefined
     * @group Props
     */
    expandIcon = input<string | undefined>();
    /**
     * Class of the icon of an open panel, in place of an arrow up.
     * @defaultValue undefined
     * @group Props
     */
    collapseIcon = input<string | undefined>();
    /**
     * When enabled, a panel opens as its header takes focus.
     * @defaultValue false
     * @group Props
     */
    selectOnFocus = input(false, { transform: booleanAttribute });
    /**
     * Transition options of the animation. They have no effect.
     * @deprecated since v21.0.0, use `motionOptions` instead.
     * @defaultValue 400ms cubic-bezier(0.86, 0, 0.07, 1)
     * @group Props
     */
    @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)';

    /**
     * The motion options.
     * @defaultValue undefined
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });

    /**
     * Callback to invoke when a panel is closed from its header, with the pointer or a key.
     * @param {AccordionTabCloseEvent} event - Custom tab close event.
     * @group Emits
     */
    @Output() onClose: EventEmitter<AccordionTabCloseEvent> = new EventEmitter();
    /**
     * Callback to invoke when a panel is opened from its header, with the pointer, a key, or focus.
     * @param {AccordionTabOpenEvent} event - Custom tab open event.
     * @group Emits
     */
    @Output() onOpen: EventEmitter<AccordionTabOpenEvent> = new EventEmitter();

    id = signal(uuid('pn_id_'));

    _componentStyle = inject(AccordionStyle);

    /** Takes focus from one header to another that is not disabled, round the ends. */
    moveFocus(from: HTMLElement, key: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End') {
        const root: HTMLElement = this.el.nativeElement;
        const headers = Array.from(root.querySelectorAll<HTMLElement>('[data-pc-name="accordionheader"]')).filter((header) => header.tabIndex >= 0 && header.closest('[data-pc-name="accordion"]') === root);
        const at = headers.indexOf(from);
        const to = key === 'Home' ? 0 : key === 'End' ? -1 : key === 'ArrowDown' ? (at + 1) % headers.length : at - 1;

        headers.at(to)?.focus();
    }

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement;
    }

    /** Opens the panel of a value, or closes it if it is open. */
    updateValue(value: string | number) {
        const current = this.value();

        if (this.multiple()) {
            const open: (string | number)[] = Array.isArray(current) ? current : (current ?? '') === '' ? [] : [current as string | number];

            this.value.set((open.includes(value) ? open.filter((other) => other !== value) : [...open, value]) as string[] | number[]);
        } else {
            this.value.set(current === value ? undefined : value);
        }
    }
}

@NgModule({
    imports: [Accordion, SharedModule, AccordionPanel, AccordionHeader, AccordionContent, BindModule],
    exports: [Accordion, SharedModule, AccordionPanel, AccordionHeader, AccordionContent, BindModule]
})
export class AccordionModule {}
