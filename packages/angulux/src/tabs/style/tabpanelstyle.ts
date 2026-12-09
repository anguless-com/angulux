import { Injectable } from '@angular/core';
import { BaseStyle } from '@anguless/angulux/base';

// The host is the panel, and a custom element is inline: around block content its focus ring, drawn by the Tabs
// theme for .p-tabpanel:focus-visible, had no box to follow, so a panel reached with Tab showed no focus. The
// hidden panels keep the display: none of their hidden attribute, and :where() leaves the rule no specificity,
// so any display an app gives .p-tabpanel still wins.
const css = /*css*/ `
:where(.p-tabpanel:not([hidden])) {
    display: block;
}
`;

const classes = {
    root: ({ instance }) => [
        'p-tabpanel',
        {
            'p-tabpanel-active': instance.active()
        }
    ]
};

@Injectable()
export class TabPanelStyle extends BaseStyle {
    name = 'tabpanel';

    css = css;

    classes = classes;
}

/**
 *
 * Tab is a helper component for Tabs component.
 *
 * @module tabstyle
 *
 */

export enum TabPanelClasses {
    /**
     * Class name of the root element
     */
    root = 'p-tabpanel'
}

export interface TabPanelStyle extends BaseStyle {}
