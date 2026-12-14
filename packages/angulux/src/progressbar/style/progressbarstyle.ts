import { Injectable } from '@angular/core';
import { style as progressbar_style } from '@anguless/angulux-styles/progressbar';
import { BaseStyle } from '@anguless/angulux/base';

// A label that does not fit in the filled part is placed right after it (ProgressBar.onAfterViewChecked), on the
// track, so it takes the text colour: the label colour is meant for the filled part. It never wraps, or it would be
// narrower in the filled part than after it and could go back and forth between the two.
//
// In forced colors (Windows high contrast) the browser paints every background with Canvas, and sets its own border
// colours. The bar and its filled part were both Canvas, so the bar was blank; its edge gets an outline and the filled
// part is Highlight. !important: the base rules are more specific. A label after the filled part is on Canvas.
//
// The filled part grows to a new value over a second. When the user asks for reduced motion it takes the new width at
// once.
const style = /*css*/ `
    ${progressbar_style}

    .p-progressbar-label { white-space: nowrap }
    .p-progressbar-value.p-progressbar-label-outside { overflow: visible }
    .p-progressbar-label-outside .p-progressbar-label { position: absolute; inset-inline-start: calc(100% + 4px); color: dt('text.color') }

    @media (prefers-reduced-motion: reduce) {
        .p-progressbar-determinate .p-progressbar-value {
            transition: none;
        }
    }

    @media (forced-colors: active) {
        .p-progressbar {
            outline: 1px solid;
        }
        .p-progressbar-value {
            background: Highlight !important;
        }
        .p-progressbar-label {
            color: HighlightText !important;
        }
        .p-progressbar-label-outside .p-progressbar-label { color: CanvasText !important }
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-progressbar p-component',
        {
            'p-progressbar-determinate': instance.mode == 'determinate',
            'p-progressbar-indeterminate': instance.mode == 'indeterminate'
        }
    ],
    value: 'p-progressbar-value',
    label: 'p-progressbar-label'
};

@Injectable()
export class ProgressBarStyle extends BaseStyle {
    name = 'progressbar';

    style = style;

    classes = classes;
}

/**
 *
 * ProgressBar is a process status indicator.
 *
 * @module progressbarstyle
 *
 */
export enum ProgressBarClasses {
    /**
     * Class name of the root element
     */
    root = 'p-progressbar',
    /**
     * Class name of the value element
     */
    value = 'p-progressbar-value',
    /**
     * Class name of the label element
     */
    label = 'p-progressbar-label'
}

export interface ProgressBarStyle extends BaseStyle {}
