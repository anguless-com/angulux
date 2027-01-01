import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterRenderEffect, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, inject, Input, input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, viewChildren, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { appendChild, isIOS, isPrintableCharacter, isRTL, uuid } from '@anguless/angulux-utils';
import { MenuItem, OverlayService, SharedModule, ɵisUsable, ɵMenuNavigation, ɵMenuNode } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ConnectedOverlayScrollHandler, ɵnestedPosition, ɵstyleOf, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { AngleRightIcon } from '@anguless/angulux/icons/angleright';
import { MotionModule } from '@anguless/angulux/motion';
import { Ripple } from '@anguless/angulux/ripple';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { ContextMenuItemTemplateContext, ContextMenuPassThrough, ContextMenuSubmenuIconTemplateContext } from '@anguless/angulux/types/contextmenu';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { ContextMenuStyle } from './style/contextmenustyle';

/** How far a finger may move, in pixels, and still press. */
const PRESS_TOLERANCE = 10;

/**
 * ContextMenu is a menu that opens at the pointer, on a right click, a long press or the menu key,
 * of its `target` or anywhere on the page with `global`. An action in it should also be somewhere
 * else on the page: not everybody finds this menu.
 * @group Components
 */
@Component({
    selector: 'agl-contextMenu, agl-contextmenu, agl-context-menu',
    imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, AngleRightIcon, Bind, MotionModule, Ripple, TooltipModule],
    template: `
        <ng-template #content let-node>
            @if (node.item.icon) {
                <span [class]="cn(cx('itemIcon'), node.item.icon, node.item.iconClass)" [style]="node.item.iconStyle" aria-hidden="true" [aglBind]="getPTOptions(node, 'itemIcon')"></span>
            }
            @if (node.item.escape !== false) {
                <span [class]="cn(cx('itemLabel'), node.item.labelClass)" [style]="node.item.labelStyle" [aglBind]="getPTOptions(node, 'itemLabel')">{{ node.item.label }}</span>
            } @else {
                <span [class]="cn(cx('itemLabel'), node.item.labelClass)" [style]="node.item.labelStyle" [innerHTML]="node.item.label" [aglBind]="getPTOptions(node, 'itemLabel')"></span>
            }
            @if (node.children.length) {
                @if (submenuIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: { class: cx('submenuIcon') }" />
                } @else {
                    <svg data-p-icon="angle-right" [class]="cx('submenuIcon')" aria-hidden="true" [aglBind]="getPTOptions(node, 'submenuIcon')" />
                }
            }
        </ng-template>
        <ng-template #items let-nodes>
            @for (node of nodes; track node.id) {
                @if (node.item.visible === false) {
                } @else if (node.item.separator) {
                    <li [attr.id]="node.id" [class]="cn(cx('separator'), node.item.styleClass)" [style]="node.item.style" role="separator" [aglBind]="ptm('separator')"></li>
                } @else {
                    <!-- The item is its line: the menu it opens is not part of its name. -->
                    <li
                        [class]="cn(cx('item', { node }), node.item.styleClass)"
                        [style]="node.item.style"
                        role="none"
                        [attr.data-p-highlight]="menu.isOpen(node)"
                        [attr.data-p-focused]="menu.active() === node"
                        [attr.data-p-disabled]="!!node.item.disabled"
                        [aglBind]="getPTOptions(node, 'item')"
                    >
                        <div
                            [attr.id]="node.id"
                            [class]="cx('itemContent')"
                            role="menuitem"
                            [attr.aria-label]="node.name"
                            [attr.aria-disabled]="node.item.disabled || null"
                            [attr.aria-haspopup]="node.children.length ? 'menu' : null"
                            [attr.aria-expanded]="node.children.length ? menu.isOpen(node) : null"
                            [aglTooltip]="node.item.tooltip"
                            [tooltipOptions]="node.item.tooltipOptions"
                            [pTooltipUnstyled]="unstyled()"
                            [aglBind]="getPTOptions(node, 'itemContent')"
                        >
                            @if (itemTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: node.item }" />
                            } @else if (node.item.routerLink && !node.item.disabled) {
                                <a
                                    aglRipple
                                    [routerLink]="node.item.routerLink"
                                    [queryParams]="node.item.queryParams"
                                    [fragment]="node.item.fragment"
                                    [queryParamsHandling]="node.item.queryParamsHandling"
                                    [preserveFragment]="node.item.preserveFragment"
                                    [skipLocationChange]="node.item.skipLocationChange"
                                    [replaceUrl]="node.item.replaceUrl"
                                    [state]="node.item.state"
                                    routerLinkActive="p-contextmenu-item-link-active"
                                    [routerLinkActiveOptions]="node.item.routerLinkActiveOptions || { exact: false }"
                                    [target]="node.item.target"
                                    [class]="cn(cx('itemLink'), node.item.linkClass)"
                                    [style]="node.item.linkStyle"
                                    [attr.title]="node.item.title"
                                    [attr.data-automationid]="node.item.automationId"
                                    tabindex="-1"
                                    [aglBind]="getPTOptions(node, 'itemLink')"
                                >
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: node }" />
                                </a>
                            } @else {
                                <a
                                    aglRipple
                                    [attr.href]="node.item.disabled ? null : node.item.url"
                                    [attr.target]="node.item.target"
                                    [class]="cn(cx('itemLink'), node.item.linkClass)"
                                    [style]="node.item.linkStyle"
                                    [attr.title]="node.item.title"
                                    [attr.data-automationid]="node.item.automationId"
                                    tabindex="-1"
                                    [aglBind]="getPTOptions(node, 'itemLink')"
                                >
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: node }" />
                                </a>
                            }
                        </div>
                        @if (node.children.length && menu.isOpen(node)) {
                            <ul #submenu role="menu" [attr.aria-label]="node.name" [class]="cx('submenu')" [attr.data-level]="node.level + 1" [aglBind]="ptm('submenu')">
                                <ng-container *ngTemplateOutlet="items; context: { $implicit: node.children }" />
                            </ul>
                        }
                    </li>
                }
            }
        </ng-template>
        @if (render()) {
            <div
                [attr.id]="el.nativeElement.id === id ? null : id"
                [class]="cn(cx('root'), styleClass)"
                [style]="style"
                [aglMotion]="visible()"
                [aglMotionAppear]="true"
                aglMotionName="p-anchored-overlay"
                [aglMotionOptions]="computedMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter($event)"
                (aglMotionOnAfterLeave)="onAfterLeave()"
                [aglBind]="ptm('root')"
            >
                <ul
                    #list
                    role="menu"
                    tabindex="0"
                    aria-orientation="vertical"
                    [attr.id]="id + '_list'"
                    [attr.aria-label]="ariaLabel"
                    [attr.aria-labelledby]="ariaLabelledBy"
                    [attr.aria-activedescendant]="menu.active()?.id"
                    [class]="cx('rootList')"
                    (click)="onClick($event)"
                    (keydown)="onKeyDown($event)"
                    (pointerover)="onPointerOver($event)"
                    [aglBind]="ptm('rootList')"
                >
                    <ng-container *ngTemplateOutlet="items; context: { $implicit: menu.roots() }" />
                </ul>
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ContextMenuStyle, { provide: PARENT_INSTANCE, useExisting: ContextMenu }],
    hostDirectives: [Bind]
})
export class ContextMenu extends BaseComponent<ContextMenuPassThrough> {
    componentName = 'ContextMenu';

    _componentStyle = inject(ContextMenuStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    private readonly overlayService = inject(OverlayService);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * The items.
     * @group Props
     */
    @Input() model: MenuItem[] | undefined;
    /**
     * Event of the target that opens the menu.
     * @defaultValue contextmenu
     * @group Props
     */
    @Input() triggerEvent: string = 'contextmenu';
    /**
     * Element that the menu is for, as a template variable of it.
     * @group Props
     */
    @Input() target: HTMLElement | string | null | undefined;
    /**
     * Whether the menu is for the whole page.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) global: boolean = false;
    /**
     * Inline style of the menu.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the menu.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether the menu puts itself over what is on the page.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Base of the z-index.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Id of the menu.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * Width of the screen up to which submenus open under their item and not beside it.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
    /**
     * What the menu is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the menu for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * How long a finger presses until the menu opens, in milliseconds, where the browser does not say it itself.
     * @defaultValue 500
     * @group Props
     */
    @Input({ transform: numberAttribute }) pressDelay: number | undefined = 500;
    /**
     * Element that the menu is appended to.
     * @defaultValue body
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<unknown> | string | null | undefined>(undefined);
    /**
     * Options of the animation.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Emits when the menu opens.
     * @group Emits
     */
    @Output() onShow: EventEmitter<null> = new EventEmitter<null>();
    /**
     * Emits when it closes.
     * @group Emits
     */
    @Output() onHide: EventEmitter<null> = new EventEmitter<null>();
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<ContextMenuItemTemplateContext>>('item', { descendants: false });
    /**
     * Icon of an item with a submenu.
     * @group Templates
     */
    submenuIconTemplate = contentChild<TemplateRef<ContextMenuSubmenuIconTemplateContext>>('submenuicon', { descendants: false });

    readonly visible = signal(false);

    protected readonly render = signal(false);

    protected readonly menu = new ɵMenuNavigation();

    /** Table and TreeTable hear from it that their row is not meant any more. */
    hideCallback: (() => void) | null | undefined;

    private readonly narrow = signal(false);

    private readonly tooTall = signal(false);

    /** Submenus are under their items: there is no room beside them. */
    protected readonly inList = computed(() => this.narrow() || this.tooTall());

    protected readonly computedMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('motion'), ...this.motionOptions() }));

    private readonly list = viewChild<ElementRef<HTMLElement>>('list');

    private readonly submenus = viewChildren<ElementRef<HTMLElement>>('submenu');

    private container: HTMLElement | null = null;

    private opener: HTMLElement | null = null;

    private point = { x: 0, y: 0 };

    private byKeyboard = false;

    private triggers: (() => void)[] = [];

    private listeners: (() => void)[] = [];

    constructor() {
        super();
        afterRenderEffect(() => {
            const inList = this.inList();
            const { container } = this;

            for (const { nativeElement: submenu } of this.submenus()) {
                if (inList) submenu.removeAttribute('style');
                // Taller than the screen, it can only be scrolled to in the list.
                else if (ɵnestedPosition(submenu, Number(submenu.dataset['level']))) this.tooTall.set(true);
            }
            if (container && inList) this.align();
            this.document.getElementById(this.menu.active()?.id ?? '')?.scrollIntoView({ block: 'nearest' });
        });
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
        this.menu.load(this.model, this.id);
    }

    onChanges({ model, target, global, triggerEvent }: SimpleChanges): void {
        if (model && this.id) this.menu.load(this.model, this.id);
        if (target || global || triggerEvent) this.listenToTarget();
    }

    private listenToTarget(): void {
        this.triggers.forEach((stop) => stop());
        this.triggers = [];

        const target = this.global ? this.document : this.target;

        if (!target || !isPlatformBrowser(this.platformId)) return;
        this.triggers = [this.renderer.listen(target, this.triggerEvent, (event: MouseEvent) => this.show(event))];
        // iOS alone has no event for a long press.
        if (this.triggerEvent === 'contextmenu' && isIOS()) this.listenToPress(target);
    }

    private listenToPress(target: HTMLElement | Document | string): void {
        let timer: ReturnType<typeof setTimeout> | undefined;
        let start = { x: 0, y: 0 };
        let opened = false;
        const stop = () => clearTimeout(timer);

        this.triggers.push(
            stop,
            this.renderer.listen(target, 'touchstart', (event: TouchEvent) => {
                const [{ pageX: x, pageY: y }] = Array.from(event.touches);

                stop();
                opened = false;
                start = { x, y };
                if (event.touches.length === 1)
                    timer = setTimeout(() => {
                        opened = true;
                        this.openAt(event.target, start);
                    }, this.pressDelay);
            }),
            // A finger that scrolls does not press.
            this.renderer.listen(target, 'touchmove', ({ touches: [touch] }: TouchEvent) => {
                if (Math.hypot(touch.pageX - start.x, touch.pageY - start.y) > PRESS_TOLERANCE) stop();
            }),
            this.renderer.listen(target, 'touchcancel', stop),
            this.renderer.listen(target, 'touchend', (event: TouchEvent) => {
                stop();
                // The click that would follow is not one outside the menu.
                if (opened) event.preventDefault();
            })
        );
    }

    /**
     * Opens the menu.
     * @param {Event} event - Event of a pointer or a key, whose place the menu opens at.
     * @group Method
     */
    show(event: MouseEvent): void {
        event.stopPropagation();
        event.preventDefault();

        const { pageX: x, pageY: y, type, button, ctrlKey, target } = event;
        const { pointerType } = event as PointerEvent;

        this.openAt(target, { x, y }, type === 'contextmenu' && button !== 2 && !ctrlKey && pointerType !== 'touch');
    }

    private openAt(target: EventTarget | null, point: { x: number; y: number }, byKeyboard = false): void {
        const element = target as HTMLElement | null;
        const { activeElement, defaultView } = this.document;

        // The menu key without a place: under the element it was pressed on.
        if (!point.x && !point.y && element?.getBoundingClientRect) {
            const { left, bottom } = element.getBoundingClientRect();

            point = { x: left + (defaultView?.scrollX ?? 0), y: bottom + (defaultView?.scrollY ?? 0) };
        }
        if (!this.container?.contains(activeElement)) this.opener = activeElement as HTMLElement | null;
        this.point = point;
        this.byKeyboard = byKeyboard;
        this.menu.close();
        this.tooTall.set(false);
        this.render.set(true);
        this.visible.set(true);
        this.onShow.emit(null);
        this.listen(element);
        if (this.container) this.settle();
    }

    /**
     * Closes the menu.
     * @group Method
     */
    hide(): void {
        if (this.close()) this.hideCallback?.();
    }

    /** Whether it was open. */
    private close(): boolean {
        if (!this.visible()) return false;
        if (this.container?.contains(this.document.activeElement)) this.opener?.focus({ preventScroll: true });
        this.unlisten();
        this.visible.set(false);
        this.menu.close();
        this.onHide.emit(null);

        return true;
    }

    /**
     * Opens the menu, or closes it when it is open.
     * @param {Event} event - Event of a pointer or a key.
     * @group Method
     */
    toggle(event: MouseEvent): void {
        if (this.visible()) this.hide();
        else this.show(event);
    }

    protected onBeforeEnter({ element }: MotionEvent): void {
        const parent = this.appendTo() || this.config.overlayAppendTo() || 'body';

        this.container = element as HTMLElement;
        this.container.setAttribute(this.$attrSelector, '');
        if (parent !== 'self') appendChild(parent === 'body' ? this.document.body : parent, this.container);
        if (this.autoZIndex) ZIndexUtils.set('menu', this.container, this.baseZIndex + this.config.zIndex.menu);
        this.settle();
    }

    protected onAfterLeave(): void {
        if (!this.visible()) this.release();
    }

    private settle(): void {
        if (this.container!.offsetHeight > this.document.documentElement.clientHeight) this.tooTall.set(true);
        this.align();
        this.list()?.nativeElement.focus({ preventScroll: true });
        if (this.byKeyboard) this.menu.move(-Infinity);
    }

    /** Puts the menu at the place it was asked for, or as near as it is whole on the screen. */
    private align(): void {
        const container = this.container!;

        // Out of the flow and at the edge, where it is as wide as its items.
        Object.assign(container.style, { position: 'absolute', left: 0, top: 0 });

        const { clientWidth, clientHeight } = this.document.documentElement;
        const { scrollX, scrollY } = this.document.defaultView!;
        const { offsetWidth: width, offsetHeight: height, offsetParent, style } = container;
        const { x, y } = this.point;
        const [left, top] = [x - scrollX, y - scrollY];
        const before = left - width - 1;
        const after = left + 1;
        const wanted = isRTL(container) ? (before >= 0 ? before : after) : after + width <= clientWidth ? after : before;
        const origin = offsetParent && offsetParent !== this.document.body ? offsetParent.getBoundingClientRect() : { left: -scrollX, top: -scrollY };

        style.left = Math.max(0, Math.min(wanted, clientWidth - width)) - origin.left + 'px';
        style.top = Math.max(0, Math.min(top + 1 + height <= clientHeight ? top + 1 : top - height - 1, clientHeight - height)) - origin.top + 'px';
    }

    private listen(target: HTMLElement | null): void {
        this.unlisten();

        const { document } = this;
        const outside = ({ target }: Event) => {
            if (!this.container?.contains(target as Node)) this.hide();
        };
        const scroll = new ConnectedOverlayScrollHandler(target, () => this.hide());

        this.narrow.set(!!document.defaultView?.matchMedia?.(`(max-width: ${this.breakpoint})`).matches);
        scroll.bindScrollListener();
        // Before the target of another menu hears it, which keeps it from going further up.
        document.addEventListener('contextmenu', outside, true);
        this.listeners = [() => document.removeEventListener('contextmenu', outside, true), this.renderer.listen(document, 'click', outside), this.renderer.listen(document.defaultView, 'resize', () => this.hide()), () => scroll.destroy()];
    }

    private unlisten(): void {
        this.listeners.forEach((stop) => stop());
        this.listeners = [];
    }

    private release(): void {
        this.unlisten();
        if (this.container) ZIndexUtils.clear(this.container);
        this.container?.remove();
        this.container = this.opener = null;
        this.render.set(false);
    }

    protected onClick(event: MouseEvent): void {
        const node = this.menu.at(event.target);

        // A layer that the menu was opened in takes the click for one in itself.
        this.overlayService.add({ originalEvent: event, target: this.el.nativeElement });
        if (!node) return;
        if (!ɵisUsable(node)) {
            event.preventDefault();
        } else if (node.children.length) {
            this.menu.active.set(node);
            this.menu.open.set(this.menu.isOpen(node) && this.inList() ? node.parent : node);
            node.item.command?.({ originalEvent: event, item: node.item });
        } else {
            // Closed before it is done: the command may open a dialog, or move the focus.
            this.close();
            node.item.command?.({ originalEvent: event, item: node.item });
            // A table forgets which row the menu was about.
            this.hideCallback?.();
        }
    }

    protected onPointerOver(event: PointerEvent): void {
        const node = this.menu.at(event.target);

        if (!node || !ɵisUsable(node)) return;
        ɵwhenPointerMoves(event, () => {
            if (this.menu.active() === node) return;
            this.menu.active.set(node);
            if (!this.inList()) this.menu.open.set(node.children.length ? node : node.parent);
        });
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { menu } = this;
        const { key } = event;
        const active = menu.active();
        const [open, back] = isRTL(event.target as HTMLElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

        if (key === 'Tab') {
            this.hide();

            return;
        }
        if (key === 'ArrowDown') menu.move(1);
        else if (key === 'ArrowUp') menu.move(-1);
        else if (key === 'Home') menu.move(-Infinity);
        else if (key === 'End') menu.move(Infinity);
        else if (key === open) active?.children.length && menu.enter(active);
        else if (key === back) menu.leave();
        else if (key === 'Enter' || key === ' ') {
            if (active?.children.length) menu.enter(active);
            else if (!event.repeat) menu.press(this.document);
        } else if (key === 'Escape') {
            // Not also a dialog that the menu was opened in.
            event.stopPropagation();
            this.hide();
        } else {
            if (isPrintableCharacter(key) && !event.metaKey && !event.ctrlKey) menu.search(key);

            return;
        }
        event.preventDefault();
    }

    protected getPTOptions(node: ɵMenuNode, key: string) {
        const { item, index } = node;

        return this.ptm(key, { context: { item, index, active: this.menu.isOpen(node), focused: this.menu.active() === node, disabled: !!item.disabled } });
    }

    onDestroy(): void {
        this.triggers.forEach((stop) => stop());
        this.menu.destroy();
        this.release();
    }
}

@NgModule({
    imports: [ContextMenu, SharedModule],
    exports: [ContextMenu, SharedModule]
})
export class ContextMenuModule {}
