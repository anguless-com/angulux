import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, ElementRef, EventEmitter, inject, Input, NgModule, Output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { uuid } from '@anguless/angulux-utils';
import { MenuItem, SharedModule } from '@anguless/angulux/api';
import { Badge } from '@anguless/angulux/badge';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Ripple } from '@anguless/angulux/ripple';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { DockItemTemplateContext, DockPassThrough } from '@anguless/angulux/types/dock';
import { DockStyle } from './style/dockstyle';

/**
 * Dock is a menu of pictures at an edge of its container. Each item needs a `label`: it is what a
 * screen reader says, and what `tooltipOptions` can show.
 * @group Components
 */
@Component({
    selector: 'agl-dock',
    imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, Ripple, TooltipModule, Bind, Badge],
    template: `
        <ng-template #content let-item let-index="index">
            @if (itemTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { $implicit: item }" />
            } @else if (item.icon) {
                <span [class]="cn(cx('itemIcon'), item.icon, item.iconClass)" [style]="item.iconStyle" [aglBind]="getPTOptions(item, index, 'itemIcon')" aria-hidden="true"></span>
            }
            @if (item.badge) {
                <agl-badge [styleClass]="item.badgeStyleClass" [value]="item.badge" [pt]="getPTOptions(item, index, 'pcBadge')" [unstyled]="unstyled()" />
            }
        </ng-template>
        <div [class]="cx('listContainer')" [aglBind]="ptm('listContainer')">
            <ul
                #list
                [attr.id]="menuId + '_list'"
                [class]="cx('list')"
                role="menu"
                [attr.aria-orientation]="horizontal ? 'horizontal' : 'vertical'"
                [attr.aria-activedescendant]="focusedId()"
                tabindex="0"
                [attr.aria-label]="ariaLabel"
                [attr.aria-labelledby]="ariaLabelledBy"
                (focus)="onListFocus($event)"
                (blur)="onListBlur($event)"
                (keydown)="onListKeyDown($event)"
                (click)="onListClick($event)"
                [aglBind]="ptm('list')"
            >
                @for (item of model; track item; let i = $index) {
                    @if (item.visible !== false) {
                        <li
                            [attr.id]="itemId(item, i)"
                            [class]="cn(cx('item', { item, id: itemId(item, i) }), item.styleClass)"
                            [style]="item.style"
                            role="menuitem"
                            [attr.aria-label]="nameOf(item)"
                            [attr.aria-disabled]="item.disabled || null"
                            [aglBind]="getPTOptions(item, i, 'item')"
                            [attr.data-p-focused]="isItemActive(itemId(item, i))"
                            [attr.data-p-disabled]="!!item.disabled"
                        >
                            <div [class]="cx('itemContent')" [aglBind]="getPTOptions(item, i, 'itemContent')">
                                @if (item.routerLink && !item.disabled) {
                                    <a
                                        aglRipple
                                        [routerLink]="item.routerLink"
                                        [queryParams]="item.queryParams"
                                        [class]="cn(cx('itemLink'), item.linkClass)"
                                        [style]="item.linkStyle"
                                        routerLinkActive="router-link-active"
                                        [routerLinkActiveOptions]="item.routerLinkActiveOptions || { exact: false }"
                                        [target]="item.target"
                                        [attr.title]="item.title"
                                        [attr.data-automationid]="item.automationId"
                                        tabindex="-1"
                                        aglTooltip
                                        [tooltipOptions]="item.tooltipOptions"
                                        [pTooltipUnstyled]="unstyled()"
                                        [fragment]="item.fragment"
                                        [queryParamsHandling]="item.queryParamsHandling"
                                        [preserveFragment]="item.preserveFragment"
                                        [skipLocationChange]="item.skipLocationChange"
                                        [replaceUrl]="item.replaceUrl"
                                        [state]="item.state"
                                        [aglBind]="getPTOptions(item, i, 'itemLink')"
                                    >
                                        <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                    </a>
                                } @else {
                                    <a
                                        aglRipple
                                        [attr.href]="item.disabled ? null : item.url"
                                        [class]="cn(cx('itemLink'), item.linkClass)"
                                        [style]="item.linkStyle"
                                        [attr.target]="item.target"
                                        [attr.title]="item.title"
                                        [attr.data-automationid]="item.automationId"
                                        tabindex="-1"
                                        aglTooltip
                                        [tooltipOptions]="item.tooltipOptions"
                                        [pTooltipUnstyled]="unstyled()"
                                        [aglBind]="getPTOptions(item, i, 'itemLink')"
                                    >
                                        <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                    </a>
                                }
                            </div>
                        </li>
                    }
                }
            </ul>
        </div>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [DockStyle, { provide: PARENT_INSTANCE, useExisting: Dock }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.id]': 'id'
    },
    hostDirectives: [Bind]
})
export class Dock extends BaseComponent<DockPassThrough> {
    componentName = 'Dock';

    _componentStyle = inject(DockStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Id of the element. The ids of its list and of its items begin with it.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * The items.
     * @group Props
     */
    @Input() model: MenuItem[] | undefined | null = null;
    /**
     * Edge of the container that the dock stands at.
     * @defaultValue bottom
     * @group Props
     */
    @Input() position: 'bottom' | 'top' | 'left' | 'right' = 'bottom';
    /**
     * What the menu is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Width of the screen from which down the dock scrolls when its items do not fit.
     * @defaultValue 960px
     * @group Props
     */
    @Input() breakpoint: string | undefined = '960px';
    /**
     * Id of the element that names the menu for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Emits when the menu gets the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Emits when the menu loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<FocusEvent> = new EventEmitter<FocusEvent>();
    /**
     * Content of an item, in place of its icon.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<DockItemTemplateContext>>('item', { descendants: false });

    private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

    private readonly ownId = uuid('pn_id_');

    readonly queryMatches = signal(false);

    protected readonly focusedId = signal<string | null>(null);

    private stopWatching: (() => void) | undefined;

    protected get menuId(): string {
        return this.id || this.ownId;
    }

    protected get horizontal(): boolean {
        return this.position === 'top' || this.position === 'bottom';
    }

    onInit(): void {
        if (isPlatformBrowser(this.platformId)) {
            const query = this.document.defaultView!.matchMedia(`(max-width: ${this.breakpoint})`);

            this.queryMatches.set(query.matches);
            this.stopWatching = this.renderer.listen(query, 'change', () => this.queryMatches.set(query.matches));
        }
    }

    onDestroy(): void {
        this.stopWatching?.();
    }

    itemId(item: MenuItem, index: number): string {
        return item.id ?? `${this.menuId}_${index}`;
    }

    isItemActive(id: string): boolean {
        return id === this.focusedId();
    }

    /** Its badge is read with it. */
    protected nameOf({ label, badge }: MenuItem): string | null {
        return [label, badge].filter(Boolean).join(' ') || null;
    }

    protected onListClick(event: Event): void {
        const id = (event.target as Element).closest('li[role=menuitem]')?.id;
        const item = this.model?.find((item, index) => this.itemId(item, index) === id);

        if (item?.disabled) event.preventDefault();
        else item?.command?.({ originalEvent: event, item });
    }

    /** The items that can be used, as they lie on the page. */
    private get items(): HTMLElement[] {
        return [...this.list().nativeElement.querySelectorAll<HTMLElement>(':scope > li[data-p-disabled=false]')];
    }

    protected onListFocus(event: FocusEvent): void {
        this.focusItem(0);
        this.onFocus.emit(event);
    }

    protected onListBlur(event: FocusEvent): void {
        this.focusedId.set(null);
        this.onBlur.emit(event);
    }

    protected onListKeyDown(event: KeyboardEvent): void {
        const { items } = this;
        const at = items.findIndex(({ id }) => id === this.focusedId());
        const forward = this.horizontal ? (getComputedStyle(this.el.nativeElement).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
        const back = this.horizontal ? (forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';

        switch (event.key) {
            case forward:
                this.focusItem(at + 1);
                break;
            case back:
                this.focusItem(at - 1);
                break;
            case 'Home':
                this.focusItem(0);
                break;
            case 'End':
                this.focusItem(items.length - 1);
                break;
            case 'Enter':
            case ' ':
                (items[at]?.querySelector<HTMLElement>('a, button') ?? items[at])?.click();
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    private focusItem(index: number): void {
        const { items } = this;
        const item = items[Math.max(0, Math.min(index, items.length - 1))];

        this.focusedId.set(item?.id ?? null);
        item?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    protected getPTOptions(item: MenuItem, index: number, key: string) {
        return this.ptm(key, { context: { item, index } });
    }
}

@NgModule({
    imports: [Dock, SharedModule],
    exports: [Dock, SharedModule]
})
export class DockModule {}
