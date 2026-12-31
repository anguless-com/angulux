import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, afterRenderEffect, booleanAttribute, Component, contentChild, ElementRef, EventEmitter, inject, Input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, viewChildren, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isPrintableCharacter, isRTL, uuid } from '@anguless/angulux-utils';
import { MenuItem, SharedModule, ɵisUsable, ɵMenuNavigation, ɵMenuNode } from '@anguless/angulux/api';
import { Badge } from '@anguless/angulux/badge';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵisKeyboardFocus, ɵnestedPosition, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { AngleDownIcon } from '@anguless/angulux/icons/angledown';
import { AngleRightIcon } from '@anguless/angulux/icons/angleright';
import { BarsIcon } from '@anguless/angulux/icons/bars';
import { Ripple } from '@anguless/angulux/ripple';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { MenubarItemTemplateContext, MenubarPassThrough } from '@anguless/angulux/types/menubar';
import { MenuBarStyle } from './style/menubarstyle';

/**
 * Menubar is a row of menus, for an application with many commands or a site with many pages.
 *
 * It is one stop for Tab: the arrow keys go from item to item and into the menus. On a narrow screen
 * the items are behind a button.
 * @group Components
 */
@Component({
    selector: 'agl-menubar',
    imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, AngleDownIcon, AngleRightIcon, Badge, BarsIcon, Bind, Ripple, TooltipModule],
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
            @if (node.item.badge) {
                <agl-badge [class]="node.item.badgeStyleClass" [value]="node.item.badge" [pt]="getPTOptions(node, 'pcBadge')" [unstyled]="unstyled()" />
            }
            @if (node.children.length) {
                @if (submenuIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else if (!node.parent) {
                    <svg data-p-icon="angle-down" [class]="cx('submenuIcon')" aria-hidden="true" [aglBind]="getPTOptions(node, 'submenuIcon')" />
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
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: node.item, root: !node.parent }" />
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
                                    routerLinkActive="p-menubar-item-link-active"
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
                            <ul
                                #submenu
                                role="menu"
                                [attr.aria-label]="node.name"
                                [class]="cx('submenu')"
                                [style.z-index]="autoZIndex && !node.parent && !mobile() ? baseZIndex + config.zIndex.menu : null"
                                [attr.data-level]="node.level"
                                [aglBind]="ptm('submenu')"
                            >
                                <ng-container *ngTemplateOutlet="items; context: { $implicit: node.children }" />
                            </ul>
                        }
                    </li>
                }
            }
        </ng-template>
        @if (startTemplate(); as template) {
            <div [class]="cx('start')" [aglBind]="ptm('start')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
        @if (model?.length) {
            <button #button type="button" [class]="cx('button')" aria-haspopup="menu" [attr.aria-expanded]="mobileActive()" [attr.aria-controls]="id + '_list'" [attr.aria-label]="config.translation.aria?.navigation" (click)="toggle($event)" [aglBind]="ptm('button')">
                @if (menuIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="bars" aria-hidden="true" [aglBind]="ptm('buttonIcon')" />
                }
            </button>
            <ul
                #list
                [attr.id]="id + '_list'"
                [attr.role]="mobile() ? 'menu' : 'menubar'"
                [attr.aria-orientation]="mobile() ? 'vertical' : null"
                tabindex="0"
                [style.z-index]="autoZIndex && mobile() ? baseZIndex + config.zIndex.menu : null"
                (pointerleave)="onPointerLeave()"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="ariaLabelledBy"
                [attr.aria-activedescendant]="menu.active()?.id"
                [class]="cx('rootList')"
                (click)="onClick($event)"
                (keydown)="onKeyDown($event)"
                (pointerover)="onPointerOver($event)"
                (focusin)="onFocusIn($event)"
                (focusout)="onFocusOut($event)"
                [aglBind]="ptm('rootList')"
            >
                <ng-container *ngTemplateOutlet="items; context: { $implicit: menu.roots() }" />
            </ul>
        }
        @if (endTemplate(); as template) {
            <div [class]="cx('end')" [aglBind]="ptm('end')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        } @else {
            <div [class]="cx('end')">
                <ng-content />
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [MenuBarStyle, { provide: PARENT_INSTANCE, useExisting: Menubar }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(document:click)': 'onDocumentClick($event)'
    },
    hostDirectives: [Bind]
})
export class Menubar extends BaseComponent<MenubarPassThrough> {
    componentName = 'Menubar';

    _componentStyle = inject(MenuBarStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The items.
     * @group Props
     */
    @Input() model: MenuItem[] | undefined;
    /**
     * Style class of the menubar.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether the menus put themselves over what is on the page.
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
     * Whether menus open as the pointer goes over the items, once one was opened with a click.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoDisplay: boolean | undefined = true;
    /**
     * Whether the menus close when the pointer leaves them.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoHide: boolean | undefined;
    /**
     * Width of the screen up to which the items are behind a button.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
    /**
     * How long after that, in milliseconds.
     * @defaultValue 100
     * @group Props
     */
    @Input({ transform: numberAttribute }) autoHideDelay: number = 100;
    /**
     * Id of the list of items.
     * @group Props
     */
    @Input() id: string | undefined;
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
     * Emits when the menubar gets the focus.
     * @param {FocusEvent} event - Focus event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when it loses the focus.
     * @param {FocusEvent} event - Focus event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Content before the items.
     * @group Templates
     */
    startTemplate = contentChild<TemplateRef<void>>('start', { descendants: false });
    /**
     * Content after the items.
     * @group Templates
     */
    endTemplate = contentChild<TemplateRef<void>>('end', { descendants: false });
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<MenubarItemTemplateContext>>('item', { descendants: false });
    /**
     * Icon of the button on a narrow screen.
     * @group Templates
     */
    menuIconTemplate = contentChild<TemplateRef<void>>('menuicon', { descendants: false });
    /**
     * Icon of an item with a submenu.
     * @group Templates
     */
    submenuIconTemplate = contentChild<TemplateRef<void>>('submenuicon', { descendants: false });

    protected readonly menu = new ɵMenuNavigation();

    /** The screen is narrow: the items are behind a button, and submenus open under their item. */
    readonly mobile = signal(false);

    /** The items behind the button are shown. */
    readonly mobileActive = signal(false);

    /** A submenu was opened: from here on they open as the pointer goes over the items. */
    private opened = false;

    private stopWatching: (() => void) | undefined;

    private leaving: ReturnType<typeof setTimeout> | undefined;

    private readonly list = viewChild<ElementRef<HTMLElement>>('list');

    private readonly button = viewChild<ElementRef<HTMLElement>>('button');

    private readonly submenus = viewChildren<ElementRef<HTMLElement>>('submenu');

    constructor() {
        super();
        afterRenderEffect(() => {
            const mobile = this.mobile();

            for (const { nativeElement: submenu } of this.submenus()) {
                const level = Number(submenu.dataset['level']);

                if (mobile) ['top', 'inset-inline-start'].forEach((name) => submenu.style.removeProperty(name));
                else if (level) ɵnestedPosition(submenu, level);
                else this.drop(submenu);
            }
            this.document.getElementById(this.menu.active()?.id ?? '')?.scrollIntoView({ block: 'nearest' });
        });
    }

    /** Moves a menu under its item back as far as it takes to be on the screen. */
    private drop(submenu: HTMLElement): void {
        const { left, right } = submenu.parentElement!.getBoundingClientRect();
        const { clientWidth } = this.document.documentElement;
        const [start, room] = isRTL(submenu) ? [clientWidth - right, right] : [left, clientWidth - left];

        submenu.style.insetInlineStart = Math.max(-start, Math.min(0, room - submenu.offsetWidth)) + 'px';
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
        this.load();
    }

    onChanges({ model, breakpoint }: SimpleChanges): void {
        if (model && this.id) this.load();
        if (breakpoint || !this.stopWatching) this.watch();
    }

    private watch(): void {
        if (!isPlatformBrowser(this.platformId)) return;

        const query = this.document.defaultView!.matchMedia(`(max-width: ${this.breakpoint})`);
        const change = () => {
            this.mobile.set(query.matches);
            this.mobileActive.set(false);
            this.close();
        };

        this.stopWatching?.();
        query.addEventListener('change', change);
        this.stopWatching = () => query.removeEventListener('change', change);
        change();
    }

    private load(): void {
        this.menu.load(this.model, this.id);
    }

    /**
     * Shows the items behind the button of a narrow screen, or hides them.
     * @param {Event} event - Browser event.
     * @group Method
     */
    toggle(event?: Event): void {
        event?.preventDefault();
        if (this.mobileActive()) {
            this.collapse();
        } else {
            this.mobileActive.set(true);
            afterNextRender(() => this.focusList(), { injector: this.injector });
        }
    }

    /**
     * Closes what is open.
     * @group Method
     */
    hide(): void {
        this.collapse();
        this.close();
    }

    /** Hides the items behind the button again, which gets the focus that was in them. */
    private collapse(): void {
        if (this.mobileActive() && this.list()?.nativeElement.contains(this.document.activeElement)) this.button()?.nativeElement.focus();
        this.mobileActive.set(false);
    }

    private close(): void {
        this.menu.close();
        this.opened = false;
    }

    private focusList(): void {
        this.list()?.nativeElement.focus({ preventScroll: true });
    }

    private openAt(node: ɵMenuNode | null): void {
        this.opened = !!node;
        this.menu.open.set(node);
    }

    protected onClick(event: MouseEvent): void {
        const { menu } = this;
        const node = menu.at(event.target);

        if (!node) return;
        if (!ɵisUsable(node)) {
            event.preventDefault();

            return;
        }
        // The list has the focus, unless the application put a field of its own in the item.
        if (!(event.target as Element).closest('input, select, textarea')) this.focusList();
        menu.active.set(node);
        if (node.children.length) {
            this.openAt(menu.isOpen(node) ? node.parent : node);
        } else {
            // Closed before it is done: the command may open a dialog, or move the focus.
            menu.active.set(menu.root(node));
            this.openAt(null);
            this.collapse();
        }
        node.item.command?.({ originalEvent: event, item: node.item });
    }

    protected onPointerOver(event: PointerEvent): void {
        const node = this.menu.at(event.target);

        clearTimeout(this.leaving);
        if (!node || !ɵisUsable(node) || !this.autoDisplay) return;
        ɵwhenPointerMoves(event, () => {
            if (!this.opened || this.mobile() || this.menu.active() === node) return;
            this.menu.active.set(node);
            this.menu.open.set(node.children.length ? node : node.parent);
        });
    }

    protected onPointerLeave(): void {
        if (this.autoHide && !this.mobile()) this.leaving = setTimeout(() => this.close(), this.autoHideDelay);
    }

    protected onFocusIn(event: FocusEvent): void {
        const { active, open } = this.menu;

        if (this.list()?.nativeElement.contains(event.relatedTarget as Node)) return;
        if (!active() && !open() && ɵisKeyboardFocus(event.target)) this.menu.move(-Infinity);
        this.onFocus.emit(event);
    }

    protected onFocusOut(event: FocusEvent): void {
        const to = event.relatedTarget as Node | null;

        if (this.list()?.nativeElement.contains(to)) return;
        this.close();
        // Safari says of its own button that the focus goes nowhere.
        if (to && !this.el.nativeElement.contains(to)) this.mobileActive.set(false);
        this.onBlur.emit(event);
    }

    protected onDocumentClick({ target }: Event): void {
        if (this.mobileActive() && !this.el.nativeElement.contains(target as Node)) this.hide();
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { menu } = this;
        const { key } = event;
        const mobile = this.mobile();
        const active = menu.active();
        const [next, previous] = isRTL(event.target as HTMLElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

        if (mobile || active?.parent) {
            if (key === 'ArrowDown') return this.done(event, () => menu.move(1));
            if (key === 'ArrowUp') return this.done(event, () => menu.move(-1));
            if (key === next) return this.done(event, () => (active?.children.length ? this.enter(active) : !mobile && this.turn(1)));
            if (key === previous) return this.done(event, () => (!mobile && active?.level === 1 ? this.turn(-1) : menu.leave()));
        } else if (key === next || key === previous) {
            return this.done(event, () => (active && menu.open() ? this.turn(key === next ? 1 : -1) : menu.move(key === next ? 1 : -1)));
        } else if ((key === 'ArrowDown' || key === 'ArrowUp') && active?.children.length) {
            return this.done(event, () => this.enter(active, key === 'ArrowUp' ? Infinity : undefined));
        }
        if (key === 'Home') menu.move(-Infinity);
        else if (key === 'End') menu.move(Infinity);
        else if (key === 'Enter' || key === ' ') {
            if (active?.children.length) this.enter(active);
            else if (!event.repeat) menu.press(this.document);
        } else if (key === 'Escape') {
            // One step at a time; with nothing open the key is not for the menu.
            if (active?.parent) menu.leave();
            else if (menu.open()) menu.open.set(null);
            else if (this.mobileActive()) this.collapse();
            else return;
            event.stopPropagation();
        } else {
            if (isPrintableCharacter(key) && !event.metaKey && !event.ctrlKey) menu.search(key);

            return;
        }
        event.preventDefault();
    }

    private done(event: Event, work: () => void): void {
        event.preventDefault();
        work();
    }

    private enter(node: ɵMenuNode, by = -Infinity): void {
        this.opened = true;
        this.menu.enter(node, by);
    }

    /** Goes to the item beside the one of the menu itself, and to its submenu when one was open. */
    private turn(by: number): void {
        const { menu } = this;
        const wasOpen = !!menu.open();

        menu.active.set(menu.root(menu.active()!));
        menu.move(by, menu.roots());

        const node = menu.active()!;

        if (wasOpen && node.children.length) this.enter(node);
        else menu.open.set(null);
    }

    protected getPTOptions(node: ɵMenuNode, key: string) {
        const { item, index } = node;

        return this.ptm(key, { context: { item, index, active: this.menu.isOpen(node), focused: this.menu.active() === node, disabled: !!item.disabled } });
    }

    onDestroy(): void {
        clearTimeout(this.leaving);
        this.stopWatching?.();
        this.menu.destroy();
    }
}

@NgModule({
    imports: [Menubar, SharedModule],
    exports: [Menubar, SharedModule]
})
export class MenubarModule {}
