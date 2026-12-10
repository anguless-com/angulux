import { Injectable } from '@angular/core';
import { style as checkbox_style } from '@anguless/angulux-styles/checkbox';
import { BaseStyle } from '@anguless/angulux/base';

// In forced colors (Windows high contrast) the browser paints every background with Canvas, but an svg keeps the colour
// set on it: the check icon stayed white on a box forced to Canvas, so a checked box looked empty. It is drawn in
// CanvasText; !important because the base rules for the checked icon are more specific.
const style = /*css*/ `
    ${checkbox_style}

    /* For AnguluxConfig */
    agl-checkBox.ng-invalid.ng-dirty .p-checkbox-box,
    agl-check-box.ng-invalid.ng-dirty .p-checkbox-box,
    agl-checkbox.ng-invalid.ng-dirty .p-checkbox-box {
        border-color: dt('checkbox.invalid.border.color');
    }

    @media (forced-colors: active) {
        .p-checkbox-icon {
            color: CanvasText !important;
        }
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-checkbox p-component',
        {
            'p-checkbox-checked p-highlight': instance.checked,
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-variant-filled': instance.$variant() === 'filled',
            'p-checkbox-sm p-inputfield-sm': instance.size() === 'small',
            'p-checkbox-lg p-inputfield-lg': instance.size() === 'large'
        }
    ],
    box: 'p-checkbox-box',
    input: 'p-checkbox-input',
    icon: 'p-checkbox-icon'
};

@Injectable()
export class CheckboxStyle extends BaseStyle {
    name = 'checkbox';

    style = style;

    classes = classes;
}

/**
 *
 * Checkbox is an extension to standard checkbox element with theming.
 *
 * @module checkboxstyle
 *
 */
export enum CheckboxClasses {
    /**
     * Class name of the root element
     */
    root = 'p-checkbox',
    /**
     * Class name of the box element
     */
    box = 'p-checkbox-box',
    /**
     * Class name of the input element
     */
    input = 'p-checkbox-input',
    /**
     * Class name of the icon element
     */
    icon = 'p-checkbox-icon'
}

export interface CheckboxStyle extends BaseStyle {}
