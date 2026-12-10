import { Injectable } from '@angular/core';
import { style as radiobutton_style } from '@anguless/angulux-styles/radiobutton';
import { BaseStyle } from '@anguless/angulux/base';

// In forced colors (Windows high contrast) the browser paints every background with Canvas, and sets its own border
// colours. The dot of the chosen button, a background, was Canvas like its circle; it is drawn in CanvasText.
// !important: the base rules are more specific.
const style = /*css*/ `
    ${radiobutton_style}

    /* For AnguluxConfig */
    agl-radioButton.ng-invalid.ng-dirty .p-radiobutton-box,
    agl-radio-button.ng-invalid.ng-dirty .p-radiobutton-box,
    agl-radiobutton.ng-invalid.ng-dirty .p-radiobutton-box {
        border-color: dt('radiobutton.invalid.border.color');
    }

    @media (forced-colors: active) {
        .p-radiobutton-checked .p-radiobutton-icon {
            background: CanvasText !important;
        }
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-radiobutton p-component',
        {
            'p-radiobutton-checked': instance.checked,
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-variant-filled': instance.$variant() === 'filled',
            'p-radiobutton-sm p-inputfield-sm': instance.size() === 'small',
            'p-radiobutton-lg p-inputfield-lg': instance.size() === 'large'
        }
    ],
    box: 'p-radiobutton-box',
    input: 'p-radiobutton-input',
    icon: 'p-radiobutton-icon'
};

@Injectable()
export class RadioButtonStyle extends BaseStyle {
    name = 'radiobutton';

    style = style;

    classes = classes;
}

/**
 *
 * RadioButton is an extension to standard radio button element with theming.
 *
 * @module radiobuttonstyle
 *
 */
export enum RadioButtonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-radiobutton',
    /**
     * Class name of the box element
     */
    box = 'p-radiobutton-box',
    /**
     * Class name of the input element
     */
    input = 'p-radiobutton-input',
    /**
     * Class name of the icon element
     */
    icon = 'p-radiobutton-icon'
}

export interface RadioButtonStyle extends BaseStyle {}
