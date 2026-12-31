import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/orderlist';
import { BaseStyle } from '@anguless/angulux/base';
import type { OrderList } from '../orderlist';

interface OrderListInstance extends Omit<OrderList, 'stacked'> {
    stacked(): boolean;
}

const classes = {
    root: ({ instance }: { instance: OrderListInstance }) => [
        'p-orderlist p-component',
        {
            'p-orderlist-controls-left': instance.controlsPosition === 'left',
            'p-orderlist-controls-right': instance.controlsPosition === 'right',
            'p-orderlist-stacked': instance.stacked()
        }
    ],
    controls: 'p-orderlist-controls'
};

@Injectable()
export class OrderListStyle extends BaseStyle {
    name = 'orderlist';

    style = style;

    classes = classes;
}

/**
 *
 * OrderList is used to manage the order of a collection.
 *
 * @module orderliststyle
 *
 */
export enum OrderListClasses {
    /**
     * Class name of the root element
     */
    root = 'p-orderlist',
    /**
     * Class name of the controls element
     */
    controls = 'p-orderlist-controls'
}

export interface OrderListStyle extends BaseStyle {}
