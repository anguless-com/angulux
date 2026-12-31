import { NgTemplateOutlet } from '@angular/common';
import { afterRenderEffect, booleanAttribute, Component, computed, contentChild, inject, Input, input, NgModule, numberAttribute, SimpleChanges, TemplateRef, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MotionOptions } from '@anguless/angulux-motion';
import { isPrintableCharacter, isRTL, uuid } from '@anguless/angulux-utils';
import { MenuItem, SharedModule, ɵisUsable, ɵMenuNavigation, ɵMenuNode } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵisKeyboardFocus } from '@anguless/angulux/dom';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { ChevronRightIcon } from '@anguless/angulux/icons/chevronright';
import { MotionModule } from '@anguless/angulux/motion';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { PanelMenuItemTemplateContext, PanelMenuPassThrough } from '@anguless/angulux/types/panelmenu';
import { PanelMenuStyle } from './style/panelmenustyle';

/**
 * PanelMenu is a menu of panels that open under their header, for the pages of an application.
 *
 * Each header is a stop for Tab, and so are the items of an open panel, as a tree. The arrow keys go
 * through all that is shown.
 * @group Components
 */
@Component({
    selector: 'agl-panelMenu, agl-panelmenu, agl-panel-menu',
    imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, Bind, ChevronDownIcon, ChevronRightIcon, MotionModule, TooltipModule],
    template: `
        <ng-template #content let-node>
            @if (node.children.length) {
                @if (node.parent ? submenuIconTemplate() : headerIconTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else if (node.item.expanded) {
                    <svg data-p-icon="chevron-down" [class]="cx('submenuIcon')" aria-hidden="true" [aglBind]="getPTOptions(node, 'submenuIcon')" />
                } @else {
                    <svg data-p-icon="chevron-right" [class]="cx('submenuIcon')" aria-hidden="true" [aglBind]="getPTOptions(node, 'submenuIcon')" />
                }
            }
            @if (node.item.icon) {
                <span [class]="cn(cx(part(node, 'Icon')), node.item.icon, node.item.iconClass)" [style]="node.item.iconStyle" aria-hidden="true" [aglBind]="getPTOptions(node, part(node, 'Icon'))"></span>
            }
            @if (node.item.escape !== false) {
                <span [class]="cn(cx(part(node, 'Label')), node.item.labelClass)" [style]="node.item.labelStyle" [aglBind]="getPTOptions(node, part(node, 'Label'))">{{ node.item.label }}</span>
            } @else {
                <span [class]="cn(cx(part(node, 'Label')), node.item.labelClass)" [style]="node.item.labelStyle" [innerHTML]="node.item.label" [aglBind]="getPTOptions(node, part(node, 'Label'))"></span>
            }
            @if (node.item.badge) {
                &ngsp;<span [class]="cn(cx('badge'), node.item.badgeStyleClass)">{{ node.item.badge }}</span>
            }
        </ng-template>
        <ng-template #link let-node>
            @if (itemTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { $implicit: node.item }" />
            } @else if (node.item.routerLink && !node.item.disabled) {
                <a
                    [routerLink]="node.item.routerLink"
                    [queryParams]="node.item.queryParams"
                    [fragment]="node.item.fragment"
                    [queryParamsHandling]="node.item.queryParamsHandling"
                    [preserveFragment]="node.item.preserveFragment"
                    [skipLocationChange]="node.item.skipLocationChange"
                    [replaceUrl]="node.item.replaceUrl"
                    [state]="node.item.state"
                    routerLinkActive="p-panelmenu-item-link-active"
                    [routerLinkActiveOptions]="node.item.routerLinkActiveOptions || { exact: false }"
                    ariaCurrentWhenActive="page"
                    [target]="node.item.target"
                    [class]="cn(cx(part(node, 'Link')), node.item.linkClass)"
                    [style]="node.item.linkStyle"
                    [attr.title]="node.item.title"
                    [attr.data-automationid]="node.item.automationId"
                    [attr.id]="node.parent ? null : node.id + '_header'"
                    [attr.tabindex]="node.parent ? -1 : tabindex"
                    [attr.aria-expanded]="!node.parent && node.children.length ? !!node.item.expanded : null"
                    [attr.aria-controls]="!node.parent && node.children.length ? node.id + '_content' : null"
                    [aglBind]="getPTOptions(node, part(node, 'Link'))"
                >
                    <ng-container *ngTemplateOutlet="content; context: { $implicit: node }" />
                </a>
            } @else {
                <a
                    [attr.href]="node.item.disabled ? null : node.item.url"
                    [attr.target]="node.item.target"
                    [class]="cn(cx(part(node, 'Link')), node.item.linkClass)"
                    [style]="node.item.linkStyle"
                    [attr.title]="node.item.title"
                    [attr.data-automationid]="node.item.automationId"
                    [attr.id]="linked(node) ? node.id + '_header' : null"
                    [attr.tabindex]="linked(node) ? tabindex : node.item.url ? -1 : null"
                    [attr.aria-expanded]="linked(node) && node.children.length ? !!node.item.expanded : null"
                    [attr.aria-controls]="linked(node) && node.children.length ? node.id + '_content' : null"
                    [aglBind]="getPTOptions(node, part(node, 'Link'))"
                >
                    <ng-container *ngTemplateOutlet="content; context: { $implicit: node }" />
                </a>
            }
        </ng-template>
        <ng-template #items let-nodes>
            @for (node of nodes; track node.id) {
                @if (node.item.visible === false) {
                } @else if (node.item.separator) {
                    <li [class]="cn(cx('separator'), node.item.styleClass)" [style]="node.item.style" role="none" [aglBind]="ptm('separator')"></li>
                } @else {
                    <!-- The item is its line: the list it opens is not part of its name. -->
                    <li
                        [class]="cn(cx('item', { node }), node.item.styleClass)"
                        [style]="node.item.style"
                        role="none"
                        [attr.data-p-focused]="menu.active() === node"
                        [attr.data-p-disabled]="!!node.item.disabled"
                        [aglBind]="getPTOptions(node, 'item')"
                    >
                        <div
                            [attr.id]="node.id"
                            [class]="cx('itemContent')"
                            role="treeitem"
                            [attr.aria-label]="node.name"
                            [attr.aria-level]="node.level"
                            [attr.aria-disabled]="node.item.disabled || null"
                            [attr.aria-selected]="menu.active() === node"
                            [attr.aria-expanded]="node.children.length ? !!node.item.expanded : null"
                            [attr.aria-owns]="node.children.length ? node.id + '_group' : null"
                            [aglTooltip]="node.item.tooltip"
                            [tooltipOptions]="node.item.tooltipOptions"
                            [pTooltipUnstyled]="unstyled()"
                            [aglBind]="getPTOptions(node, 'itemContent')"
                        >
                            <ng-container *ngTemplateOutlet="link; context: { $implicit: node }" />
                        </div>
                        @if (node.children.length) {
                            <div [class]="cx('contentContainer')" [aglMotion]="!!node.item.expanded" aglMotionName="p-collapsible" [aglMotionOptions]="computedMotionOptions()" [aglBind]="ptm('contentContainer')">
                                <div [class]="cx('contentWrapper')" [aglBind]="ptm('contentWrapper')">
                                    <ul [attr.id]="node.id + '_group'" role="group" [class]="cx('submenu')" [aglBind]="ptm('submenu')">
                                        <ng-container *ngTemplateOutlet="items; context: { $implicit: node.children }" />
                                    </ul>
                                </div>
                            </div>
                        }
                    </li>
                }
            }
        </ng-template>
        @for (node of menu.roots(); track node.id) {
            @if (node.item.visible !== false && !node.item.separator) {
                <div [class]="cn(cx('panel'), node.item.headerClass)" [style]="node.item.style" [aglBind]="ptm('panel')">
                    <div
                        [class]="cn(cx('header', { node }), node.item.styleClass)"
                        [attr.id]="linked(node) ? null : node.id + '_header'"
                        [attr.role]="linked(node) ? null : 'button'"
                        [attr.tabindex]="linked(node) ? null : node.item.disabled ? -1 : tabindex"
                        [attr.aria-label]="linked(node) ? null : node.name"
                        [attr.aria-disabled]="!linked(node) && node.item.disabled ? true : null"
                        [attr.aria-expanded]="!linked(node) && node.children.length ? !!node.item.expanded : null"
                        [attr.aria-controls]="!linked(node) && node.children.length ? node.id + '_content' : null"
                        [attr.data-node]="node.id"
                        [attr.data-p-highlight]="!!node.item.expanded"
                        [attr.data-p-disabled]="!!node.item.disabled"
                        [aglTooltip]="node.item.tooltip"
                        [tooltipOptions]="node.item.tooltipOptions"
                        [pTooltipUnstyled]="unstyled()"
                        [aglBind]="getPTOptions(node, 'header')"
                    >
                        <div [class]="cx('headerContent')" [aglBind]="getPTOptions(node, 'headerContent')">
                            <ng-container *ngTemplateOutlet="link; context: { $implicit: node }" />
                        </div>
                    </div>
                    @if (node.children.length) {
                        <div
                            role="region"
                            [attr.id]="node.id + '_content'"
                            [attr.aria-labelledby]="node.id + '_header'"
                            [class]="cx('contentContainer')"
                            [aglMotion]="!!node.item.expanded"
                            aglMotionName="p-collapsible"
                            [aglMotionOptions]="computedMotionOptions()"
                            [aglBind]="ptm('contentContainer')"
                        >
                            <div [class]="cx('contentWrapper')" [aglBind]="ptm('contentWrapper')">
                                <div [class]="cx('content')" [aglBind]="ptm('content')">
                                    <ul
                                        role="tree"
                                        [attr.id]="node.id + '_list'"
                                        [attr.tabindex]="tabindex"
                                        [attr.aria-label]="node.name"
                                        [attr.aria-activedescendant]="activeIn(node)"
                                        [class]="cx('rootList')"
                                        [aglBind]="ptm('rootList')"
                                    >
                                        <ng-container *ngTemplateOutlet="items; context: { $implicit: node.children }" />
                                    </ul>
                                </div>
                            </div>
                        </div>
                    }
                </div>
            }
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [PanelMenuStyle, { provide: PARENT_INSTANCE, useExisting: PanelMenu }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(click)': 'onClick($event)',
        '(keydown)': 'onKeyDown($event)',
        '(focusin)': 'onFocusIn($event)',
        '(focusout)': 'menu.active.set(null)'
    },
    hostDirectives: [Bind]
})
export class PanelMenu extends BaseComponent<PanelMenuPassThrough> {
    componentName = 'PanelMenu';

    _componentStyle = inject(PanelMenuStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The items. Those of the menu itself are the headers; `expanded` says whether one is open.
     * @group Props
     */
    @Input() model: MenuItem[] | undefined;
    /**
     * Style class of the menu.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether several panels can be open at once.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) multiple: boolean = false;
    /**
     * Transition of the panels.
     * @deprecated Use `motionOptions` instead.
     * @group Props
     */
    @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    /**
     * Options of the animation.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Id of the menu.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * Place of the headers in the order of Tab.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined = 0;
    /**
     * Icon of an item with items of its own.
     * @group Templates
     */
    submenuIconTemplate = contentChild<TemplateRef<void>>('submenuicon', { descendants: false });
    /**
     * Icon of a header with items.
     * @group Templates
     */
    headerIconTemplate = contentChild<TemplateRef<void>>('headericon', { descendants: false });
    /**
     * Content of an item, headers included.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<PanelMenuItemTemplateContext>>('item', { descendants: false });

    protected readonly menu = new ɵMenuNavigation();

    protected readonly computedMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('motion'), ...this.motionOptions() }));

    constructor() {
        super();
        afterRenderEffect(() => this.document.getElementById(this.menu.active()?.id ?? '')?.scrollIntoView({ block: 'nearest' }));
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
        this.menu.load(this.model, this.id);
    }

    onChanges({ model }: SimpleChanges): void {
        if (model && this.id) this.menu.load(this.model, this.id);
    }

    /**
     * Closes every panel.
     * @group Method
     */
    collapseAll(): void {
        this.model?.forEach((item) => (item.expanded = false));
        this.cd.markForCheck();
    }

    /** Whether the link of a header is what has the focus, and not the header. */
    protected linked({ item, parent }: ɵMenuNode): boolean {
        return !parent && !item.disabled && !!(item.routerLink || item.url) && !this.itemTemplate();
    }

    protected part(node: ɵMenuNode, name: string): string {
        return (node.parent ? 'item' : 'header') + name;
    }

    /** Id of the marked item, for the tree it is in. */
    protected activeIn(panel: ɵMenuNode): string | null {
        const active = this.menu.active();

        return active && this.menu.root(active) === panel ? active.id : null;
    }

    /** The header an event is about. */
    private headerAt(target: EventTarget | null): ɵMenuNode | undefined {
        const id = (target as Element).closest<HTMLElement>('[data-node]')?.dataset['node'];

        return this.menu.roots().find((node) => node.id === id);
    }

    private toggle(node: ɵMenuNode, expanded = !node.item.expanded): void {
        if (!node.parent && !this.multiple && expanded) for (const { item } of this.menu.roots()) item.expanded = item === node.item;
        node.item.expanded = expanded;
        this.cd.markForCheck();
    }

    protected onClick(event: MouseEvent): void {
        const node = this.headerAt(event.target) ?? this.menu.at(event.target);

        if (!node) return;
        if (!ɵisUsable(node)) {
            event.preventDefault();

            return;
        }
        node.item.command?.({ originalEvent: event, item: node.item });
        if (node.children.length) this.toggle(node);
        if (node.parent) this.focus(node);
        // Safari does not give it to a link that is clicked.
        else this.focusHeader(node);
    }

    protected onFocusIn({ target }: FocusEvent): void {
        const panel = this.menu.roots().find(({ id }) => (target as Element).id === id + '_list');

        if (panel && !this.menu.active() && ɵisKeyboardFocus(target)) this.menu.move(-Infinity, this.shown(panel));
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const { menu } = this;
        const target = event.target as HTMLElement;
        const header = this.headerAt(target);
        const { key } = event;

        if (header ? target.id !== header.id + '_header' : target.getAttribute('role') !== 'tree') return;

        const active = header ?? menu.active();
        const steps = { ArrowDown: 1, ArrowUp: -1, Home: -Infinity, End: Infinity }[key];
        const [open, close] = isRTL(target) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];

        if (steps) {
            this.move(active, steps);
        } else if (key === open && active && !header) {
            if (!active.children.length) return;
            if (active.item.expanded) menu.move(-Infinity, active.children);
            else this.toggle(active, true);
        } else if (key === close && active && !header) {
            if (active.children.length && active.item.expanded) this.toggle(active, false);
            else if (active.parent!.parent) menu.active.set(active.parent);
        } else if (key === 'Enter' || key === ' ') {
            // A link does it by itself, and only with Enter.
            if (header && this.linked(header)) return;
            if (header) target.click();
            else if (!event.repeat) menu.press(this.document);
        } else {
            if (!header && active && isPrintableCharacter(key) && !event.metaKey && !event.ctrlKey) menu.search(key, this.shown(menu.root(active)));

            return;
        }
        event.preventDefault();
    }

    /** The items under one that are shown. */
    private shown(node: ɵMenuNode): ɵMenuNode[] {
        return node.item.expanded && !node.item.disabled ? node.children.filter(({ item }) => item.visible !== false).flatMap((child) => [child, ...this.shown(child)]) : [];
    }

    /** Goes so many places on, from a header to the items of its panel and to the next header. */
    private move(from: ɵMenuNode | null, by: number): void {
        const roots = this.menu.roots().filter(ɵisUsable);
        // Home and End of a tree stay in it, those of a header go to another header.
        const among = Number.isFinite(by) ? roots.flatMap((root) => [root, ...this.shown(root).filter(ɵisUsable)]) : from?.parent ? this.shown(this.menu.root(from)).filter(ɵisUsable) : roots;
        const to = among[Math.min(among.length - 1, Math.max(0, among.indexOf(from!) + by))];

        if (to?.parent) this.focus(to);
        else if (to) this.focusHeader(to);
    }

    private focusHeader(node: ɵMenuNode): void {
        this.document.getElementById(node.id + '_header')?.focus();
    }

    private focus(node: ɵMenuNode): void {
        const list = this.document.getElementById(this.menu.root(node).id + '_list');

        // The list that loses the focus unmarks its item first.
        if (list !== this.document.activeElement) list?.focus({ preventScroll: true });
        this.menu.active.set(node);
    }

    protected getPTOptions(node: ɵMenuNode, key: string) {
        const { item, index } = node;

        return this.ptm(key, { context: { item, index, active: !!item.expanded, focused: this.menu.active() === node, disabled: !!item.disabled } });
    }

    onDestroy(): void {
        this.menu.destroy();
    }
}

@NgModule({
    imports: [PanelMenu, SharedModule],
    exports: [PanelMenu, SharedModule]
})
export class PanelMenuModule {}
