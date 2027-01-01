import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, ElementRef, EventEmitter, inject, Input, NgModule, numberAttribute, Output, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { uuid } from '@anguless/angulux-utils';
import { MenuItem, SharedModule, TooltipOptions } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ButtonDirective, ButtonIcon, ButtonProps } from '@anguless/angulux/button';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { PlusIcon } from '@anguless/angulux/icons/plus';
import { Ripple } from '@anguless/angulux/ripple';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { SpeedDialButtonTemplateContext, SpeedDialItemTemplateContext, SpeedDialPassThrough } from '@anguless/angulux/types/speeddial';
import { SpeedDialStyle } from './style/speeddialstyle';

/**
 * SpeedDial is a round button that opens a few actions around itself. `ariaLabel` says what they
 * are for, and the `label` of each item what it does: `tooltipOptions` shows it too.
 * @group Components
 */
@Component({
    selector: 'agl-speeddial, agl-speedDial, agl-speed-dial',
    imports: [NgTemplateOutlet, Bind, ButtonDirective, ButtonIcon, PlusIcon, Ripple, TooltipModule],
    template: `
        <div #container [aglBind]="ptm('root')" [class]="cn(cx('root'), className)" [style]="style">
            @if (buttonTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { toggleCallback: toggle }" />
            } @else {
                <button
                    type="button"
                    aglButton
                    aglRipple
                    [style]="buttonStyle"
                    [icon]="buttonIconClass"
                    [class]="cn(cx('pcButton'), buttonClassName)"
                    [disabled]="disabled"
                    [attr.aria-expanded]="visible"
                    aria-haspopup="menu"
                    [attr.aria-controls]="listId"
                    [attr.aria-label]="ariaLabel"
                    [attr.aria-labelledby]="ariaLabelledBy"
                    (click)="toggle($event)"
                    [buttonProps]="buttonProps"
                    [pButtonPT]="ptm('pcButton')"
                    [pButtonUnstyled]="unstyled()"
                >
                    @if (iconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template" />
                    } @else if (!buttonIconClass) {
                        <svg data-p-icon="plus" aglButtonIcon [pButtonIconPT]="ptm('pcButton')['icon']" />
                    }
                </button>
            }
            <ul #list [aglBind]="ptm('list')" [class]="cx('list')" role="menu" [attr.id]="listId" [attr.aria-label]="ariaLabel" [attr.aria-labelledby]="ariaLabelledBy">
                @for (item of items; track item; let i = $index) {
                    <li
                        [aglBind]="getPTOptions(i, 'item')"
                        [style]="getItemStyle(i)"
                        [class]="cx('item', { i })"
                        aglTooltip
                        [pTooltipUnstyled]="unstyled()"
                        [tooltipOptions]="item.tooltipOptions || getTooltipOptions(item)"
                        [attr.id]="listId + '_' + i"
                        role="none"
                        [attr.data-p-active]="i === active"
                    >
                        @if (itemTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: item, index: i, toggleCallback: chooseItem }" />
                        } @else {
                            <button
                                type="button"
                                aglButton
                                aglRipple
                                [class]="cx('pcAction')"
                                severity="secondary"
                                [rounded]="true"
                                size="small"
                                role="menuitem"
                                tabindex="-1"
                                (click)="chooseItem($event, item)"
                                [disabled]="item.disabled"
                                [attr.aria-label]="item.label"
                                [pButtonPT]="getPTOptions(i, 'pcAction')"
                                [pButtonUnstyled]="unstyled()"
                            >
                                @if (item.icon) {
                                    <span aglButtonIcon [pButtonIconPT]="getPTOptions(i, 'actionIcon')" [class]="item.icon" aria-hidden="true"></span>
                                }
                            </button>
                        }
                    </li>
                }
            </ul>
        </div>
        @if (mask && visible) {
            <div [aglBind]="ptm('mask')" [class]="cn(cx('mask'), maskClassName)" [style]="maskStyle" animate.enter="p-overlay-mask-enter-active" animate.leave="p-overlay-mask-leave-active"></div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [SpeedDialStyle, { provide: PARENT_INSTANCE, useExisting: SpeedDial }],
    host: {
        '(keydown)': 'onKeyDown($event)',
        '(focusin)': 'onFocusIn($event)'
    },
    hostDirectives: [Bind]
})
export class SpeedDial extends BaseComponent<SpeedDialPassThrough> {
    componentName = 'SpeedDial';

    _componentStyle = inject(SpeedDialStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Beginning of the ids of the list and of its items.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * The actions. Each needs a `label`, which a screen reader says.
     * @group Props
     */
    @Input() model: MenuItem[] | null = null;
    /**
     * Whether the actions are shown.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) visible: boolean = false;
    /**
     * Inline style of the button with its actions.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the button with its actions.
     * @group Props
     */
    @Input() className: string | undefined;
    /**
     * Side that the actions open to.
     * @defaultValue up
     * @group Props
     */
    @Input() direction: 'up' | 'down' | 'left' | 'right' | 'up-left' | 'up-right' | 'down-left' | 'down-right' | undefined = 'up';
    /**
     * Milliseconds between one action and the next.
     * @defaultValue 30
     * @group Props
     */
    @Input({ transform: numberAttribute }) transitionDelay: number = 30;
    /**
     * Shape that the actions lie in.
     * @defaultValue linear
     * @group Props
     */
    @Input() type: 'linear' | 'circle' | 'semi-circle' | 'quarter-circle' | undefined = 'linear';
    /**
     * Radius of the circle, in pixels. By default there is room for the actions.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) radius: number = 0;
    /**
     * Whether a layer lies over what is behind the actions.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) mask: boolean = false;
    /**
     * Whether the button is out of use.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean = false;
    /**
     * Whether a click outside closes the actions.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) hideOnClickOutside: boolean = true;
    /**
     * Inline style of the button.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) buttonStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the button.
     * @group Props
     */
    @Input() buttonClassName: string | undefined;
    /**
     * Inline style of the layer.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) maskStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the layer.
     * @group Props
     */
    @Input() maskClassName: string | undefined;
    /**
     * Class of the icon of the button.
     * @group Props
     */
    @Input() showIcon: string | undefined;
    /**
     * Class of the icon while the actions are shown.
     * @group Props
     */
    @Input() hideIcon: string | undefined;
    /**
     * Whether the button turns while the actions are shown, when it has no `hideIcon`.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) rotateAnimation: boolean = true;
    /**
     * What the button and its menu are called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names them for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Shows the label of each action in a tooltip with these options.
     * @group Props
     */
    @Input() tooltipOptions: TooltipOptions | undefined;
    /**
     * Properties of the button.
     * @group Props
     */
    @Input() buttonProps: ButtonProps | undefined;
    /**
     * Emits when the actions are shown or hidden.
     * @param {boolean} boolean - Whether they are shown.
     * @group Emits
     */
    @Output() onVisibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Emits when the actions are shown or hidden, for `[(visible)]`.
     * @param {boolean} boolean - Whether they are shown.
     * @group Emits
     */
    @Output() visibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Emits when the button is clicked.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    @Output() onClick: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();
    /**
     * Emits when the actions are shown.
     * @group Emits
     */
    @Output() onShow: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Emits when the actions are hidden.
     * @group Emits
     */
    @Output() onHide: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Button in place of the round one.
     * @group Templates
     */
    buttonTemplate = contentChild<TemplateRef<SpeedDialButtonTemplateContext>>('button', { descendants: false });
    /**
     * An action in place of the small round button. It needs `role="menuitem"` and a name.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<SpeedDialItemTemplateContext>>('item', { descendants: false });
    /**
     * Icon of the button.
     * @group Templates
     */
    iconTemplate = contentChild<TemplateRef<void>>('icon', { descendants: false });

    private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');

    private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

    private readonly ownId = uuid('pn_id_');

    /** Index of the action with the focus. */
    protected active = -1;

    private stopListening: (() => void) | undefined;

    protected get listId(): string {
        return `${this.id || this.ownId}_list`;
    }

    protected get items(): MenuItem[] {
        return this.model?.filter(({ visible }) => visible !== false) ?? [];
    }

    protected get buttonIconClass(): string {
        return (this.visible && this.hideIcon) || this.showIcon || '';
    }

    onChanges({ visible, hideOnClickOutside }: SimpleChanges): void {
        if (visible || hideOnClickOutside) this.listen();
    }

    onAfterViewInit(): void {
        this.center();
    }

    onDestroy(): void {
        this.stopListening?.();
    }

    /**
     * Shows the actions.
     * @group Method
     */
    show(): void {
        this.center();
        this.turn(true);
    }

    /**
     * Hides the actions.
     * @group Method
     */
    hide(): void {
        if (this.list().nativeElement.contains(this.document.activeElement)) this.container().nativeElement.querySelector<HTMLElement>('button, a[href], [tabindex]')?.focus();
        this.turn(false);
    }

    private turn(visible: boolean): void {
        if (visible === this.visible) return;
        this.visible = visible;
        this.listen();
        this.onVisibleChange.emit(visible);
        this.visibleChange.emit(visible);
        (visible ? this.onShow : this.onHide).emit();
        this.cd.markForCheck();
    }

    private listen(): void {
        this.stopListening?.();
        this.stopListening = undefined;
        if (this.visible && this.hideOnClickOutside && isPlatformBrowser(this.platformId)) {
            this.stopListening = this.renderer.listen(this.document, 'click', ({ target }: Event) => {
                // One that a click inside has taken off the page is not outside.
                if ((target as Node).isConnected && !this.container().nativeElement.contains(target as Node)) this.hide();
            });
        }
    }

    protected readonly toggle = (event: MouseEvent) => {
        if (this.visible) this.hide();
        else this.show();
        this.onClick.emit(event);
    };

    protected readonly chooseItem = (event: Event, item: MenuItem) => {
        if (item.disabled) return;
        // Hidden first: what the action does may move the focus.
        this.hide();
        item.command?.({ originalEvent: event, item });
    };

    protected onFocusIn({ target }: FocusEvent): void {
        this.active = [...this.list().nativeElement.children].findIndex((item) => item.contains(target as Node));
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { direction, visible } = this;
        const inList = this.list().nativeElement.contains(event.target as Node);
        const towardsLast = {
            ArrowUp: direction !== 'down',
            ArrowDown: direction === 'down',
            ArrowLeft: ['left', 'up-right', 'down-left'].includes(direction ?? '') || (this.type === 'semi-circle' && (direction === 'up' || direction === 'down')),
            get ArrowRight() {
                return !this.ArrowLeft;
            }
        };

        switch (event.key) {
            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                this.focusItem(!inList ? (towardsLast[event.key] ? 0 : -1) : towardsLast[event.key] ? 1 : -1, inList);
                break;
            case 'Home':
            case 'End':
                if (!inList) return;
                this.focusItem(event.key === 'Home' ? 0 : -1);
                break;
            case 'Escape':
                if (!visible) return;
                this.hide();
                // Not also for a dialog around it.
                event.stopPropagation();
                break;
            case 'Tab':
                if (inList) this.hide();

                return;
            default:
                return;
        }
        event.preventDefault();
    }

    /** Gives an action the focus: the one at an index, from the end when it is negative, or so many further on. */
    private focusItem(index: number, further = false): void {
        const controls = [...this.list().nativeElement.children].flatMap((item) => item.querySelector<HTMLElement>(':is(button, a[href], [tabindex]):not(:disabled, [aria-disabled=true])') ?? []);
        const at = controls.indexOf(this.document.activeElement as HTMLElement);
        const control = controls.at(further ? Math.min(controls.length - 1, Math.max(0, at + index)) : index);

        if (!control) return;
        if (!this.visible) {
            this.show();
            this.cd.detectChanges();
        }
        control.focus();
    }

    /** The middle of an action lies on the circle around the middle of the button. */
    private center(): void {
        if (this.type === 'linear' || !isPlatformBrowser(this.platformId)) return;

        const button = this.container().nativeElement.querySelector<HTMLElement>('button, a, [tabindex]');
        const { nativeElement: list } = this.list();
        const item = list.firstElementChild as HTMLElement | null;

        if (!button || !item) return;
        list.style.setProperty('--item-diff-x', `${(button.offsetWidth - item.offsetWidth) / 2}px`);
        list.style.setProperty('--item-diff-y', `${(button.offsetHeight - item.offsetHeight) / 2}px`);
    }

    protected getItemStyle(index: number): { [name: string]: string } {
        const { length } = this.items;

        return { 'transition-delay': `${(this.visible ? index : length - index - 1) * this.transitionDelay}ms`, ...this.getPoint(index, length) };
    }

    private getPoint(index: number, length: number): { [name: string]: string } {
        const { type, direction } = this;
        const sweep = type === 'circle' ? 2 * Math.PI : type === 'semi-circle' ? Math.PI : Math.PI / 2;
        const angle = (sweep / (type === 'circle' ? length : Math.max(1, length - 1))) * index;
        const radius = this.radius || length * 20;
        const x = `calc(${radius * Math.cos(angle)}px + var(--item-diff-x, 0px))`;
        const y = `calc(${radius * Math.sin(angle)}px + var(--item-diff-y, 0px))`;

        if (type === 'linear') return {};
        if (type === 'circle') return { left: x, top: y };
        switch (direction) {
            case 'down':
                return { left: x, top: y };
            case 'left':
            case 'down-left':
                return { right: y, top: x };
            case 'right':
            case 'down-right':
                return { left: y, top: x };
            case 'up-left':
                return { right: x, bottom: y };
            default:
                return { left: x, bottom: y };
        }
    }

    protected getTooltipOptions(item: MenuItem): TooltipOptions {
        return { ...this.tooltipOptions, tooltipLabel: item.label, disabled: !this.tooltipOptions };
    }

    protected getPTOptions(index: number, key: string) {
        return this.ptm(key, { context: { active: index === this.active, hidden: !this.visible } });
    }
}

@NgModule({
    imports: [SpeedDial, SharedModule],
    exports: [SpeedDial, SharedModule]
})
export class SpeedDialModule {}
