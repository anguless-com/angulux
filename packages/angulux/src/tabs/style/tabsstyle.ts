import { Injectable } from '@angular/core';
import { style as tabs_style } from '@anguless/angulux-styles/tabs';
import { BaseStyle } from '@anguless/angulux/base';

// The active bar slides to the tab the user picked. When the user asks for reduced motion it moves there at once.
const style = /*css*/ `
    ${tabs_style}

    @media (prefers-reduced-motion: reduce) {
        .p-tablist-active-bar {
            transition: none;
        }

        .p-tablist-viewport {
            scroll-behavior: auto;
        }
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-tabs p-component',
        {
            'p-tabs-scrollable': instance.scrollable()
        }
    ]
};

@Injectable()
export class TabsStyle extends BaseStyle {
    name = 'tabs';

    style = style;

    classes = classes;
}

/**
 *
 * Tabs facilitates seamless switching between different views.
 *
 * @module tabsstyle
 *
 */

export enum TabsClasses {
    /**
     * Class name of the root element
     */
    root = 'p-tabs',
    /**
     * Class name of the wrapper element
     */
    list = 'p-tablist',
    /**
     * Class name of the content element
     */
    content = 'p-tablist-content',
    /**
     * Class name of the tab list element
     */
    tablist = 'p-tablist-tab-list',
    /**
     * Class name of the tab list element
     */
    tab = 'p-tab',
    /**
     * Class name of the inkbar element
     */
    inkbar = 'p-tablist-active-bar',
    /**
     * Class name of the navigation buttons
     */
    button = 'p-tablist-nav-button',
    /**
     * Class name of the tab panels wrapper
     */
    tabpanels = 'p-tabpanels',
    /**
     * Class name of the tab panel element
     */
    tabpanel = 'p-tabs-panel'
}

export interface TabsStyle extends BaseStyle {}
