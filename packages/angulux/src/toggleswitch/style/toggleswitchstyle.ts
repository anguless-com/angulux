import { Injectable } from '@angular/core';
import { style as toggleswitch_style } from '@anguless/angulux-styles/toggleswitch';
import { BaseStyle } from '@anguless/angulux/base';

// In forced colors (Windows high contrast) the browser paints every background with Canvas, and sets its own border
// colours. The handle, a background, was Canvas like its track, so on looked like off; the handle is drawn in
// CanvasText, and a switch that is on has a Highlight track and a HighlightText handle. !important: the base rules are
// more specific.
const style = /*css*/ `
    ${toggleswitch_style}

    :is(agl-toggleswitch, agl-toggle-switch).ng-invalid.ng-dirty > .p-toggleswitch-slider {
        border-color: dt('toggleswitch.invalid.border.color');
    }

    @media (forced-colors: active) {
        .p-toggleswitch-handle {
            background: CanvasText !important;
        }
        .p-toggleswitch-checked .p-toggleswitch-slider {
            background: Highlight !important;
        }
        .p-toggleswitch-checked .p-toggleswitch-handle {
            background: HighlightText !important;
        }
    }
`;

const inlineStyles = {
    root: { position: 'relative' }
};

const classes = {
    root: ({ instance }) => [
        'p-toggleswitch p-component',
        {
            'p-toggleswitch p-component': true,
            'p-toggleswitch-checked': instance.checked(),
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid()
        }
    ],

    input: 'p-toggleswitch-input',
    slider: 'p-toggleswitch-slider',
    handle: 'p-toggleswitch-handle'
};

@Injectable()
export class ToggleSwitchStyle extends BaseStyle {
    name = 'toggleswitch';

    style = style;

    classes = classes;

    inlineStyles = inlineStyles;
}

/**
 *
 * ToggleSwitch is used to select a boolean value.
 *
 * @module toggleswitchstyle
 *
 */
export enum ToggleSwitchClasses {
    /**
     * Class name of the root element
     */
    root = 'p-toggleswitch',
    /**
     * Class name of the input element
     */
    input = 'p-toggleswitch-input',
    /**
     * Class name of the slider element
     */
    slider = 'p-toggleswitch-slider'
}

export interface ToggleSwitchStyle extends BaseStyle {}
