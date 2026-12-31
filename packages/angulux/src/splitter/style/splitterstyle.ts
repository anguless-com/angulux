import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/splitter';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => ['p-splitter p-component', instance.horizontal() ? 'p-splitter-horizontal' : 'p-splitter-vertical', { 'p-splitter-resizing': instance.resizing() !== undefined }],
    panel: 'p-splitterpanel',
    gutter: ({ instance, index }) => ['p-splitter-gutter', { 'p-splitter-gutter-resizing': instance.resizing() === index }],
    gutterHandle: 'p-splitter-gutter-handle'
};

@Injectable()
export class SplitterStyle extends BaseStyle {
    name = 'splitter';

    style = style;

    classes = classes;
}

/**
 *
 * Splitter is utilized to separate and resize panels.
 *
 *
 * @module splitterstyle
 *
 */
export enum SplitterClasses {
    /**
     * Class name of the root element
     */
    root = 'p-splitter',
    /**
     * Class name of the gutter element
     */
    gutter = 'p-splitter-gutter',
    /**
     * Class name of the gutter handle element
     */
    gutterHandle = 'p-splitter-gutter-handle'
}

export interface SplitterStyle extends BaseStyle {}
