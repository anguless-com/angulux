import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/picklist';
import { BaseStyle } from '@anguless/angulux/base';
import type { PickList } from '../picklist';

interface PickListInstance extends Omit<PickList, 'stacked'> {
    stacked(): boolean;
}

const classes = {
    root: ({ instance }: { instance: PickListInstance }) => ['p-picklist p-component', { 'p-picklist-stacked': instance.stacked() }],
    sourceControls: 'p-picklist-controls p-picklist-source-controls',
    sourceListContainer: 'p-picklist-list-container p-picklist-source-list-container',
    transferControls: 'p-picklist-controls p-picklist-transfer-controls',
    targetListContainer: 'p-picklist-list-container p-picklist-target-list-container',
    targetControls: 'p-picklist-controls p-picklist-target-controls'
};

@Injectable()
export class PickListStyle extends BaseStyle {
    name = 'picklist';

    style = style;

    classes = classes;
}

/**
 *
 * PickList is used to reorder items between different lists.
 *
 * @module pickliststyle
 *
 */
export enum PickListClasses {
    /**
     * Class name of the root element
     */
    root = 'p-picklist',
    /**
     * Class name of the source controls element
     */
    sourceControls = 'p-picklist-source-controls',
    /**
     * Class name of the source list container element
     */
    sourceListContainer = 'p-picklist-source-list-container',
    /**
     * Class name of the transfer controls element
     */
    transferControls = 'p-picklist-transfer-controls',
    /**
     * Class name of the target list container element
     */
    targetListContainer = 'p-picklist-target-list-container',
    /**
     * Class name of the target controls element
     */
    targetControls = 'p-picklist-target-controls'
}

export interface PickListStyle extends BaseStyle {}
