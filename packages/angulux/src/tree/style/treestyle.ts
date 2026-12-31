import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/tree';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => [
        'p-tree p-component',
        {
            'p-tree-selectable': instance.selectionMode != null,
            'p-tree-loading': instance.loading,
            'p-tree-flex-scrollable': instance.scrollHeight === 'flex',
            'p-tree-node-dragover': instance.isOver(undefined, 0)
        }
    ],
    mask: 'p-tree-mask p-overlay-mask',
    loadingIcon: 'p-tree-loading-icon',
    pcFilterContainer: 'p-tree-filter',
    pcFilterInput: 'p-tree-filter-input',
    filterIcon: 'p-tree-filter-icon',
    wrapper: 'p-tree-root',
    rootChildren: 'p-tree-root-children',
    node: ({ instance, node }) => ['p-tree-node', { 'p-tree-node-leaf': instance.isLeaf(node) }],
    nodeContent: ({ instance, node, path }) => [
        'p-tree-node-content',
        {
            'p-tree-node-selectable': instance.selectionMode != null && node.selectable !== false,
            'p-tree-node-dragover': instance.isOver(path, 0),
            'p-tree-node-selected': (instance.picks || instance.highlightOnSelect) && instance.isSelected(node),
            'p-tree-node-contextmenu-selected': instance.isMarked(node)
        }
    ],
    nodeToggleButton: 'p-tree-node-toggle-button',
    nodeToggleIcon: 'p-tree-node-toggle-icon',
    nodeCheckbox: 'p-tree-node-checkbox',
    nodeIcon: 'p-tree-node-icon',
    nodeLabel: 'p-tree-node-label',
    nodeChildren: 'p-tree-node-children',
    emptyMessage: 'p-tree-empty-message',
    dropPoint: 'p-tree-node-drop-point'
};

@Injectable()
export class TreeStyle extends BaseStyle {
    name = 'tree';

    style = style;

    classes = classes;
}

/**
 *
 * Tree is used to display hierarchical data.
 *
 * @module treestyle
 *
 */
export enum TreeClasses {
    /**
     * Class name of the root element
     */
    root = 'p-tree',
    /**
     * Class name of the mask element
     */
    mask = 'p-tree-mask',
    /**
     * Class name of the loading icon element
     */
    loadingIcon = 'p-tree-loading-icon',
    /**
     * Class name of the filter input element
     */
    pcFilterInput = 'p-tree-filter-input',
    /**
     * Class name of the wrapper element
     */
    wrapper = 'p-tree-root',
    /**
     * Class name of the root children element
     */
    rootChildren = 'p-tree-root-children',
    /**
     * Class name of the node element
     */
    node = 'p-tree-node',
    /**
     * Class name of the node content element
     */
    nodeContent = 'p-tree-node-content',
    /**
     * Class name of the node toggle button element
     */
    nodeToggleButton = 'p-tree-node-toggle-button',
    /**
     * Class name of the node toggle icon element
     */
    nodeToggleIcon = 'p-tree-node-toggle-icon',
    /**
     * Class name of the node checkbox element
     */
    nodeCheckbox = 'p-tree-node-checkbox',
    /**
     * Class name of the node icon element
     */
    nodeIcon = 'p-tree-node-icon',
    /**
     * Class name of the node label element
     */
    nodeLabel = 'p-tree-node-label',
    /**
     * Class name of the node children element
     */
    nodeChildren = 'p-tree-node-children',
    /**
     * Class name of the empty message element
     */
    emptyMessage = 'p-tree-empty-message',
    /**
     * Class name of the drop point element
     */
    dropPoint = 'p-tree-node-droppoint'
}

export interface TreeStyle extends BaseStyle {}
