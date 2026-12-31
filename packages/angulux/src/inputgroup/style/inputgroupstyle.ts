import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/inputgroup';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: 'p-inputgroup'
};

@Injectable()
export class InputGroupStyle extends BaseStyle {
    name = 'inputgroup';

    style = style;

    classes = classes;
}

/**
 *
 * InputGroup displays text, icon, buttons and other content can be grouped next to an input.
 *
 * @module inputgroupstyle
 *
 */

export enum InputGroupClasses {
    /**
     * Class name of the root element
     */
    root = 'p-inputgroup'
}

export interface InputGroupStyle extends BaseStyle {}
