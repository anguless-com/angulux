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

/** What the first token paints, the second one paints, on the element this is written for and in it. */
const paintedAs = (token: string, other: string): string => `${$dt(token).name}: ${$dt(other).variable};`;

/** What is taller than a line of words when it stands in the cell of a table. */
const control = ':is(agl-button, .p-button, .p-inputtext, .p-inputwrapper, .p-splitbutton, .p-togglebutton, .p-selectbutton)';

/** What stands around the field of a cell that is being edited, beside a toggler or alone. */
const editor = ':is(agl-celleditor, agl-treetablecelleditor, agl-treetable-cell-editor)';

/**
 * The height of a row of words: a line and the padding of its cell. The padding is the one of the preset
 * in use, read as in `atLeast16px`; the token holds two sides, and only the first counts here.
 */
const rowOfWords = (token: string): string => {
    const { value } = $dt(token);

    return typeof value === 'string' ? `height: calc(1lh + 2 * ${value.trim().split(/\s+/)[0]} + 1px);` : '';
};

/** What puts content of a cell on a line of its own. */
const block = ':is(p, div, ul, ol, br)';

const css = ({ dt }: StyleOptions) => /*css*/ `
    li.p-autocomplete-option,
    div.p-cascadeselect-option-content,
    li.p-listbox-option,
    li.p-multiselect-option,
    li.p-select-option,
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

    /* The page a trail ends at is the one read now: in the color of the text, where the way to it is muted. */
    .p-breadcrumb-item-link[aria-current] .p-breadcrumb-item-label {
        color: ${dt('text.color')};
    }

    /* The header of a panel is as high with a button in it as without one, for two panels side by side. */
    .p-panel-header-actions {
        min-height: calc(1em + 1.5rem);
        margin-block: -0.75rem;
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

    /* A row with a button or a field in it is as tall as a row of words: the control stands in the padding
       of the cell instead of adding to it, so rows keep one rhythm and do not jump when a cell opens its
       editor. The control is in the cell, in one wrapper around it or in an editor. A cell that stacks
       content, or spans columns, keeps its padding. The selector outweighs the padding of a cell, and not
       that of a small or a large table. */
    :is(.p-datatable, .p-treetable) table > :is(.p-datatable-tbody, .p-treetable-tbody) > tr > td:where(:not([colspan]):has(> ${control}, > :only-child > ${control}, > ${editor} > ${control}):not(:has(> ${block}:not(:only-child), > :only-child:not(${control}) > ${block}))) {
        padding-block: 0.1875rem;
    }

    /* A row of controls alone, with no cell of words to hold it open, is as tall as the other rows too. A
       small or a large table has a padding of its own, and so do the tables inside it. */
    .p-datatable table > .p-datatable-tbody > tr:not(:is(.p-datatable-sm, .p-datatable-lg) *):has(> td > ${control}, > td > * > ${control}) {
        ${rowOfWords('datatable.body.cell.padding')}
    }

    .p-treetable table > .p-treetable-tbody > tr:not(:is(.p-treetable-sm, .p-treetable-lg) *):has(> td > ${control}, > td > * > ${control}) {
        ${rowOfWords('treetable.body.cell.padding')}
    }

    .p-treetable-tbody > tr > td > * > .p-treetable-toggler {
        margin-block: -0.375rem;
    }

    .p-treetable-tbody > tr > td > * > .p-treetable-node-checkbox {
        margin-block: -0.0625rem;
        vertical-align: middle;
    }

    /* The middle that vertical-align goes by is the middle of a small letter. The toggler and the checkbox of
       a row stand level with the middle of a capital, as the other marks beside a line of words do. */
    .p-treetable-tbody > tr > td > :is(agl-treetabletoggler, agl-treetable-toggler, agl-treetablecheckbox, agl-treetable-checkbox, agl-tree-table-checkbox) {
        position: relative;
        top: calc((1ex - 1cap) / 2);
    }

    /* Words in a span after them were set lower, to meet them. They stand on the line of the row. */
    .p-treetable-tbody > tr > td > :is(agl-treetablecheckbox, agl-treetable-checkbox, agl-tree-table-checkbox) + span {
        vertical-align: baseline;
    }

    .p-treetable-tbody > tr > td > :is(agl-treetablecheckbox, agl-treetable-checkbox, agl-tree-table-checkbox) {
        margin-inline-end: 0.25rem;
    }

    /* The icon of a sortable header stands level with the words, a step away from them. In a wrapper of the
       application's own, the wrapper places it. */
    th > :is(agl-sorticon, agl-treetablesorticon, agl-treetable-sort-icon, agl-tree-table-sort-icon) {
        display: inline-flex;
        align-items: center;
        margin-inline-start: 0.25rem;
        vertical-align: -0.125em;
    }

    /* The filter button of a header is level with the words and adds nothing to the height of the header: its
       box is one line tall, and the button stands out of it. Under a finger the button keeps its size. */
    .p-datatable-thead .p-datatable-popover-filter {
        align-items: center;
        height: 1lh;
        vertical-align: bottom;
    }

    .p-datatable-thead .p-datatable-popover-filter agl-button {
        display: flex;
    }

    @media (pointer: fine) {
        .p-datatable-thead .p-button.p-datatable-column-filter-button {
            width: 1.75rem;
            height: 1.75rem;
            padding: 0;
        }
    }

    /* A table has square corners, and so has the paginator that is part of it: on a dark page its round ones
       left a notch at each end of the line between them. */
    :is(.p-datatable, .p-treetable) > .p-paginator {
        border-radius: 0;
    }

    /* The buttons of a paginator are narrower on a phone, to stand on one line. They are circles in other
       presets and lose as much of their height; here they have corners, and keep it for the finger. */
    @media (max-width: 30rem) {
        .p-paginator :is(.p-paginator-page, .p-paginator-first, .p-paginator-prev, .p-paginator-next, .p-paginator-last) {
            height: ${dt('paginator.nav.button.height')};
            aspect-ratio: auto;
        }
    }

    /* The selects and the field of a paginator are as tall as its buttons: with a choice of rows per page it is
       as tall as without one. */
    :is(.p-paginator-rpp-dropdown, .p-paginator-jtp-dropdown) > .p-select-label,
    .p-paginator-jtp-input > .p-inputtext {
        padding-block: max(0px, (${dt('paginator.nav.button.height')} - 2px - 1lh) / 2);
    }

    /* The table asks for the blue of a note on the button that adds a rule to the filter of a column. Here it
       is a command, in the colour of the two buttons under it. */
    .p-datatable-filter-add-rule-button.p-button-info {
        ${paintedAs('button.text.info.color', 'button.text.primary.color')}
        ${paintedAs('button.text.info.hover.background', 'button.text.primary.hover.background')}
        ${paintedAs('button.text.info.active.background', 'button.text.primary.active.background')}
        ${paintedAs('button.info.focus.ring.color', 'button.primary.focus.ring.color')}
    }

    /* The close button of a message stands in the padding of the message instead of adding to it, so a message
       that can be closed is as tall as one that cannot, and its cross ends where the padding does. A simple
       message has no padding to stand in: its button is as small as a target may be (24px), and reaches a
       pixel or two over and under the words. */
    .p-message:not(.p-message-simple) .p-message-close-button {
        margin-block: -0.3125rem;
        margin-inline-end: -0.375rem;
    }

    .p-message-simple .p-message-close-button {
        width: 1.5rem;
        height: 1.5rem;
        margin-block: -0.1875rem;
    }

    /* The marker of an event is level with the first line of its words, and the line between two markers still
       reaches the next one. Along a horizontal timeline a marker gave way to the line and was not round. */
    .p-timeline-event-marker {
        flex-shrink: 0;
    }

    .p-timeline-vertical .p-timeline-event-marker {
        margin-block-start: max(0px, (1lh - ${dt('timeline.event.marker.size')}) / 2);
    }

    .p-timeline-vertical .p-timeline-event-connector {
        margin-block-end: min(0px, (${dt('timeline.event.marker.size')} - 1lh) / 2);
    }

    /* The first line of a toast is level with its icon, where the line is taller than the icon. The offset is
       on that line, which has a type size of its own: the text around it is the size of the page. */
    .p-toast-message-icon + .p-toast-message-text > .p-toast-summary {
        margin-block-start: min(0px, (${dt('toast.icon.size')} - 1lh) / 2);
    }

    /* The checkbox and the radio button that select a row stood on the bottom of their line, under the middle
       of the words of the row. One that the application puts in a cell is placed by the application. */
    :is(th, td) > :is(agl-tablecheckbox, agl-tableheadercheckbox, agl-treetableheadercheckbox) .p-checkbox {
        margin-block-end: max(0px, (1lh - ${dt('checkbox.height')}) / 2);
    }

    td > agl-tableradiobutton .p-radiobutton {
        margin-block-end: max(0px, (1lh - ${dt('radiobutton.height')}) / 2);
    }

    /* The box that chooses every option stands in the column of the boxes of the options. */
    .p-multiselect-header > agl-checkbox,
    .p-listbox-header > agl-checkbox {
        margin-inline-start: 0.25rem;
    }

    /* The words over a list stand over the words in it. */
    .p-listbox-header[id] {
        padding-inline: 0.75rem;
    }

    /* A dialog wider than the screen stops short of its edges, where its corners and its border are seen. Any
       width an application asks for in its own rules outweighs this one. */
    :where(.p-dialog:not(.p-dialog-maximized)) {
        max-width: calc(100% - 2rem);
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
