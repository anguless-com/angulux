import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/megamenu';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => [
        'p-megamenu p-component',
        {
            'p-megamenu-mobile': instance.mobile(),
            'p-megamenu-mobile-active': instance.mobileActive(),
            'p-megamenu-horizontal': instance.orientation === 'horizontal',
            'p-megamenu-vertical': instance.orientation === 'vertical'
        }
    ],
    start: 'p-megamenu-start',
    button: 'p-megamenu-button',
    rootList: 'p-megamenu-root-list',
    submenuLabel: ({ group }) => ['p-megamenu-submenu-label', { 'p-disabled': group.disabled }],
    item: ({ instance, node }) => [
        'p-megamenu-item',
        {
            'p-megamenu-item-active': instance.menu.isOpen(node),
            'p-focus': instance.menu.active() === node,
            'p-disabled': node.item.disabled
        }
    ],
    itemContent: 'p-megamenu-item-content',
    itemLink: 'p-megamenu-item-link',
    itemIcon: 'p-megamenu-item-icon',
    itemLabel: 'p-megamenu-item-label',
    submenuIcon: 'p-megamenu-submenu-icon',
    overlay: 'p-megamenu-overlay',
    grid: 'p-megamenu-grid',
    // Columns share the width; one with another number of them has no class of its own.
    column: ({ instance, node }) => (instance.mobile() ? 'p-megamenu-col-12' : ({ 1: 'p-megamenu-col-12', 2: 'p-megamenu-col-6', 3: 'p-megamenu-col-4', 4: 'p-megamenu-col-3', 6: 'p-megamenu-col-2' }[node.item.items.length as number] ?? '')),
    submenu: 'p-megamenu-submenu',
    separator: 'p-megamenu-separator',
    end: 'p-megamenu-end'
};

@Injectable()
export class MegaMenuStyle extends BaseStyle {
    name = 'megamenu';

    style = style;

    classes = classes;
}

/**
 *
 * MegaMenu is navigation component that displays submenus together.
 *
 * @module megamenustyle
 *
 */

export enum MegaMenuClasses {
    /**
     * Class name of the root element
     */
    root = 'p-megamenu',
    /**
     * Class name of the start element
     */
    start = 'p-megamenu-start',
    /**
     * Class name of the button element
     */
    button = 'p-megamenu-button',
    /**
     * Class name of the root list element
     */
    rootList = 'p-megamenu-root-list',
    /**
     * Class name of the submenu item element
     */
    submenuItem = 'p-megamenu-submenu-item',
    /**
     * Class name of the item element
     */
    item = 'p-megamenu-item',
    /**
     * Class name of the item content element
     */
    itemContent = 'p-megamenu-item-content',
    /**
     * Class name of the item link element
     */
    itemLink = 'p-megamenu-item-link',
    /**
     * Class name of the item icon element
     */
    itemIcon = 'p-megamenu-item-icon',
    /**
     * Class name of the item label element
     */
    itemLabel = 'p-megamenu-item-label',
    /**
     * Class name of the submenu icon element
     */
    submenuIcon = 'p-megamenu-submenu-icon',
    /**
     * Class name of the panel element
     */
    panel = 'p-megamenu-panel',
    /**
     * Class name of the grid element
     */
    grid = 'p-megamenu-grid',
    /**
     * Class name of the submenu element
     */
    submenu = 'p-megamenu-submenu',
    /**
     * Class name of the submenu item label element
     */
    submenuItemLabel = 'p-megamenu-submenu-item-label',
    /**
     * Class name of the separator element
     */
    separator = 'p-megamenu-separator',
    /**
     * Class name of the end element
     */
    end = 'p-megamenu-end'
}

export interface MegaMenuStyle extends BaseStyle {}
