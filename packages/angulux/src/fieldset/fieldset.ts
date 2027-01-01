import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, EventEmitter, inject, Input, input, NgModule, Output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { MotionOptions } from '@anguless/angulux-motion';
import { uuid } from '@anguless/angulux-utils';
import { BlockableUI, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { MinusIcon, PlusIcon } from '@anguless/angulux/icons';
import { MotionModule } from '@anguless/angulux/motion';
import type { FieldsetAfterToggleEvent, FieldsetBeforeToggleEvent, FieldsetPassThrough } from '@anguless/angulux/types/fieldset';
import { FieldsetStyle } from './style/fieldsetstyle';

/**
 * Fieldset is a group of fields under a legend, which can close the group and open it again.
 *
 * It is a `fieldset` of the browser: a screen reader says the legend with the fields in it.
 * @group Components
 */
@Component({
    selector: 'agl-fieldset',
    imports: [NgTemplateOutlet, MinusIcon, PlusIcon, BindModule, MotionModule],
    template: `
        <fieldset [attr.id]="id" [style]="style" [class]="cn(cx('root'), styleClass)" [aglBind]="ptm('root')" [attr.data-p]="dataP">
            @if (toggleable || legend || headerTemplate()) {
                <legend [class]="cx('legend')" [aglBind]="ptm('legend')" [attr.data-p]="dataP">
                    @if (toggleable) {
                        <button
                            type="button"
                            [attr.id]="id + '_header'"
                            [attr.aria-controls]="id + '_content'"
                            [attr.aria-expanded]="!collapsed"
                            [attr.aria-label]="legend || headerTemplate() ? null : panelWord()"
                            (click)="toggle($event)"
                            (keydown)="onKeyDown($event)"
                            [class]="cx('toggleButton')"
                            [aglBind]="ptm('toggleButton')"
                        >
                            @if (collapsed ? expandIconTemplate() : collapseIconTemplate(); as template) {
                                <span aria-hidden="true" [class]="cx('toggleIcon')" [aglBind]="ptm('toggleIcon')">
                                    <ng-container *ngTemplateOutlet="template" />
                                </span>
                            } @else if (collapsed) {
                                <svg data-p-icon="plus" [class]="cx('toggleIcon')" [aglBind]="ptm('toggleIcon')" />
                            } @else {
                                <svg data-p-icon="minus" [class]="cx('toggleIcon')" [aglBind]="ptm('toggleIcon')" />
                            }
                            <ng-container *ngTemplateOutlet="legendContent" />
                        </button>
                    } @else {
                        <ng-container *ngTemplateOutlet="legendContent" />
                    }
                    <ng-template #legendContent>
                        @if (legend) {
                            <span [class]="cx('legendLabel')" [aglBind]="ptm('legendLabel')">{{ legend }}</span>
                        }
                        <ng-container *ngTemplateOutlet="headerTemplate()" />
                    </ng-template>
                </legend>
            }
            <div
                [aglBind]="ptm('contentContainer')"
                [aglMotion]="!toggleable || !collapsed"
                aglMotionName="p-collapsible"
                [aglMotionOptions]="computedMotionOptions()"
                [class]="cx('contentContainer')"
                [id]="id + '_content'"
                (aglMotionOnAfterEnter)="onToggleDone()"
                (aglMotionOnAfterLeave)="onToggleDone()"
            >
                <div [aglBind]="ptm('contentWrapper')" [class]="cx('contentWrapper')">
                    <div [class]="cx('content')" [aglBind]="ptm('content')">
                        <ng-content />
                        <ng-container *ngTemplateOutlet="contentTemplate()" />
                    </div>
                </div>
            </div>
        </fieldset>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [FieldsetStyle, { provide: PARENT_INSTANCE, useExisting: Fieldset }],
    hostDirectives: [Bind]
})
export class Fieldset extends BaseComponent<FieldsetPassThrough> implements BlockableUI {
    componentName = 'Fieldset';

    _componentStyle = inject(FieldsetStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    get dataP() {
        return this.cn({
            toggleable: this.toggleable
        });
    }

    /**
     * Text of the legend.
     * @group Props
     */
    @Input() legend: string | undefined;
    /**
     * Whether the legend is a button that closes the content and opens it.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) toggleable: boolean | undefined;
    /**
     * Inline style of the `fieldset`.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the `fieldset`.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Transition options of the animation. They have no effect.
     * @group Props
     * @deprecated since v21.0.0, use `motionOptions` instead.
     */
    @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    /**
     * The motion options.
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
     * Emitted when the content is closed or opened from the fieldset.
     * @param {boolean} value - New value.
     * @group Emits
     */
    @Output() collapsedChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Callback to invoke before the content closes or opens, with the state it still has.
     * @param {FieldsetBeforeToggleEvent} event - Custom toggle event
     * @group Emits
     */
    @Output() onBeforeToggle: EventEmitter<FieldsetBeforeToggleEvent> = new EventEmitter<FieldsetBeforeToggleEvent>();
    /**
     * Callback to invoke when the content has closed or opened, after its motion.
     * @param {FieldsetAfterToggleEvent} event - Custom toggle event
     * @group Emits
     */
    @Output() onAfterToggle: EventEmitter<FieldsetAfterToggleEvent> = new EventEmitter<FieldsetAfterToggleEvent>();

    /** Id of the `fieldset`. The ids of its parts begin with it. */
    readonly id: string = uuid('pn_id_');

    _collapsed = signal<boolean | undefined>(undefined);
    /**
     * Whether the content is closed. It has no effect on a fieldset that is not `toggleable`.
     * @group Props
     */
    @Input({ transform: booleanAttribute })
    get collapsed(): boolean | undefined {
        return this._collapsed();
    }
    set collapsed(value: boolean | undefined) {
        this._collapsed.set(value);
    }
    /**
     * Content of the legend, beside its text or in place of it.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Icon of the button while the content is closed.
     * @group Templates
     */
    expandIconTemplate = contentChild<TemplateRef<void>>('expandicon', { descendants: false });
    /**
     * Icon of the button while the content is open.
     * @group Templates
     */
    collapseIconTemplate = contentChild<TemplateRef<void>>('collapseicon', { descendants: false });
    /**
     * Content of the fieldset.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });

    /** The event that closed the content or opened it, until that is done. */
    private toggledBy: Event | undefined;

    toggle(event?: Event) {
        this.onBeforeToggle.emit({ originalEvent: event, collapsed: !!this.collapsed });
        this.toggledBy = event;

        if (this.collapsed) this.expand();
        else this.collapse();
    }

    onKeyDown(event: KeyboardEvent) {
        // Held down, the key closed and opened the content for as long as it was.
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
        }
    }

    expand() {
        this.collapsed = false;
        this.collapsedChange.emit(false);
    }

    collapse() {
        this.collapsed = true;
        this.collapsedChange.emit(true);
    }

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement.children[0];
    }

    onToggleDone() {
        this.onAfterToggle.emit({ originalEvent: this.toggledBy, collapsed: !!this.collapsed });
        this.toggledBy = undefined;
    }

    /** What the button is called when no legend says it. */
    protected panelWord(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)?.panel ?? 'Panel';
    }
}

@NgModule({
    imports: [Fieldset, SharedModule, BindModule],
    exports: [Fieldset, SharedModule, BindModule]
})
export class FieldsetModule {}
