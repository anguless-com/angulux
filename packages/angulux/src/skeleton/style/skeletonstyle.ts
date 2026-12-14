import { Injectable } from '@angular/core';
import { style as skeleton_style } from '@anguless/angulux-styles/skeleton';
import { BaseStyle } from '@anguless/angulux/base';

// The shimmer only decorates: the shape already says that something is loading. It stays still when the user asks for
// reduced motion, as with animation="none".
const style = /*css*/ `
    ${skeleton_style}

    @media (prefers-reduced-motion: reduce) {
        .p-skeleton::after,
        [dir='rtl'] .p-skeleton::after {
            animation: none;
        }
    }
`;

const inlineStyles = {
    root: { position: 'relative' }
};

const classes = {
    root: ({ instance }) => [
        'p-skeleton p-component',
        {
            'p-skeleton-circle': instance.shape === 'circle',
            'p-skeleton-animation-none': instance.animation === 'none'
        }
    ]
};

@Injectable()
export class SkeletonStyle extends BaseStyle {
    name = 'skeleton';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * Skeleton is a placeholder to display instead of the actual content.
 *
 * @module skeletonstyle
 *
 */
export enum SkeletonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-skeleton'
}

export interface SkeletonStyle extends BaseStyle {}
