export const style = /*css*/ `
    .p-listbox {
        display: block;
        background: dt('listbox.background');
        color: dt('listbox.color');
        border: 1px solid dt('listbox.border.color');
        border-radius: dt('listbox.border.radius');
        transition:
            background dt('listbox.transition.duration'),
            color dt('listbox.transition.duration'),
            border-color dt('listbox.transition.duration'),
            box-shadow dt('listbox.transition.duration'),
            outline-color dt('listbox.transition.duration');
        outline-color: transparent;
        box-shadow: dt('listbox.shadow');
    }

    .p-listbox.p-disabled {
        opacity: 1;
        background: dt('listbox.disabled.background');
        color: dt('listbox.disabled.color');
    }

    .p-listbox.p-disabled .p-listbox-option {
        color: dt('listbox.disabled.color');
    }

    .p-listbox.p-invalid {
        border-color: dt('listbox.invalid.border.color');
    }

    .p-listbox:focus-within {
        border-color: dt('form.field.focus.border.color');
    }

    .p-listbox-header {
        display: flex;
        align-items: center;
        padding: dt('listbox.list.header.padding');
    }

    .p-listbox-header > .p-iconfield {
        flex-grow: 1;
    }

    .p-listbox-filter {
        width: 100%;
    }

    .p-listbox-list-container {
        overflow: auto;
    }

    .p-listbox-list {
        list-style-type: none;
        margin: 0;
        padding: dt('listbox.list.padding');
        outline: 0 none;
        display: flex;
        flex-direction: column;
        gap: dt('listbox.list.gap');
    }

    .p-listbox-option {
        display: flex;
        align-items: center;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        padding: dt('listbox.option.padding');
        border: 0 none;
        border-radius: dt('listbox.option.border.radius');
        color: dt('listbox.option.color');
        transition:
            background dt('listbox.transition.duration'),
            color dt('listbox.transition.duration'),
            border-color dt('listbox.transition.duration'),
            box-shadow dt('listbox.transition.duration'),
            outline-color dt('listbox.transition.duration');
    }

    .p-listbox-striped li:nth-child(even of .p-listbox-option) {
        background: dt('listbox.option.striped.background');
    }

    .p-listbox .p-listbox-list .p-listbox-option.p-listbox-option-selected {
        background: dt('listbox.option.selected.background');
        color: dt('listbox.option.selected.color');
    }

    .p-listbox:not(.p-disabled) .p-listbox-option.p-listbox-option-selected.p-focus {
        background: dt('listbox.option.selected.focus.background');
        color: dt('listbox.option.selected.focus.color');
    }

    .p-listbox:not(.p-disabled) .p-listbox-option:not(.p-listbox-option-selected):not(.p-disabled).p-focus {
        background: dt('listbox.option.focus.background');
        color: dt('listbox.option.focus.color');
    }

    .p-listbox:not(.p-disabled) .p-listbox-option:not(.p-listbox-option-selected):not(.p-disabled):hover {
        background: dt('listbox.option.focus.background');
        color: dt('listbox.option.focus.color');
    }

    .p-listbox-option-blank-icon {
        flex-shrink: 0;
    }

    .p-listbox-option-check-icon {
        position: relative;
        flex-shrink: 0;
        margin-inline-start: dt('listbox.checkmark.gutter.start');
        margin-inline-end: dt('listbox.checkmark.gutter.end');
        color: dt('listbox.checkmark.color');
    }

    /* A checkmark stands out to the start, so that the words keep their place. A box is in line with the one over it. */
    .p-listbox-option-check-icon:where(.p-checkbox) {
        margin-inline-start: 0;
    }

    .p-listbox-option-group {
        margin: 0;
        padding: dt('listbox.option.group.padding');
        color: dt('listbox.option.group.color');
        background: dt('listbox.option.group.background');
        font-weight: dt('listbox.option.group.font.weight');
    }

    .p-listbox-empty-message {
        padding: dt('listbox.empty.message.padding');
    }

    .p-listbox-fluid {
        width: 100%;
    }

    .p-listbox-draggable .p-listbox-option {
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
    }

    .p-listbox-dragging {
        cursor: grabbing;
    }

    .p-listbox-dragging .p-listbox-option {
        cursor: inherit;
    }

    .p-listbox-option-dragged {
        opacity: 0.4;
    }

    .p-listbox-option-drop-before {
        box-shadow: inset 0 2px dt('primary.color');
    }

    .p-listbox-option-drop-after {
        box-shadow: inset 0 -2px dt('primary.color');
    }

    .p-listbox-list-drop {
        box-shadow: inset 0 0 0 2px dt('primary.color');
    }

    .p-listbox .p-listbox-drag-preview {
        overflow: visible;
        background: dt('listbox.background');
        color: dt('listbox.option.color');
        border-radius: dt('listbox.option.border.radius');
        box-shadow: dt('overlay.popover.shadow');
    }

    .p-listbox-drag-count {
        position: absolute;
        inset-block-start: -0.5rem;
        inset-inline-end: -0.5rem;
        min-width: 1.25rem;
        padding: 0 0.25rem;
        border-radius: 1rem;
        background: dt('primary.color');
        color: dt('primary.contrast.color');
        font-size: 0.75rem;
        line-height: 1.25rem;
        text-align: center;
    }
`;
