import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/treeselect';
import { BaseStyle } from '@anguless/angulux/base';
import type { TreeSelect } from '../treeselect';

interface TreeSelectInstance extends Omit<TreeSelect, 'focused' | '$variant' | 'nodes'> {
    focused(): boolean;
    $variant(): string | null | undefined;
    nodes(): unknown[];
}

const classes = {
    root: ({ instance }: { instance: TreeSelectInstance }) => [
        'p-treeselect p-component p-inputwrapper',
        {
            'p-treeselect-display-chip': instance.display === 'chip',
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-focus': instance.focused() || instance.open(),
            'p-variant-filled': instance.$variant() === 'filled',
            'p-inputwrapper-filled': instance.$filled(),
            'p-inputwrapper-focus': instance.focused() || instance.open(),
            'p-treeselect-open': instance.open(),
            'p-treeselect-clearable': instance.showClear,
            'p-treeselect-fluid': instance.hasFluid,
            'p-treeselect-sm p-inputfield-sm': instance.size() === 'small',
            'p-treeselect-lg p-inputfield-lg': instance.size() === 'large'
        }
    ],
    labelContainer: 'p-treeselect-label-container',
    label: ({ instance }: { instance: TreeSelectInstance }) => [
        'p-treeselect-label',
        {
            'p-placeholder': !instance.nodes().length && !!instance.placeholder,
            'p-treeselect-label-empty': !instance.nodes().length && !instance.placeholder && !instance.valueTemplate()
        }
    ],
    clearIcon: 'p-treeselect-clear-icon',
    chipItem: 'p-treeselect-chip-item',
    pcChip: 'p-treeselect-chip',
    dropdown: 'p-treeselect-dropdown',
    dropdownIcon: 'p-treeselect-dropdown-icon',
    panel: 'p-treeselect-overlay p-component-overlay p-component',
    treeContainer: 'p-treeselect-tree-container'
};

@Injectable()
export class TreeSelectStyle extends BaseStyle {
    name = 'treeselect';

    style = style;

    classes = classes;
}

/**
 *
 * TreeSelect is a form component to choose from hierarchical data.
 *
 * @module treeselectstyle
 *
 */
export enum TreeSelectClasses {
    /**
     * Class name of the root element
     */
    root = 'p-treeselect',
    /**
     * Class name of the label container element
     */
    labelContainer = 'p-treeselect-label-container',
    /**
     * Class name of the label element
     */
    label = 'p-treeselect-label',
    /**
     * Class name of the chip item element
     */
    chipItem = 'p-treeselect-chip-item',
    /**
     * Class name of the clear icon element
     */
    clearIcon = 'p-treeselect-clear-icon',
    /**
     * Class name of the chip element
     */
    pcChip = 'p-treeselect-chip',
    /**
     * Class name of the dropdown element
     */
    dropdown = 'p-treeselect-dropdown',
    /**
     * Class name of the dropdown icon element
     */
    dropdownIcon = 'p-treeselect-dropdown-icon',
    /**
     * Class name of the panel element
     */
    panel = 'p-treeselect-overlay',
    /**
     * Class name of the tree container element
     */
    treeContainer = 'p-treeselect-tree-container'
}

export interface TreeSelectStyle extends BaseStyle {}
