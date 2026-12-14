import { Injectable } from '@angular/core';
import { style as ripple_style } from '@anguless/angulux-styles/ripple';
import { BaseStyle } from '@anguless/angulux/base';

// No ripple when the user asks for reduced motion: Ripple.onMouseDown skips an ink that is not displayed.
const style = /*css*/ `
    ${ripple_style}

    /* For AnguluxConfig */
    .p-ripple {
        overflow: hidden;
        position: relative;
    }

    .p-ripple-disabled .p-ink {
        display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-ink {
            display: none;
        }
    }

    @keyframes ripple {
        100% {
            opacity: 0;
            transform: scale(2.5);
        }
    }
`;

const classes = {
    root: 'p-ink'
};

@Injectable()
export class RippleStyle extends BaseStyle {
    name = 'ripple';

    style = style;

    classes = classes;
}

/**
 *
 * Ripple directive adds ripple effect to the host element.
 *
 * @module ripplestyle
 *
 */

export enum RippleClasses {
    /**
     * Class name of the root element
     */
    root = 'p-ink'
}

export interface RippleStyle extends BaseStyle {}
