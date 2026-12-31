import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, inject, Input, input, NgModule, Output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { MotionOptions } from '@anguless/angulux-motion';
import { isString, resolve, uuid } from '@anguless/angulux-utils';
import { BlockableUI, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ButtonModule } from '@anguless/angulux/button';
import { MinusIcon, PlusIcon } from '@anguless/angulux/icons';
import { MotionModule } from '@anguless/angulux/motion';
import type { ButtonPassThrough, ButtonProps } from '@anguless/angulux/types/button';
import type { PanelAfterToggleEvent, PanelBeforeToggleEvent, PanelHeaderIconsTemplateContext, PanelPassThrough } from '@anguless/angulux/types/panel';
import { PanelStyle } from './style/panelstyle';

/** What has work of its own to do when it is clicked in a header that is clicked as well. */
const CONTROL = 'a, button, input, select, textarea, label, [role="button"], [tabindex], .p-inputwrapper';

/**
 * Panel is a box of content under a header, which a button in it can close and open again.
 *
 * What is written in the header, with `header` or the `#header` template, names the content and the
 * button for a screen reader.
 * @group Components
 */
@Component({
    selector: 'agl-panel',
    imports: [NgTemplateOutlet, PlusIcon, MinusIcon, ButtonModule, BindModule, MotionModule],
    template: `
        @if (showHeader) {
            <div #bar [aglBind]="ptm('header')" [class]="cx('header')" [style.cursor]="toggleable && toggler === 'header' ? 'pointer' : null" [attr.id]="id + '-titlebar'" [attr.data-p]="dataP">
                <!-- The name of the panel, however it is written. It is no box: what is in it stands in the header. -->
                <div [attr.id]="id + '_header'" style="display: contents">
                    @if (_header) {
                        <span [aglBind]="ptm('title')" [class]="cx('title')">{{ _header }}</span>
                    }
                    <ng-container *ngTemplateOutlet="headerTemplate()" />
                </div>
                <div [aglBind]="ptm('headerActions')" [class]="cx('headerActions')">
                    <ng-container *ngTemplateOutlet="iconsTemplate()" />
                    @if (toggleable) {
                        <agl-button
                            severity="secondary"
                            [text]="true"
                            [rounded]="true"
                            [styleClass]="cx('pcToggleButton')"
                            [ariaLabel]="toggleButtonProps?.ariaLabel ?? _header ?? (headerTemplate() ? undefined : panelWord())"
                            [buttonProps]="toggleButtonProps"
                            [pt]="togglePT()"
                            [unstyled]="unstyled()"
                            (onClick)="toggle($event)"
                            (keydown)="onKeyDown($event)"
                        >
                            <ng-template #icon>
                                @if (headerIconsTemplate(); as template) {
                                    <ng-container *ngTemplateOutlet="template; context: { $implicit: !!collapsed }" />
                                } @else if (!toggleButtonProps?.icon) {
                                    @if (collapsed) {
                                        <svg data-p-icon="plus" [aglBind]="ptm('pcToggleButton.icon')" />
                                    } @else {
                                        <svg data-p-icon="minus" [aglBind]="ptm('pcToggleButton.icon')" />
                                    }
                                }
                            </ng-template>
                        </agl-button>
                    }
                </div>
            </div>
        }
        <div
            [aglBind]="ptm('contentContainer')"
            [aglMotion]="!toggleable || !collapsed"
            aglMotionName="p-collapsible"
            [aglMotionOptions]="computedMotionOptions()"
            [class]="cx('contentContainer')"
            [id]="id + '_content'"
            [attr.role]="named() ? 'region' : null"
            [attr.aria-labelledby]="named() ? id + '_header' : null"
            (aglMotionOnAfterEnter)="onToggleDone()"
            (aglMotionOnAfterLeave)="onToggleDone()"
        >
            <div [aglBind]="ptm('contentWrapper')" [class]="cx('contentWrapper')">
                <div [aglBind]="ptm('content')" [class]="cx('content')">
                    <ng-content />
                    <ng-container *ngTemplateOutlet="contentTemplate()" />
                </div>
                @if (footerTemplate(); as template) {
                    <div [aglBind]="ptm('footer')" [class]="cx('footer')">
                        <ng-container *ngTemplateOutlet="template" />
                    </div>
                }
            </div>
        </div>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [PanelStyle, { provide: PARENT_INSTANCE, useExisting: Panel }],
    host: {
        '[id]': 'id',
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP',
        '(click)': 'onHeaderClick($event)'
    },
    hostDirectives: [Bind]
})
export class Panel extends BaseComponent<PanelPassThrough> implements BlockableUI {
    componentName = 'Panel';

    _componentStyle = inject(PanelStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Id of the element. The ids of the parts of the panel begin with it.
     * @group Props
     */
    @Input() id: string | undefined = uuid('pn_id_');
    /**
     * Whether the header has a button that closes the content and opens it.
     * @defaultValue undefined
     * @group Props
     */
    @Input({ transform: booleanAttribute }) toggleable: boolean | undefined;
    /**
     * Text of the header.
     * @defaultValue undefined
     * @group Props
     */
    @Input('header') _header: string | undefined;

    _collapsed = signal<boolean | undefined>(undefined);
    /**
     * Whether the content is closed. It has no effect on a panel that is not `toggleable`.
     * @defaultValue undefined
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
     * Style class of the element.
     * @defaultValue undefined
     * @group Props
     * @deprecated since v20.0.0, use `class` instead.
     */
    @Input() styleClass: string | undefined;
    /**
     * Where the button and the `#icons` template stand in the header.
     * @defaultValue end
     * @group Props
     */
    @Input() iconPos: 'start' | 'end' | 'center' = 'end';
    /**
     * Whether the panel has a header.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showHeader: boolean = true;
    /**
     * What closes and opens the content: the button, or the whole header with it. The button, the link or the field that
     * a template puts in the header keeps its own work.
     * @defaultValue icon
     * @group Props
     */
    @Input() toggler: 'icon' | 'header' = 'icon';
    /**
     * Transition options of the animation. They have no effect.
     * @defaultValue 400ms cubic-bezier(0.86, 0, 0.07, 1)
     * @group Props
     * @deprecated since v21.0.0, use `motionOptions` instead.
     */
    @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    /**
     * Properties of the button that closes and opens the content. Its `ariaLabel` names a button whose header says nothing.
     * @defaultValue undefined
     * @group Props
     */
    @Input() toggleButtonProps: ButtonProps | undefined;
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
     * Emitted when the content is closed or opened from the panel.
     * @param {boolean} value - New Value.
     * @group Emits
     */
    @Output() collapsedChange: EventEmitter<boolean | undefined> = new EventEmitter<boolean | undefined>();
    /**
     * Callback to invoke before the content closes or opens, with the state it still has.
     * @param {PanelBeforeToggleEvent} event - Custom panel toggle event
     * @group Emits
     */
    @Output() onBeforeToggle: EventEmitter<PanelBeforeToggleEvent> = new EventEmitter<PanelBeforeToggleEvent>();
    /**
     * Callback to invoke when the content has closed or opened, after its motion.
     * @param {PanelAfterToggleEvent} event - Custom panel toggle event
     * @group Emits
     */
    @Output() onAfterToggle: EventEmitter<PanelAfterToggleEvent> = new EventEmitter<PanelAfterToggleEvent>();
    /**
     * Content of the header, beside its text or in place of it.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * What stands in the header before the button.
     * @group Templates
     */
    iconsTemplate = contentChild<TemplateRef<void>>('icons', { descendants: false });
    /**
     * Content of the panel.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });
    /**
     * What stands under the content, and is closed with it.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Icon of the button that closes and opens the content.
     * @param {PanelHeaderIconsTemplateContext} context - context of the template.
     * @see {@link PanelHeaderIconsTemplateContext}
     * @group Templates
     */
    headerIconsTemplate = contentChild<TemplateRef<PanelHeaderIconsTemplateContext>>('headericons', { descendants: false });

    private bar = viewChild<ElementRef<HTMLElement>>('bar');

    /** The event that closed the content or opened it, until that is done. */
    private toggledBy: Event | undefined;

    /** The button in the header does the same for the keyboard. */
    onHeaderClick(event: MouseEvent) {
        if (this.toggleable && this.toggler === 'header') {
            const header = this.bar()?.nativeElement;
            const target = event.target as Element;

            if (header?.contains(target) && !header.contains(target.closest(CONTROL))) {
                this.toggle(event);
            }
        }
    }

    onKeyDown(event: KeyboardEvent) {
        // Held down, the key closed and opened the panel for as long as it was.
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
        }
    }

    toggle(event?: Event) {
        this.onBeforeToggle.emit({ originalEvent: event as Event, collapsed: !!this.collapsed });
        this.toggledBy = event;

        if (this.collapsed) this.expand();
        else this.collapse();

        event?.preventDefault();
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
        return this.el.nativeElement;
    }

    onToggleDone() {
        this.onAfterToggle.emit({ originalEvent: this.toggledBy, collapsed: !!this.collapsed });
        this.toggledBy = undefined;
    }

    /** What the button is called when nothing in the header says it. */
    protected panelWord(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)?.panel ?? 'Panel';
    }

    /** Whether the header says what the panel is. */
    protected named(): boolean {
        return this.showHeader && !!(this._header || this.headerTemplate());
    }

    /** What the panel says about its button to a screen reader, on the button itself: the element around it takes no focus. */
    protected togglePT(): ButtonPassThrough {
        const pt = this.ptm('pcToggleButton');

        return {
            ...pt,
            root: (options: unknown) => {
                const root = resolve(pt.root, options);

                return {
                    'aria-expanded': !this.collapsed,
                    'aria-controls': this.id + '_content',
                    'aria-labelledby': this.headerTemplate() && !this.toggleButtonProps?.ariaLabel ? this.id + '_header' : null,
                    ...(isString(root) ? { class: root } : root)
                };
            }
        } as ButtonPassThrough;
    }

    get dataP() {
        return this.cn({
            toggleable: this.toggleable
        });
    }
}

@NgModule({
    imports: [Panel, SharedModule, BindModule],
    exports: [Panel, SharedModule, BindModule]
})
export class PanelModule {}
