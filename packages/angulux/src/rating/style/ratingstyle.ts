import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/rating';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => [
        'p-rating',
        {
            'p-readonly': instance.readonly,
            'p-disabled': instance.$disabled()
        }
    ],
    option: ({ instance, star }) => [
        'p-rating-option',
        {
            'p-rating-option-active': star <= instance.modelValue()
        }
    ],
    onIcon: ({ instance }) => ['p-rating-icon p-rating-on-icon', { 'p-invalid': instance.$invalid() }],
    offIcon: ({ instance }) => ['p-rating-icon p-rating-off-icon', { 'p-invalid': instance.$invalid() }]
};

@Injectable()
export class RatingStyle extends BaseStyle {
    name = 'rating';

    style = style;

    classes = classes;
}

/**
 *
 * Rating component is a star based selection input.
 *
 * @module ratingstyle
 *
 */
export enum RatingClasses {
    /**
     * Class name of the root element
     */
    root = 'p-rating',
    /**
     * Class name of the option element
     */
    option = 'p-rating-option',
    /**
     * Class name of the on icon element
     */
    onIcon = 'p-rating-on-icon',
    /**
     * Class name of the off icon element
     */
    offIcon = 'p-rating-off-icon'
}

export interface RatingStyle extends BaseStyle {}
