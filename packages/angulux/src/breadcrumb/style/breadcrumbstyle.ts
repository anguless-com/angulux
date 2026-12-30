import { Injectable } from '@angular/core';
import { style as breadcrumb_style } from '@anguless/angulux-styles/breadcrumb';
import { BaseStyle } from '@anguless/angulux/base';

const style = /*css*/ `
    ${breadcrumb_style}

    /* The element is one of its own name, which a browser lays out as a word in a line: a margin above it did nothing. */
    agl-breadcrumb {
        display: block;
    }
`;

const classes = {
    root: () => ['p-breadcrumb p-component'],
    list: 'p-breadcrumb-list',
    homeItem: ({ menuitem }) => ['p-breadcrumb-home-item', { 'p-disabled': menuitem?.disabled }],
    separator: 'p-breadcrumb-separator',
    separatorIcon: 'p-breadcrumb-separator-icon',
    item: ({ menuitem }) => ['p-breadcrumb-item', { 'p-disabled': menuitem.disabled }],
    itemLink: 'p-breadcrumb-item-link',
    itemIcon: 'p-breadcrumb-item-icon',
    itemLabel: 'p-breadcrumb-item-label'
};

@Injectable()
export class BreadCrumbStyle extends BaseStyle {
    name = 'breadcrumb';

    style = style;

    classes = classes;
}

/**
 *
 * Breadcrumb says where a page stands: the pages above it, each a link, and the page itself.
 *
 * @module breadcrumbstyle
 *
 */
export enum BreadcrumbClasses {
    /**
     * Class name of the root element
     */
    root = 'p-breadcrumb',
    /**
     * Class name of the list element
     */
    list = 'p-breadcrumb-list',
    /**
     * Class name of the home item element
     */
    homeItem = 'p-breadcrumb-home-item',
    /**
     * Class name of the separator element
     */
    separator = 'p-breadcrumb-separator',
    /**
     * Class name of the separator icon element
     */
    separatorIcon = 'p-breadcrumb-separator-icon',
    /**
     * Class name of the item element
     */
    item = 'p-breadcrumb-item',
    /**
     * Class name of the item link element
     */
    itemLink = 'p-breadcrumb-item-link',
    /**
     * Class name of the item icon element
     */
    itemIcon = 'p-breadcrumb-item-icon',
    /**
     * Class name of the item label element
     */
    itemLabel = 'p-breadcrumb-item-label'
}

export interface BreadcrumbStyle extends BaseStyle {}
