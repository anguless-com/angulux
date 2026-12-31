import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, afterRenderEffect, booleanAttribute, Component, computed, contentChild, contentChildren, effect, forwardRef, inject, Injector, input, model, NgModule, signal, TemplateRef, untracked, ViewEncapsulation } from '@angular/core';
import { MotionOptions } from '@anguless/angulux-motion';
import { uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { MotionModule } from '@anguless/angulux/motion';
import { StepItemPassThrough, StepListPassThrough, StepPanelPassThrough, StepPanelsPassThrough, StepPassThrough, StepperPassThrough, StepperSeparatorPassThrough } from '@anguless/angulux/types/stepper';
import { StepperStyle } from './style/stepperstyle';

/**
 * Context of the `content` template of a step.
 * @group Interface
 */
export interface StepContentTemplateContext {
    /**
     * Goes to this step. Nothing happens while the step is disabled.
     */
    activateCallback: () => void;
    /**
     * The value of the step.
     */
    value: number | undefined;
    /**
     * Whether this is the step the reader is on.
     */
    active: boolean;
    /**
     * Whether the step cannot be chosen: it is disabled, or the stepper is linear.
     */
    disabled: boolean;
}

/**
 * Context of the `content` template of a panel.
 * @group Interface
 */
export interface StepPanelContentTemplateContext {
    /**
     * Goes to the step of a value.
     */
    activateCallback: (value: number) => void;
    /**
     * The value of the panel.
     */
    value: number | undefined;
    /**
     * Whether the panel is the one that is shown.
     */
    active: boolean;
}

/** The item a step or a panel stands in, unless that item belongs to a stepper around this one. */
function injectItem(stepper: Stepper): StepItem | undefined {
    const item = inject(StepItem, { optional: true });

    return item?.stepper === stepper ? item : undefined;
}

/**
 * StepList is the row of steps of a Stepper.
 * @group Components
 */
@Component({
    selector: 'agl-step-list',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        role: 'list',
        '[class]': 'cx("list")'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: StepList }],
    hostDirectives: [Bind]
})
export class StepList extends BaseComponent<StepListPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'StepList';

    steps = contentChildren<Step>(forwardRef(() => Step));

    _componentStyle = inject(StepperStyle);

    constructor() {
        super();
        // On a narrow screen the row scrolls, and the step the reader is on was outside it.
        afterRenderEffect(() => {
            const step = this.steps().find((step) => step.active());

            if (step) {
                const list: HTMLElement = this.el.nativeElement;
                const box = list.getBoundingClientRect();
                const { left, right } = step.el.nativeElement.getBoundingClientRect();

                list.scrollLeft += left < box.left ? left - box.left : Math.max(0, Math.min(right - box.right, left - box.left));
            }
        });
    }

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
}

/**
 * StepperSeparator is the line from one step to the next.
 * @group Components
 */
@Component({
    selector: 'agl-stepper-separator',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("separator")'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: StepperSeparator }],
    hostDirectives: [Bind]
})
export class StepperSeparator extends BaseComponent<StepperSeparatorPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'StepperSeparator';

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    _componentStyle = inject(StepperStyle);
}

/**
 * StepItem holds a step and its panel in a Stepper that goes down the page.
 * @group Components
 */
@Component({
    selector: 'agl-step-item',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        role: 'listitem',
        '[class]': 'cx("item")',
        '[attr.data-p-active]': 'isActive()'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: StepItem }],
    hostDirectives: [Bind]
})
export class StepItem extends BaseComponent<StepItemPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'StepItem';

    _componentStyle = inject(StepperStyle);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    stepper = inject(forwardRef(() => Stepper));
    /**
     * The value of the step and of the panel in this item.
     * @defaultValue undefined
     * @group Props
     */
    value = model<number | undefined>();

    isActive = computed(() => this.stepper.isStepActive(this.value()));
}

/**
 * Step is one step of a Stepper: a button with its number and its name.
 * @group Components
 */
@Component({
    selector: 'agl-step',
    imports: [NgTemplateOutlet, StepperSeparator, BindModule],
    template: `
        @if (contentTemplate(); as template) {
            <span [attr.id]="id()" [style.display]="'contents'"><ng-container *ngTemplateOutlet="template; context: { activateCallback: onStepClick.bind(this), value: key(), active: active(), disabled: isStepDisabled() }" /></span>
        } @else {
            <button
                type="button"
                [attr.id]="id()"
                [class]="cx('header')"
                [aglBind]="ptm('header')"
                [attr.aria-current]="active() ? 'step' : null"
                [attr.aria-expanded]="item ? active() : null"
                [attr.aria-controls]="ariaControls()"
                [disabled]="isStepDisabled()"
                (click)="onStepClick()"
            >
                <span [class]="cx('number')" [aglBind]="ptm('number')">{{ key() }}</span>
                <span [class]="cx('title')" [aglBind]="ptm('title')"><ng-content /></span>
            </button>
        }
        @if (isSeparatorVisible()) {
            <agl-stepper-separator />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("step")',
        '[attr.role]': 'item ? null : "listitem"',
        '[attr.aria-current]': 'contentTemplate() && active() ? "step" : null',
        '[attr.data-p-active]': 'active()',
        '[attr.data-p-disabled]': 'isStepDisabled()'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: Step }],
    hostDirectives: [Bind]
})
export class Step extends BaseComponent<StepPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'Step';

    stepper = inject(forwardRef(() => Stepper));

    protected item = injectItem(this.stepper);

    onAfterViewChecked() {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The value of the step, drawn as its number. In an `agl-step-item` the value of the item is used.
     * @defaultValue undefined
     * @group Props
     */
    value = model<number | undefined>();
    /**
     * Whether the step cannot be chosen. The step the reader is on is never disabled.
     * @defaultValue false
     * @group Props
     */
    disabled = input(false, { transform: booleanAttribute });

    /** The value of the item around it, or its own. */
    key = computed(() => this.item?.value() ?? this.value());

    active = computed(() => this.stepper.isStepActive(this.key()));

    isStepDisabled = computed(() => !this.active() && (this.stepper.linear() || this.disabled()));

    id = computed(() => `${this.stepper.id()}_step_${this.key()}`);

    ariaControls = computed(() => this.stepper.panel(this.key())?.id());

    isSeparatorVisible = computed(() => {
        const steps = this.item ? [] : (this.stepper.stepList()?.steps() ?? []);

        return steps.indexOf(this) < steps.length - 1;
    });
    /**
     * What to draw in place of the button with the number and the name.
     * @type {TemplateRef<StepContentTemplateContext>} context - Context of the template
     * @example
     * ```html
     * <ng-template #content let-activateCallback="activateCallback" let-active="active" let-disabled="disabled">
     *     <button type="button" [disabled]="disabled" (click)="activateCallback()">Cart</button>
     * </ng-template>
     * ```
     * @see {@link StepContentTemplateContext}
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<StepContentTemplateContext>>('content', { descendants: false });

    _componentStyle = inject(StepperStyle);

    onStepClick() {
        if (!this.isStepDisabled()) {
            this.stepper.updateValue(this.key());
        }
    }
}

/**
 * StepPanel is what a Stepper shows while the reader is on its step.
 * @group Components
 */
@Component({
    selector: 'agl-step-panel',
    imports: [NgTemplateOutlet, StepperSeparator, BindModule, MotionModule],
    template: `
        <agl-motion [visible]="active()" name="p-collapsible" [disabled]="!isVertical()" [options]="computedMotionOptions()" (onAfterEnter)="onShown()">
            <div [class]="cx('contentWrapper')" [aglBind]="ptm('contentWrapper')">
                @if (isSeparatorVisible()) {
                    <agl-stepper-separator />
                }
                <div [class]="cx('content')" [aglBind]="ptm('content')">
                    @if (contentTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { activateCallback: updateValue.bind(this), value: key(), active: active() }" />
                    } @else {
                        <ng-content />
                    }
                </div>
            </div>
        </agl-motion>
    `,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("panel")',
        '[attr.role]': 'active() ? "region" : null',
        '[attr.aria-labelledby]': 'active() ? ariaLabelledby() : null',
        '[attr.tabindex]': 'active() ? -1 : null',
        '[attr.id]': 'id()',
        '[attr.data-p-active]': 'active()'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: StepPanel }],
    hostDirectives: [Bind]
})
export class StepPanel extends BaseComponent<StepPanelPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'StepPanel';

    stepper = inject(forwardRef(() => Stepper));

    protected item = injectItem(this.stepper);

    onInit() {
        this.stepper.panels.update((panels) => [...panels, this]);
    }

    onDestroy() {
        this.stepper.panels.update((panels) => panels.filter((panel) => panel !== this));
    }

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The value of the step it belongs to. In an `agl-step-item` the value of the item is used.
     * @defaultValue undefined
     * @group Props
     */
    value = model<number | undefined>();

    /** The value of the item around it, or its own. */
    key = computed(() => this.item?.value() ?? this.value());

    active = computed(() => this.stepper.isStepActive(this.key()));

    ariaLabelledby = computed(() => `${this.stepper.id()}_step_${this.key()}`);

    id = computed(() => `${this.stepper.id()}_steppanel_${this.key()}`);

    isVertical = computed(() => !!this.item);

    isSeparatorVisible = computed(() => !!this.item && this.item !== this.stepper.stepItems().at(-1));

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.stepper.computedMotionOptions()
        };
    });

    /**
     * The content of the panel, with a function to go to another step. Content without a template is shown too.
     * @type {TemplateRef<StepPanelContentTemplateContext>} context - Context of the template
     * @example
     * ```html
     * <ng-template #content let-activateCallback="activateCallback">
     *     <agl-button label="Next" (onClick)="activateCallback(2)" />
     * </ng-template>
     * ```
     * @see {@link StepPanelContentTemplateContext}
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<StepPanelContentTemplateContext>>('content', { descendants: false });

    _componentStyle = inject(StepperStyle);

    updateValue(value: number) {
        this.stepper.updateValue(value, 'panel');
    }

    /** With a long panel gone from over it, or from its place, the step that was asked for stood over the top of the screen. */
    onShown() {
        const { arriving } = this.stepper;

        if (arriving) {
            requestAnimationFrame(() => {
                if (arriving === 'panel') this.el.nativeElement.scrollIntoView({ block: 'nearest' });
                this.stepper.el.nativeElement.querySelector('[data-pc-name="step"][data-p-active="true"]')?.scrollIntoView({ block: 'nearest' });
            });
        }
    }
}

/**
 * StepPanels holds the panels of a Stepper whose steps stand in a row.
 * @group Components
 */
@Component({
    selector: 'agl-step-panels',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("panels")'
    },
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: StepPanels }],
    hostDirectives: [Bind]
})
export class StepPanels extends BaseComponent<StepPanelsPassThrough> {
    bindDirectiveInstance = inject(Bind, { self: true });

    componentName = 'StepPanels';

    _componentStyle = inject(StepperStyle);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
}

/**
 * Stepper takes the reader through a task one step at a time: a row of steps over their panels, or
 * with `agl-step-item` each step over its own panel, down the page.
 *
 * Keyboard: a step is a button, reached with Tab and pressed with Enter or Space. A button inside a
 * panel that goes to another step takes focus with it, to the panel of that step.
 *
 * A screen reader is told how many steps there are and which one is the current one. A panel is a
 * region with the name of its step.
 * @group Components
 */
@Component({
    selector: 'agl-stepper',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    providers: [StepperStyle, { provide: PARENT_INSTANCE, useExisting: Stepper }],
    host: {
        '[class]': 'cx("root")',
        '[attr.role]': 'stepItems().length ? "list" : "group"'
    },
    hostDirectives: [Bind]
})
export class Stepper extends BaseComponent<StepperPassThrough> {
    componentName = 'Stepper';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(StepperStyle);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
    /**
     * The value of the step the reader is on.
     * @defaultValue undefined
     * @group Props
     */
    value = model<number | undefined>();
    /**
     * When enabled, the steps cannot be chosen from the list: only a button of the page, or of a panel, goes on.
     * @defaultValue false
     * @group Props
     */
    linear = input(false, { transform: booleanAttribute });
    /**
     * Transition options of the animation. They have no effect.
     * @defaultValue 400ms cubic-bezier(0.86, 0, 0.07, 1)
     * @group Props
     * @deprecated since v21.0.0, use `motionOptions` instead.
     */
    transitionOptions = input('400ms cubic-bezier(0.86, 0, 0.07, 1)');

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

    id = signal(uuid('pn_id_'));

    stepItems = contentChildren(StepItem);

    stepList = contentChild(StepList);

    /** The panels that are on the page, in no order. */
    panels = signal<StepPanel[]>([]);

    /** What was pressed to go on: a step, or something in a panel. Nothing where the page changed the value. */
    private pressed: 'step' | 'panel' | undefined;

    /** The same, for the panel that is on its way in. */
    arriving: 'step' | 'panel' | undefined;

    constructor() {
        super();

        const injector = inject(Injector);

        // The button that was pressed goes with its panel, and the keyboard was left at the top of the page.
        // This runs before the panels are drawn again, so what has focus is still there.
        effect(() => {
            const panel = this.panel(this.value());
            const others = isPlatformBrowser(this.platformId) ? untracked(this.panels).filter((other) => other !== panel) : [];
            const pressed = others.some((other) => other.el.nativeElement.matches(':focus-within')) ? 'panel' : this.pressed;

            this.pressed = undefined;
            this.arriving = pressed;

            if (panel && pressed === 'panel') {
                afterNextRender(() => panel.el.nativeElement.focus({ preventScroll: true }), { injector });
            }
        });
    }

    /** The panel of a value. */
    panel(value: number | undefined): StepPanel | undefined {
        return this.panels().find((panel) => panel.key() === value);
    }

    updateValue(value: number | undefined, pressed: 'step' | 'panel' = 'step') {
        if (value !== this.value()) {
            this.pressed = pressed;
            this.value.set(value);
        }
    }

    isStepActive(value: number | undefined): boolean {
        return this.value() === value;
    }
}

@NgModule({
    imports: [Stepper, StepList, StepPanels, StepPanel, StepItem, Step, StepperSeparator, SharedModule, BindModule],
    exports: [Stepper, StepList, StepPanels, StepPanel, StepItem, Step, StepperSeparator, SharedModule, BindModule]
})
export class StepperModule {}
