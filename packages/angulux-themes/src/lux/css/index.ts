import { ExtendedCSS } from '@anguless/angulux-themes/types';

const css = /*css*/ `
    li.p-autocomplete-option,
    div.p-cascadeselect-option-content,
    li.p-listbox-option,
    li.p-multiselect-option,
    li.p-select-option,
    li.p-listbox-option,
    div.p-tree-node-content,
    li.p-datatable-filter-constraint,
    .p-datatable .p-datatable-tbody > tr,
    .p-treetable .p-treetable-tbody > tr,
    div.p-menu-item-content,
    div.p-tieredmenu-item-content,
    div.p-contextmenu-item-content,
    div.p-menubar-item-content,
    div.p-megamenu-item-content,
    div.p-panelmenu-header-content,
    div.p-panelmenu-item-content,
    th.p-datatable-header-cell,
    th.p-treetable-header-cell,
    thead.p-datatable-thead > tr > th,
    .p-treetable thead.p-treetable-thead>tr>th {
        transition: none;
    }

    /* A menu item is a command, set a step heavier than the text around it. */
    .p-menu-item-label,
    .p-tieredmenu-item-label,
    .p-contextmenu-item-label,
    .p-menubar-item-label,
    .p-panelmenu-item-label {
        font-weight: 500;
    }

    /* A tag carries a hairline of its own colour, so a pale tag still has an edge on a pale page.
       An inset ring rather than a border: the tag keeps its size. */
    .p-tag {
        box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 16%, transparent);
    }

    /* A tooltip is a footnote to a control: a step smaller than the text it explains. */
    .p-tooltip-text {
        font-size: 0.8125rem;
    }
`;

export default css satisfies ExtendedCSS;
