import { $dt, type StyleOptions } from '@anguless/angulux-styled';
import { ExtendedCSS } from '@anguless/angulux-themes/types';

/**
 * A size token, declared again as itself but never under 16px. The value is the one of the preset in
 * use, so a preset built on Lux with larger fields keeps them. It is 16px and not 1rem: a page whose
 * root is set in 14px has a 1rem that is too small.
 */
const atLeast16px = (token: string): string => {
    const { name, value } = $dt(token);

    return `${name}: ${typeof value === 'string' ? `max(16px, ${value})` : '16px'};`;
};

const css = ({ dt }: StyleOptions) => /*css*/ `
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

    /* A floating layer arrives on a curve that decelerates and leaves faster, on one that
       accelerates: semantic.motion. The motion package sets data-phase on a layer while it moves,
       which puts these over the component's own timing whatever order the stylesheets load in. */
    .p-anchored-overlay-enter-active[data-phase] {
        animation-duration: ${dt('motion.overlay.enter.duration')};
        animation-timing-function: ${dt('motion.enter.easing')};
    }

    .p-anchored-overlay-leave-active[data-phase] {
        animation-duration: ${dt('motion.overlay.leave.duration')};
        animation-timing-function: ${dt('motion.leave.easing')};
    }

    .p-dialog[data-phase='enter'] {
        animation-duration: ${dt('motion.modal.enter.duration')};
        animation-timing-function: ${dt('motion.enter.easing')};
    }

    .p-dialog[data-phase='leave'] {
        animation-duration: ${dt('motion.modal.leave.duration')};
        animation-timing-function: ${dt('motion.leave.easing')};
    }

    .p-drawer[data-phase='enter'] {
        animation-duration: ${dt('motion.drawer.enter.duration')};
        animation-timing-function: ${dt('motion.drawer.enter.easing')};
    }

    .p-drawer[data-phase='leave'] {
        animation-duration: ${dt('motion.drawer.leave.duration')};
        animation-timing-function: ${dt('motion.leave.easing')};
    }

    /* The dimmed page clears no later than the dialog over it: the dialog takes it away when its
       own leave ends, and a mask still half dark then would vanish in one frame. A drawer's mask
       is not moved by the motion package, so this one goes by the element. */
    div.p-overlay-mask-leave-active {
        animation-duration: ${dt('motion.mask.leave.duration')};
    }

    /* A switch that is on and disabled keeps a wash of its colour, so it still reads as on. */
    .p-toggleswitch.p-toggleswitch-checked.p-disabled .p-toggleswitch-slider {
        background: color-mix(in srgb, ${dt('toggleswitch.checked.background')}, transparent 55%);
    }

    .p-toggleswitch.p-toggleswitch-checked.p-disabled .p-toggleswitch-handle {
        background: ${dt('toggleswitch.handle.checked.background')};
    }

    /* A day that carries a mark keeps it under the pointer, a step stronger. The hover of a plain day
       took its place: today and the days inside a chosen range looked like any other, and on a dark
       page today grew darker while every other day grew lighter. */
    .p-datepicker-today > .p-datepicker-day:not(.p-datepicker-day-selected):not(.p-datepicker-day-selected-range):not(.p-disabled):hover {
        background: color-mix(in srgb, ${dt('datepicker.today.background')}, ${dt('datepicker.today.color')} 10%);
        color: ${dt('datepicker.today.color')};
    }

    .p-datepicker-day-cell > .p-datepicker-day.p-datepicker-day-selected-range:not(.p-disabled):hover {
        background: ${dt('highlight.focus.background')};
        color: ${dt('highlight.focus.color')};
    }

    /* The item of a menu or the option of a list that the arrow keys are on was told by a faint fill alone,
       the one an item under the pointer gets. While the keyboard is in use it has the focus ring too, inside
       its edge. Focus stays on the field of a list, so the list says which of the two marked the option. A match
       mode in the menu of a column filter has the focus itself. */
    .p-menu-list:focus-visible .p-menu-item.p-focus > .p-menu-item-content,
    .p-tieredmenu-root-list:focus-visible .p-tieredmenu-item.p-focus > .p-tieredmenu-item-content,
    .p-select-list[data-p-focus-visible] .p-select-option.p-focus,
    .p-multiselect-list[data-p-focus-visible] .p-multiselect-option.p-focus,
    .p-datatable-filter-constraint-list > .p-datatable-filter-constraint:focus-visible {
        outline: ${dt('focus.ring.width')} ${dt('focus.ring.style')} ${dt('focus.ring.color')};
        outline-offset: calc(-1 * ${dt('focus.ring.width')});
    }

    /* The remove icon of a chip is a button: it answers the pointer with a wash of its own colour. */
    .p-chip-remove-icon:hover {
        background: color-mix(in srgb, currentColor 16%, transparent);
    }

    /* Safari on iOS zooms the page into a focused field whose text is under 16px, and leaves it
       zoomed. Under a finger every size of field is set in 16px at least. The tokens are raised and not
       the fields alone, so the button and the select beside a field stay as tall as it is. */
    @media (pointer: coarse) {
        :root,
        :host {
            ${atLeast16px('form.field.font.size')}
            ${atLeast16px('form.field.sm.font.size')}
            ${atLeast16px('form.field.lg.font.size')}
        }
    }
`;

export default css satisfies ExtendedCSS;
