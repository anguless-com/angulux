import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/autocomplete';
import { BaseStyle } from '@anguless/angulux/base';
import type { AutoComplete } from '../autocomplete';

interface AutoCompleteInstance extends Omit<AutoComplete, 'focused' | 'marked' | 'text' | 'isSelected' | 'isDisabled'> {
    focused(): boolean;
    marked(): number;
    text(): string;
    isSelected(option: unknown): boolean;
    isDisabled(option: unknown): boolean;
}

const classes = {
    root: ({ instance }: { instance: AutoCompleteInstance }) => [
        'p-autocomplete p-component p-inputwrapper',
        {
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-focus': instance.focused(),
            // What is typed is no value yet, but a label over the field has to go out of its way.
            'p-inputwrapper-filled': instance.$filled() || !!instance.text(),
            'p-inputwrapper-focus': instance.focused() || instance.open(),
            'p-autocomplete-open': instance.open(),
            'p-autocomplete-clearable': instance.showClear && !instance.$disabled(),
            'p-autocomplete-fluid': instance.hasFluid,
            'p-autocomplete-sm p-inputfield-sm': instance.size() === 'small',
            'p-autocomplete-lg p-inputfield-lg': instance.size() === 'large'
        }
    ],
    pcInputText: 'p-autocomplete-input',
    inputMultiple: ({ instance }: { instance: AutoCompleteInstance }) => [
        'p-autocomplete-input-multiple',
        {
            'p-disabled': instance.$disabled(),
            'p-variant-filled': instance.$variant() === 'filled'
        }
    ],
    chipItem: 'p-autocomplete-chip-item',
    pcChip: 'p-autocomplete-chip',
    chipIcon: 'p-chip-remove-icon p-autocomplete-chip-icon',
    inputChip: 'p-autocomplete-input-chip',
    loader: 'p-autocomplete-loader',
    dropdown: 'p-autocomplete-dropdown',
    overlay: 'p-autocomplete-overlay p-component-overlay p-component',
    listContainer: 'p-autocomplete-list-container',
    list: 'p-autocomplete-list',
    optionGroup: 'p-autocomplete-option-group',
    option: ({ instance, row }: { instance: AutoCompleteInstance; row: { option: unknown; at: number } }) => [
        'p-autocomplete-option',
        {
            'p-autocomplete-option-selected': instance.isSelected(row.option),
            'p-focus': instance.marked() === row.at,
            'p-disabled': instance.isDisabled(row.option)
        }
    ],
    emptyMessage: 'p-autocomplete-empty-message',
    clearIcon: 'p-autocomplete-clear-icon'
};

@Injectable()
export class AutoCompleteStyle extends BaseStyle {
    name = 'autocomplete';

    style = style;

    classes = classes;
}

/**
 *
 * AutoComplete is an input component that provides real-time suggestions while being typed.
 *
 * @module autocompletestyle
 *
 */
export enum AutoCompleteClasses {
    /**
     * Class name of the root element
     */
    root = 'p-autocomplete',
    /**
     * Class name of the input element
     */
    pcInputText = 'p-autocomplete-input',
    /**
     * Class name of the input multiple element
     */
    inputMultiple = 'p-autocomplete-input-multiple',
    /**
     * Class name of the chip item element
     */
    chipItem = 'p-autocomplete-chip-item',
    /**
     * Class name of the chip element
     */
    pcChip = 'p-autocomplete-chip',
    /**
     * Class name of the chip icon element
     */
    chipIcon = 'p-autocomplete-chip-icon',
    /**
     * Class name of the input chip element
     */
    inputChip = 'p-autocomplete-input-chip',
    /**
     * Class name of the loader element
     */
    loader = 'p-autocomplete-loader',
    /**
     * Class name of the dropdown element
     */
    dropdown = 'p-autocomplete-dropdown',
    /**
     * Class name of the panel element
     */
    panel = 'p-autocomplete-overlay',
    /**
     * Class name of the element that scrolls the list
     */
    listContainer = 'p-autocomplete-list-container',
    /**
     * Class name of the list element
     */
    list = 'p-autocomplete-list',
    /**
     * Class name of the option group element
     */
    optionGroup = 'p-autocomplete-option-group',
    /**
     * Class name of the option element
     */
    option = 'p-autocomplete-option',
    /**
     * Class name of the empty message element
     */
    emptyMessage = 'p-autocomplete-empty-message',
    /**
     * Class name of the clear icon
     */
    clearIcon = 'p-autocomplete-clear-icon'
}

export interface AutoCompleteStyle extends BaseStyle {}
