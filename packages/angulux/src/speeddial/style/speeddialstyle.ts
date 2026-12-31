import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/speeddial';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => [
        `p-speeddial p-component p-speeddial-${instance.type}`,
        {
            [`p-speeddial-direction-${instance.direction}`]: instance.type !== 'circle',
            'p-speeddial-open': instance.visible,
            'p-disabled': instance.disabled
        }
    ],
    pcButton: ({ instance }) => [
        'p-button-icon-only p-speeddial-button p-button-rounded',
        {
            'p-speeddial-rotate': instance.rotateAnimation && !instance.hideIcon
        }
    ],
    list: 'p-speeddial-list',
    item: ({ instance, i }) => ['p-speeddial-item', { 'p-focus': instance.active === i }],
    pcAction: 'p-speeddial-action',
    actionIcon: 'p-speeddial-action-icon',
    mask: 'p-speeddial-mask p-overlay-mask'
};

@Injectable()
export class SpeedDialStyle extends BaseStyle {
    name = 'speeddial';

    style = style;

    classes = classes;
}

/**
 *
 * When pressed, a floating action button can display multiple primary actions that can be performed on a page.
 *
 *
 * @module speeddialstyle
 *
 */
export enum SpeedDialClasses {
    /**
     * Class name of the root element
     */
    root = 'p-speeddial',
    /**
     * Class name of the button element
     */
    pcButton = 'p-speeddial-button',
    /**
     * Class name of the list element
     */
    list = 'p-speeddial-list',
    /**
     * Class name of the item element
     */
    item = 'p-speeddial-item',
    /**
     * Class name of the action element
     */
    pcAction = 'p-speeddial-action',
    /**
     * Class name of the action icon element
     */
    actionIcon = 'p-speeddial-action-icon',
    /**
     * Class name of the mask element
     */
    mask = 'p-speeddial-mask'
}

export interface SpeedDialStyle extends BaseStyle {}
