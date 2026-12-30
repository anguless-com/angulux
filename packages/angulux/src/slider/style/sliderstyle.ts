import { Injectable } from '@angular/core';
import { style as slider_style } from '@anguless/angulux-styles/slider';
import { BaseStyle } from '@anguless/angulux/base';

const style = /*css*/ `
    ${slider_style}

    /* The handle that moved last is over the other one, whatever the page around has. */
    .p-slider {
        isolation: isolate;
    }

    .p-slider-handle-active {
        z-index: 1;
    }

    /* The bar is a thin line: a press as near to it as the edge of its handle is on it. */
    .p-slider::before {
        content: '';
        position: absolute;
        inset: calc((100% - dt('slider.handle.height')) / 2) 0;
    }

    .p-slider-vertical::before {
        inset: 0 calc((100% - dt('slider.handle.width')) / 2);
    }

    .p-slider[data-p-sliding='true'],
    .p-slider[data-p-sliding='true'] .p-slider-handle {
        cursor: grabbing;
    }

    .p-slider-handle[aria-readonly] {
        cursor: default;
    }

    /* The second selector keeps an invalid slider marked under the pointer: it outweighs the hover rule. */
    .p-slider.p-invalid .p-slider-range,
    .p-slider.p-invalid .p-slider-handle,
    .p-slider.p-invalid:not(.p-disabled) .p-slider-handle:hover {
        background: dt('form.field.invalid.border.color');
    }

    @media (prefers-reduced-motion: no-preference) {
        .p-slider-animate .p-slider-range {
            transition:
                inset-inline-start dt('slider.transition.duration'),
                width dt('slider.transition.duration'),
                bottom dt('slider.transition.duration'),
                height dt('slider.transition.duration');
        }

        .p-slider-animate .p-slider-handle {
            transition:
                background dt('slider.transition.duration'),
                outline-color dt('slider.transition.duration'),
                inset-inline-start dt('slider.transition.duration'),
                bottom dt('slider.transition.duration');
        }
    }

    /* A finger needs 44px. What is around the handle keeps its place: at the end of the bar the area would make the
       page scroll sideways, so there it stops at the handle, and a touch beside it is the bar's (onTouchStart). */
    @media (pointer: coarse) {
        .p-slider-handle::after {
            content: '';
            position: absolute;
            inset: min(0px, (100% - 2.75rem) / 2);
            inset-inline-end: 0;
        }
    }

    /* In forced colors (Windows high contrast) the browser paints every background with Canvas, and the bar,
       its filled part and the handle were gone. */
    @media (forced-colors: active) {
        .p-slider {
            outline: 1px solid;
        }

        .p-slider-range {
            background: Highlight !important;
        }

        .p-slider-handle {
            background: CanvasText !important;
        }

        .p-slider.p-disabled .p-slider-range,
        .p-slider.p-disabled .p-slider-handle {
            background: GrayText !important;
        }
    }
`;

const inlineStyles = {
    handle: { position: 'absolute' },
    range: { position: 'absolute' }
};

const classes = {
    root: ({ instance }) => [
        'p-slider p-component',
        {
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-slider-horizontal': instance.orientation === 'horizontal',
            'p-slider-vertical': instance.orientation === 'vertical',
            'p-slider-animate': instance.animate && !instance.sliding()
        }
    ],
    range: 'p-slider-range',
    handle: 'p-slider-handle'
};

@Injectable()
export class SliderStyle extends BaseStyle {
    name = 'slider';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * Slider picks a number, or the two ends of a range, with a handle on a bar.
 *
 * @module sliderstyle
 *
 */
export enum SliderClasses {
    /**
     * Class name of the root element
     */
    root = 'p-slider',
    /**
     * Class name of the range element
     */
    range = 'p-slider-range',
    /**
     * Class name of the handle element
     */
    handle = 'p-slider-handle'
}

export interface SliderStyle extends BaseStyle {}
