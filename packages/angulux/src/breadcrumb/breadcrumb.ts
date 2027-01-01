import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, EventEmitter, inject, input, Input, NgModule, Output, TemplateRef, ViewEncapsulation } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { Badge } from '@anguless/angulux/badge';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { ChevronRightIcon, HomeIcon } from '@anguless/angulux/icons';
import { Tooltip } from '@anguless/angulux/tooltip';
import { BreadcrumbItemClickEvent, BreadcrumbItemTemplateContext, BreadcrumbPassThrough } from '@anguless/angulux/types/breadcrumb';
import { BreadCrumbStyle } from './style/breadcrumbstyle';

/** The last item is the page when its address is, whatever is asked of the page after the `?` or the `#`. */
const THIS_PAGE: IsActiveMatchOptions = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' };

/**
 * Breadcrumb says where a page stands: the pages above it, each a link, and the page itself.
 *
 * An item with a `routerLink` or a `url` is a link. One with a `command` only is a button, for the
 * keyboard too. One with neither is words, and when it is the last it is the page the reader is on,
 * as is a last item whose `routerLink` is the address of the page: a screen reader says so.
 * @group Components
 */
@Component({
    selector: 'agl-breadcrumb',
    imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, Tooltip, ChevronRightIcon, HomeIcon, Bind, Badge],
    template: `
        <nav [aglBind]="ptm('root')" [class]="cn(cx('root'), styleClass)" [style]="style" [attr.aria-label]="ariaLabel() ?? aria()?.breadcrumb ?? 'Breadcrumb'">
            <ol [class]="cx('list')" [aglBind]="ptm('list')">
                @for (crumb of crumbs(); track $index) {
                    @let item = crumb.item;
                    @let index = crumb.index;
                    @if (!$first) {
                        <li [class]="cx('separator')" [aglBind]="ptm('separator')" aria-hidden="true">
                            @if (separatorTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template" />
                            } @else {
                                <svg data-p-icon="chevron-right" [class]="cx('separatorIcon')" [aglBind]="ptm('separatorIcon')" />
                            }
                        </li>
                    }
                    <li
                        [attr.id]="item.id"
                        [class]="cn(cx(index < 0 ? 'homeItem' : 'item', { menuitem: item }), item.styleClass)"
                        [style]="item.style"
                        aglTooltip
                        [tooltipOptions]="item.tooltipOptions"
                        [pTooltipUnstyled]="unstyled()"
                        [aglBind]="getPTOptions(item, index, index < 0 ? 'homeItem' : 'item')"
                    >
                        @if (itemTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: { $implicit: item }" />
                        } @else if (item.routerLink && !item.disabled) {
                            <a
                                [routerLink]="item.routerLink"
                                [queryParams]="item.queryParams"
                                [queryParamsHandling]="item.queryParamsHandling"
                                [fragment]="item.fragment"
                                [preserveFragment]="item.preserveFragment"
                                [skipLocationChange]="item.skipLocationChange"
                                [replaceUrl]="item.replaceUrl"
                                [state]="item.state"
                                [target]="item.target"
                                routerLinkActive="p-menuitem-link-active"
                                [routerLinkActiveOptions]="item.routerLinkActiveOptions || ($last ? thisPage : { exact: false })"
                                [ariaCurrentWhenActive]="$last ? 'page' : undefined"
                                [class]="cn(cx('itemLink'), item.linkClass)"
                                [style]="item.linkStyle"
                                [attr.aria-label]="nameOf(item, index)"
                                [attr.title]="item.title"
                                [attr.tabindex]="item.tabindex || '0'"
                                [attr.data-automationid]="item.automationId"
                                [aglBind]="getPTOptions(item, index, 'itemLink')"
                                (click)="onClick($event, item)"
                            >
                                <ng-container *ngTemplateOutlet="words; context: { $implicit: item, index }" />
                            </a>
                        } @else {
                            @let role = roleOf(item, $last);
                            @let name = nameOf(item, index);
                            <a
                                [attr.href]="item.disabled ? null : item.url || null"
                                [attr.target]="item.target"
                                [attr.role]="role ?? (name && !item.url ? 'img' : null)"
                                [attr.aria-disabled]="item.disabled && role ? true : null"
                                [attr.aria-current]="$last && !item.disabled && !item.url && !role ? 'page' : null"
                                [class]="cn(cx('itemLink'), item.linkClass)"
                                [style]="item.linkStyle"
                                [attr.aria-label]="name"
                                [attr.title]="item.title"
                                [attr.tabindex]="item.disabled ? '-1' : item.tabindex || (item.url || role ? '0' : '-1')"
                                [attr.data-automationid]="item.automationId"
                                [aglBind]="getPTOptions(item, index, 'itemLink')"
                                (click)="onClick($event, item)"
                                (keydown)="onKeydown($event, role)"
                            >
                                <ng-container *ngTemplateOutlet="words; context: { $implicit: item, index }" />
                            </a>
                        }
                    </li>
                }
            </ol>
        </nav>

        <ng-template #words let-item let-index="index">
            @if (item.icon) {
                <span [class]="cn(cx('itemIcon'), item.icon, item.iconClass)" [style]="item.iconStyle" [aglBind]="getPTOptions(item, index, 'itemIcon')" aria-hidden="true"></span>
            } @else if (index < 0) {
                <svg data-p-icon="home" [class]="cx('itemIcon')" [aglBind]="ptm('itemIcon')" aria-hidden="true" />
            }
            @if (item.label) {
                @if (item.escape !== false) {
                    <span [class]="cn(cx('itemLabel'), item.labelClass)" [style]="item.labelStyle" [aglBind]="getPTOptions(item, index, 'itemLabel')">{{ item.label }}</span>
                } @else {
                    <span [class]="cn(cx('itemLabel'), item.labelClass)" [style]="item.labelStyle" [innerHTML]="item.label" [aglBind]="getPTOptions(item, index, 'itemLabel')"></span>
                }
            }
            @if (item.badge) {
                <agl-badge [styleClass]="item.badgeStyleClass" [value]="item.badge" [pt]="getPTOptions(item, index, 'pcBadge')" [unstyled]="unstyled()" />
            }
        </ng-template>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [BreadCrumbStyle, { provide: PARENT_INSTANCE, useExisting: Breadcrumb }],
    hostDirectives: [Bind]
})
export class Breadcrumb extends BaseComponent<BreadcrumbPassThrough> {
    componentName = 'Breadcrumb';

    bindDirectiveInstance = inject(Bind, { self: true });
    /**
     * The pages above this one, from the top, and this one last.
     * @defaultValue undefined
     * @group Props
     */
    @Input() model: MenuItem[] | undefined;
    /**
     * Inline style of the element that holds the trail.
     * @defaultValue undefined
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the element that holds the trail.
     * @defaultValue undefined
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * The first item, drawn with a house unless it has an `icon`.
     * @defaultValue undefined
     * @group Props
     */
    @Input() home: MenuItem | undefined;
    /**
     * What a screen reader calls the first item. Without it, its `label` or its `title`, or else `aria.home` of the translation, `Home`.
     * @defaultValue undefined
     * @group Props
     */
    @Input() homeAriaLabel: string | undefined;
    /**
     * What a screen reader calls the trail. Without it, `aria.breadcrumb` of the translation, `Breadcrumb`.
     * @defaultValue undefined
     * @group Props
     */
    ariaLabel = input<string | undefined>();
    /**
     * Fired when an item that is not disabled is clicked, or pressed with a key.
     * @param {BreadcrumbItemClickEvent} event - custom click event.
     * @group Emits
     */
    @Output() onItemClick: EventEmitter<BreadcrumbItemClickEvent> = new EventEmitter<BreadcrumbItemClickEvent>();

    /**
     * Custom item template.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<BreadcrumbItemTemplateContext>>('item');

    /**
     * Custom separator template.
     * @group Templates
     */
    separatorTemplate = contentChild<TemplateRef<void>>('separator');

    _componentStyle = inject(BreadCrumbStyle);

    protected thisPage = THIS_PAGE;

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /** What is drawn, the first item at -1. A separator stands between two of these and nowhere else. */
    protected crumbs(): { item: MenuItem; index: number }[] {
        return [this.home, ...(this.model ?? [])].map((item, i) => ({ item: item!, index: i - 1 })).filter(({ item }) => item && item.visible !== false);
    }

    protected aria() {
        return this.config.getTranslation(TranslationKeys.ARIA);
    }

    protected nameOf(item: MenuItem, index: number): string | null {
        return index < 0 ? (this.homeAriaLabel ?? (item.label || item.title ? null : (this.aria()?.home ?? 'Home'))) : null;
    }

    /** What an item without an address is: a button where a click has something to do. A disabled one says what it would be. */
    protected roleOf(item: MenuItem, last: boolean): 'link' | 'button' | null {
        if (item.url || item.routerLink) {
            return item.disabled ? 'link' : null;
        }

        return item.command || (!last && this.onItemClick.observed) ? 'button' : null;
    }

    protected onKeydown(event: KeyboardEvent, role: string | null) {
        // A link without an address is not pressed by the browser.
        if (role === 'button' && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();

            if (!event.repeat) {
                (event.currentTarget as HTMLElement).click();
            }
        }
    }

    onClick(event: MouseEvent, item: MenuItem) {
        if (item.disabled) {
            event.preventDefault();
            return;
        }

        if (!item.url && !item.routerLink) {
            event.preventDefault();
        }

        item.command?.({ originalEvent: event, item });
        this.onItemClick.emit({ originalEvent: event, item });
    }

    getPTOptions(item: MenuItem, index: number, key: string) {
        return this.ptm(key, index < 0 ? undefined : { context: { item, index } });
    }
}

@NgModule({
    imports: [Breadcrumb, SharedModule],
    exports: [Breadcrumb, SharedModule]
})
export class BreadcrumbModule {}
