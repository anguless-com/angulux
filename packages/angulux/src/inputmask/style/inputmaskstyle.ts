import { Injectable } from '@angular/core';
import { BaseStyle } from '@anguless/angulux/base';

const style = /*css*/ `
    .p-inputwrapper.p-inputmask {
        position: relative;
    }

    .p-inputmask-clear-icon {
        position: absolute;
        top: 50%;
        inset-inline-end: dt('form.field.padding.x');
        display: flex;
        padding: 0;
        border: 0 none;
        background: transparent;
        color: dt('form.field.icon.color');
        font: inherit;
        transform: translateY(-50%);
        cursor: pointer;
    }

    .p-inputmask-clear-icon::before {
        content: '';
        position: absolute;
        inset: -0.5rem;
    }

    .p-inputmask:has(> .p-inputmask-clear-icon) > .p-inputtext {
        padding-inline-end: calc(dt('form.field.padding.x') * 2 + dt('icon.size', '1rem'));
    }

    .p-inputmask:has(> .p-inputtext-fluid) {
        width: 100%;
    }
`;

const classes = {
    root: ({ instance }) => [
        'p-inputmask p-component p-inputwrapper',
        {
            'p-variant-filled': instance.$variant() === 'filled'
        }
    ],
    clearIcon: 'p-inputmask-clear-icon'
};

@Injectable()
export class InputMaskStyle extends BaseStyle {
    name = 'inputmask';

    style = style;

    classes = classes;
}

/**
 *
 * InputMask component is used to enter input in a certain format such as numeric, date, currency, email and phone.
 *
 * @module inputmaskstyle
 *
 */

export enum InputMaskClasses {
    /**
     * Class name of the root element
     */
    root = 'p-inputmask',
    /**
     * Class name of the clear icon element
     */
    clearIcon = 'p-inputmask-clear-icon'
}

export interface InputMaskStyle extends BaseStyle {}
