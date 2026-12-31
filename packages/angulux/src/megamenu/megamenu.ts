import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, afterRenderEffect, booleanAttribute, Component, contentChild, ElementRef, inject, Input, NgModule, numberAttribute, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isPrintableCharacter, isRTL, uuid } from '@anguless/angulux-utils';
import { MegaMenuItem, MenuItem, SharedModule, ɵisUsable, ɵMenuNavigation, ɵMenuNode } from '@anguless/angulux/api';
import { Badge } from '@anguless/angulux/badge';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵisKeyboardFocus, ɵwhenPointerMoves } from '@anguless/angulux/dom';
import { AngleDownIcon } from '@anguless/angulux/icons/angledown';
import { AngleRightIcon } from '@anguless/angulux/icons/angleright';
import { BarsIcon } from '@anguless/angulux/icons/bars';
import { Ripple } from '@anguless/angulux/ripple';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { MegaMenuItemTemplateContext, MegaMenuPassThrough } from '@anguless/angulux/types/megamenu';
import { MegaMenuStyle } from './style/megamenustyle';

/**
 * MegaMenu is a row, or a column, of items that each open a panel with columns of links. Each column
 * holds groups, with a label and items of their own.
 *
 * It is one stop for Tab, and the arrow keys go through it. On a narrow screen the items are behind a
 * button.
 * @group Components
 */
@Component({
    selector: 'agl-megaMenu, agl-megamenu, agl-mega-menu',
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
                } @else if (orientation === 'horizontal' || mobile()) {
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
                                    routerLinkActive="p-megamenu-item-link-active"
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
                            <div #overlay role="menu" [attr.aria-label]="node.name" [class]="cx('overlay')" [style.z-index]="mobile() ? null : config.zIndex.menu" [aglBind]="ptm('overlay')">
                                <div [class]="cx('grid')" role="none" [aglBind]="ptm('grid')">
                                    @for (column of node.item.items; track $index) {
                                        <div [class]="cx('column', { node })" role="none" [aglBind]="ptm('column')">
                                            @for (group of column; track $index) {
                                                @if (group.visible !== false) {
                                                    <ul [class]="cx('submenu')" role="group" [attr.aria-label]="group.label" [aglBind]="ptm('submenu')">
                                                        @if (group.label) {
                                                            <li [class]="cn(cx('submenuLabel', { group }), group.styleClass)" [style]="group.style" role="none" [aglBind]="ptm('submenuLabel')">{{ group.label }}</li>
                                                        }
                                                        <ng-container *ngTemplateOutlet="items; context: { $implicit: nodesOf(group) }" />
                                                    </ul>
                                                }
                                            }
                                        </div>
                                    }
                                </div>
                            </div>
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
            @if (buttonTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template" />
            } @else {
                <button #button type="button" [class]="cx('button')" aria-haspopup="menu" [attr.aria-expanded]="mobileActive()" [attr.aria-controls]="id + '_list'" [attr.aria-label]="config.translation.aria?.navigation" (click)="toggle($event)" [aglBind]="ptm('button')">
                    @if (buttonIconTemplate() ?? menuIconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template" />
                    } @else {
                        <svg data-p-icon="bars" aria-hidden="true" [aglBind]="ptm('buttonIcon')" />
                    }
                </button>
            }
            <ul
                #list
                [attr.id]="id + '_list'"
                [attr.role]="mobile() ? 'menu' : 'menubar'"
                [attr.aria-orientation]="mobile() || orientation === 'vertical' ? 'vertical' : null"
                [attr.tabindex]="disabled ? -1 : tabindex"
                [attr.aria-disabled]="disabled || null"
                [style.max-height]="mobile() ? scrollHeight : null"
                [style.z-index]="mobile() ? config.zIndex.menu : null"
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
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [MegaMenuStyle, { provide: PARENT_INSTANCE, useExisting: MegaMenu }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(document:click)': 'onDocumentClick($event)'
    },
    hostDirectives: [Bind]
})
export class MegaMenu extends BaseComponent<MegaMenuPassThrough> {
    componentName = 'MegaMenu';

    _componentStyle = inject(MegaMenuStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The items. The `items` of one are its columns, each with a list of groups.
     * @group Props
     */
    @Input() model: MegaMenuItem[] | undefined;
    /**
     * Style class of the menu.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether the items stand in a row or in a column.
     * @defaultValue horizontal
     * @group Props
     */
    @Input() orientation: 'horizontal' | 'vertical' | string = 'horizontal';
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
     * Width of the screen up to which the items are behind a button.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string = '960px';
    /**
     * Greatest height of the items on a narrow screen, which scroll in it.
     * @defaultValue 20rem
     * @group Props
     */
    @Input() scrollHeight: string = '20rem';
    /**
     * Whether the menu is out of use.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean = false;
    /**
     * Place of the menu in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number = 0;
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
     * Icon of the button on a narrow screen. `buttonicon` is the same.
     * @group Templates
     */
    menuIconTemplate = contentChild<TemplateRef<void>>('menuicon', { descendants: false });
    /**
     * Icon of an item with a panel.
     * @group Templates
     */
    submenuIconTemplate = contentChild<TemplateRef<void>>('submenuicon', { descendants: false });
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<MegaMenuItemTemplateContext>>('item', { descendants: false });
    /**
     * A button in place of the one on a narrow screen. It calls `toggle` of the menu.
     * @group Templates
     */
    buttonTemplate = contentChild<TemplateRef<void>>('button', { descendants: false });
    /**
     * Icon of the button on a narrow screen.
     * @group Templates
     */
    buttonIconTemplate = contentChild<TemplateRef<void>>('buttonicon', { descendants: false });

    protected readonly menu = new ɵMenuNavigation();

    /** The screen is narrow: the items are behind a button, and submenus open under their item. */
    readonly mobile = signal(false);

    /** The items behind the button are shown. */
    readonly mobileActive = signal(false);

    /** A submenu was opened: from here on they open as the pointer goes over the items. */
    private opened = false;

    private stopWatching: (() => void) | undefined;

    private readonly list = viewChild<ElementRef<HTMLElement>>('list');

    private readonly button = viewChild<ElementRef<HTMLElement>>('button');

    private readonly overlay = viewChild<ElementRef<HTMLElement>>('overlay');

    constructor() {
        super();
        afterRenderEffect(() => {
            const overlay = this.overlay()?.nativeElement;

            if (overlay) this.place(overlay, this.mobile());
            this.document.getElementById(this.menu.active()?.id ?? '')?.scrollIntoView({ block: 'nearest' });
        });
    }

    /** Beside a column of items the panel goes to the other side when there is no room after it. */
    private place(overlay: HTMLElement, mobile: boolean): void {
        const { style } = overlay;

        style.removeProperty('inset-inline-start');
        if (mobile || this.orientation !== 'vertical') return;

        const { left, right, width } = overlay.getBoundingClientRect();
        const { left: from, right: to } = this.el.nativeElement.getBoundingClientRect();
        const { clientWidth } = this.document.documentElement;

        if (isRTL(overlay) ? left < 0 && clientWidth - to >= width : right > clientWidth && from >= width) style.insetInlineStart = -width + 'px';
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
        // The way goes from an item to all that is in its panel: the groups only have a label.
        this.menu.load(this.model as MenuItem[] | undefined, this.id, ({ items }) =>
            Array.isArray(items?.[0]) ? (items as unknown as MenuItem[][]).flat().flatMap((group) => (group.visible === false || group.disabled ? [] : (group.items ?? []))) : []
        );
    }

    /** The items of a group in a panel. */
    protected nodesOf({ items }: MenuItem): ɵMenuNode[] {
        return (items ?? []).flatMap((item) => this.menu.of(item) ?? []);
    }

    private columnOf({ item, parent }: ɵMenuNode): number {
        return (parent!.item.items as unknown as MenuItem[][]).findIndex((column) => column.some(({ items }) => items?.includes(item)));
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

        if (!node || !ɵisUsable(node)) return;
        ɵwhenPointerMoves(event, () => {
            if (!this.opened || this.mobile() || this.menu.active() === node) return;
            this.menu.active.set(node);
            this.menu.open.set(node.children.length ? node : node.parent);
        });
    }

    protected onFocusIn(event: FocusEvent): void {
        const { active, open } = this.menu;

        if (this.list()?.nativeElement.contains(event.relatedTarget as Node)) return;
        if (!active() && !open() && ɵisKeyboardFocus(event.target)) this.menu.move(-Infinity);
    }

    protected onFocusOut(event: FocusEvent): void {
        const to = event.relatedTarget as Node | null;

        if (this.list()?.nativeElement.contains(to)) return;
        this.close();
        // Safari says of its own button that the focus goes nowhere.
        if (to && !this.el.nativeElement.contains(to)) this.mobileActive.set(false);
    }

    protected onDocumentClick({ target }: Event): void {
        if (this.mobileActive() && !this.el.nativeElement.contains(target as Node)) this.hide();
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { menu } = this;
        const { key } = event;
        const active = menu.active();
        const [next, previous] = isRTL(event.target as HTMLElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
        const row = this.orientation === 'horizontal' && !this.mobile();

        if (key === next || key === previous) this.moveAcross(key === next ? 1 : -1, row);
        else if (key === 'ArrowDown' && row && active?.children.length) this.enter(active);
        else if (key === 'ArrowUp' && row && active?.children.length) this.enter(active, Infinity);
        else if (key === 'ArrowDown') menu.move(1);
        else if (key === 'ArrowUp') menu.move(-1);
        else if (key === 'Home') menu.move(-Infinity);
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

    /** To the item, the column or the panel beside this one. */
    private moveAcross(by: number, row: boolean): void {
        const { menu } = this;
        const active = menu.active();

        if (!active) return menu.move(by);
        if (active.parent) {
            const at = this.columnOf(active) + by;
            const to = this.mobile() ? undefined : active.parent.children.find((node) => ɵisUsable(node) && this.columnOf(node) === at);

            if (to) menu.active.set(to);
            else if (row) this.turn(by);
            else if (by < 0) menu.leave();
        } else if (row) {
            if (menu.open()) this.turn(by);
            else menu.move(by);
        } else if (by > 0 && active.children.length) {
            this.enter(active);
        }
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
        this.stopWatching?.();
        this.menu.destroy();
    }
}

@NgModule({
    imports: [MegaMenu, SharedModule],
    exports: [MegaMenu, SharedModule]
})
export class MegaMenuModule {}
