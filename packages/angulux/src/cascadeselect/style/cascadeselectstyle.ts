import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/cascadeselect';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => [
        'p-cascadeselect p-component p-inputwrapper',
        {
            'p-cascadeselect-clearable': instance.showClear && !instance.$disabled(),
            'p-cascadeselect-mobile': instance.inList(),
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-focus': instance.focused(),
            'p-inputwrapper-filled': instance.$filled(),
            'p-variant-filled': instance.$variant() === 'filled',
            'p-inputwrapper-focus': instance.focused() || instance.open(),
            'p-cascadeselect-open': instance.open(),
            'p-cascadeselect-fluid': instance.hasFluid,
            'p-cascadeselect-sm p-inputfield-sm': instance.size() === 'small',
            'p-cascadeselect-lg p-inputfield-lg': instance.size() === 'large'
        }
    ],
    label: ({ instance }) => [
        'p-cascadeselect-label',
        {
            'p-placeholder': !instance.label() && instance.placeholder,
            'p-cascadeselect-label-empty': !instance.label() && !instance.placeholder && !instance.valueTemplate()
        }
    ],
    clearIcon: 'p-cascadeselect-clear-icon',
    dropdown: 'p-cascadeselect-dropdown',
    loadingIcon: 'p-cascadeselect-loading-icon',
    dropdownIcon: 'p-cascadeselect-dropdown-icon',
    overlay: ({ instance }) => ['p-cascadeselect-overlay p-component-overlay p-component', { 'p-cascadeselect-mobile-active': instance.inList() }],
    listContainer: 'p-cascadeselect-list-container',
    list: 'p-cascadeselect-list',
    emptyMessage: 'p-cascadeselect-empty-message',
    option: ({ instance, node }) => [
        'p-cascadeselect-option',
        {
            'p-cascadeselect-option-group': node.children.length,
            'p-cascadeselect-option-active': instance.menu.isOpen(node),
            'p-cascadeselect-option-selected': instance.selected() === node,
            'p-focus': instance.menu.active() === node,
            'p-disabled': node.item.disabled
        }
    ],
    optionContent: 'p-cascadeselect-option-content',
    optionText: 'p-cascadeselect-option-text',
    groupIcon: 'p-cascadeselect-group-icon',
    optionList: 'p-cascadeselect-list p-cascadeselect-overlay p-cascadeselect-option-list'
};

@Injectable()
export class CascadeSelectStyle extends BaseStyle {
    name = 'cascadeselect';

    style = style;

    classes = classes;
}

/**
 *
 * CascadeSelect is a form component to select a value from a nested structure of options.
 *
 * @module cascadeselectstyle
 *
 */
export enum CascadeSelectClasses {
    /**
     * Class name of the root element
     */
    root = 'p-cascadeselect',
    /**
     * Class name of the label element
     */
    label = 'p-cascadeselect-label',
    /**
     * Class name of the dropdown element
     */
    dropdown = 'p-cascadeselect-dropdown',
    /**
     * Class name of the loading icon element
     */
    loadingIcon = 'p-cascadeselect-loading-icon',
    /**
     * Class name of the dropdown icon element
     */
    clearIcon = 'p-cascadeselect-clear-icon',
    /**
     * Class name of the dropdown icon element
     */
    dropdownIcon = 'p-cascadeselect-dropdown-icon',
    /**
     * Class name of the overlay element
     */
    overlay = 'p-cascadeselect-overlay',
    /**
     * Class name of the list container element
     */
    listContainer = 'p-cascadeselect-list-container',
    /**
     * Class name of the list element
     */
    list = 'p-cascadeselect-list',
    /**
     * Class name of the item element
     */
    item = 'p-cascadeselect-item',
    /**
     * Class name of the item content element
     */
    itemContent = 'p-cascadeselect-item-content',
    /**
     * Class name of the item text element
     */
    itemText = 'p-cascadeselect-item-text',
    /**
     * Class name of the group icon element
     */
    groupIcon = 'p-cascadeselect-group-icon',
    /**
     * Class name of the item list element
     */
    itemList = 'p-cascadeselect-item-list'
}

export interface CascadeSelectStyle extends BaseStyle {}
