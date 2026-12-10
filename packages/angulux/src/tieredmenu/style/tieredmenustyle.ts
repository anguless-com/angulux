import { Injectable } from '@angular/core';
import { style as tieredmenu_style } from '@anguless/angulux-styles/tieredmenu';
import { BaseStyle } from '@anguless/angulux/base';

// Right to left, a submenu opens on the left of its item: its arrow points there too. It pointed
// right, away from the submenu and from the key that opens it (upstream).
// In forced colors (Windows high contrast) the browser paints every background with Canvas, and sets its own border
// colours. The item the arrow keys point at, shown only by its background, looked like the others; it gets an outline.
const style = /*css*/ `
${tieredmenu_style}

.p-tieredmenu-submenu-icon:dir(rtl) {
    transform: rotate(180deg);
}

@media (forced-colors: active) {
    .p-tieredmenu-item.p-focus > .p-tieredmenu-item-content {
        outline: 2px solid;
        outline-offset: -2px;
    }
}
`;

const inlineStyles = {
    submenu: ({ instance, processedItem }) => ({ display: instance.isItemActive(processedItem) ? 'flex' : 'none' })
};

const classes = {
    root: ({ instance }) => [
        'p-tieredmenu p-component',
        {
            'p-tieredmenu-overlay': instance.popup,
            'p-tieredmenu-mobile': instance.queryMatches()
        }
    ],
    start: 'p-tieredmenu-start',
    rootList: 'p-tieredmenu-root-list',
    item: ({ instance, processedItem }) => [
        'p-tieredmenu-item',
        {
            'p-tieredmenu-item-active': instance.isItemActive(processedItem),
            'p-focus': instance.isItemFocused(processedItem),
            'p-disabled': instance.isItemDisabled(processedItem)
        }
    ],
    itemContent: 'p-tieredmenu-item-content',
    itemLink: 'p-tieredmenu-item-link',
    itemIcon: 'p-tieredmenu-item-icon',
    itemLabel: 'p-tieredmenu-item-label',
    itemBadge: 'p-menuitem-badge',
    submenuIcon: 'p-tieredmenu-submenu-icon',
    submenu: 'p-tieredmenu-submenu',
    separator: 'p-tieredmenu-separator',
    end: 'p-tieredmenu-end'
};

@Injectable()
export class TieredMenuStyle extends BaseStyle {
    name = 'tieredmenu';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * TieredMenu displays submenus in nested overlays.
 *
 * @module tieredmenustyle
 *
 */
export enum TieredMenuClasses {
    /**
     * Class name of the root element
     */
    root = 'p-tieredmenu',
    /**
     * Class name of the start element
     */
    start = 'p-tieredmenu-start',
    /**
     * Class name of the root list element
     */
    rootList = 'p-tieredmenu-root-list',
    /**
     * Class name of the item element
     */
    item = 'p-tieredmenu-item',
    /**
     * Class name of the item content element
     */
    itemContent = 'p-tieredmenu-item-content',
    /**
     * Class name of the item link element
     */
    itemLink = 'p-tieredmenu-item-link',
    /**
     * Class name of the item icon element
     */
    itemIcon = 'p-tieredmenu-item-icon',
    /**
     * Class name of the item label element
     */
    itemLabel = 'p-tieredmenu-item-label',
    /**
     * Class name of the submenu icon element
     */
    submenuIcon = 'p-tieredmenu-submenu-icon',
    /**
     * Class name of the submenu element
     */
    submenu = 'p-tieredmenu-submenu',
    /**
     * Class name of the separator element
     */
    separator = 'p-tieredmenu-separator',
    /**
     * Class name of the end element
     */
    end = 'p-tieredmenu-end'
}

export interface TieredMenuStyle extends BaseStyle {}
