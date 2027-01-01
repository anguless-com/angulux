import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/listbox';
import { BaseStyle } from '@anguless/angulux/base';
import type { Listbox } from '../listbox';

interface ListboxRow {
    option: unknown;
    at: number;
    index: number;
}

interface ListboxInstance extends Omit<Listbox, 'drags' | 'marked' | 'dragged' | 'dropPlace' | 'rows' | 'isDisabled'> {
    drags: boolean;
    marked(): number;
    dragged(): readonly ListboxRow[];
    dropPlace(): number | null;
    rows(): readonly unknown[];
    isDisabled(option: unknown): boolean;
}

const classes = {
    root: ({ instance }: { instance: ListboxInstance }) => [
        'p-listbox p-component',
        {
            'p-listbox-striped': instance.striped,
            'p-disabled': instance.$disabled(),
            'p-invalid': instance.$invalid(),
            'p-listbox-fluid': instance.fluid(),
            'p-listbox-draggable': instance.drags,
            'p-listbox-dragging': instance.dragged().length > 0
        }
    ],
    header: 'p-listbox-header',
    pcFilter: 'p-listbox-filter',
    listContainer: 'p-listbox-list-container',
    list: ({ instance }: { instance: ListboxInstance }) => ['p-listbox-list', { 'p-listbox-list-drop': instance.dropPlace() !== null && !instance.rows().length }],
    optionGroup: 'p-listbox-option-group',
    option: ({ instance, row, selected }: { instance: ListboxInstance; row: ListboxRow; selected: boolean }) => [
        'p-listbox-option',
        {
            'p-listbox-option-selected': selected && instance.highlightOnSelect,
            'p-listbox-option-dragged': instance.dragged().some(({ index }) => index === row.index),
            'p-listbox-option-drop-before': instance.dropPlace() === row.at,
            'p-listbox-option-drop-after': instance.dropPlace() === row.at + 1 && row.at + 1 === instance.rows().length,
            'p-focus': instance.marked() === row.at,
            'p-disabled': instance.isDisabled(row.option)
        }
    ],
    optionCheckIcon: 'p-listbox-option-check-icon',
    optionBlankIcon: 'p-listbox-option-blank-icon',
    emptyMessage: 'p-listbox-empty-message',
    dragPreview: 'p-listbox-list p-listbox-drag-preview p-component',
    dragCount: 'p-listbox-drag-count'
};

@Injectable()
export class ListBoxStyle extends BaseStyle {
    name = 'listbox';

    style = style;

    classes = classes;
}

/**
 *
 * ListBox is used to select one or more values from a list of items.
 *
 * @module listboxstyle
 *
 */
export enum ListboxClasses {
    /**
     * Class name of the root element
     */
    root = 'p-listbox',
    /**
     * Class name of the header element
     */
    header = 'p-listbox-header',
    /**
     * Class name of the filter element
     */
    pcFilter = 'p-listbox-filter',
    /**
     * Class name of the list container element
     */
    listContainer = 'p-listbox-list-container',
    /**
     * Class name of the list element
     */
    list = 'p-listbox-list',
    /**
     * Class name of the option group element
     */
    optionGroup = 'p-listbox-option-group',
    /**
     * Class name of the option element
     */
    option = 'p-listbox-option',
    /**
     * Class name of the option check icon element
     */
    optionCheckIcon = 'p-listbox-option-check-icon',
    /**
     * Class name of the option blank icon element
     */
    optionBlankIcon = 'p-listbox-option-blank-icon',
    /**
     * Class name of the empty message element
     */
    emptyMessage = 'p-listbox-empty-message',
    /**
     * Class name of what goes along with the pointer while an option is dragged
     */
    dragPreview = 'p-listbox-drag-preview',
    /**
     * Class name of the number on it, of the options that are dragged together
     */
    dragCount = 'p-listbox-drag-count'
}

export interface ListBoxStyle extends BaseStyle {}
