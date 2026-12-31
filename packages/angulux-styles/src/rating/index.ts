export const style = /*css*/ `
    .p-rating {
        position: relative;
        display: inline-flex;
        align-items: center;
        margin-inline-start: calc(-1 * dt('rating.gap'));
    }

    .p-rating-option {
        display: inline-flex;
        align-items: center;
        padding: dt('rating.gap');
        cursor: pointer;
        outline-color: transparent;
        border-radius: 50%;
        transition:
            background dt('rating.transition.duration'),
            color dt('rating.transition.duration'),
            border-color dt('rating.transition.duration'),
            outline-color dt('rating.transition.duration'),
            box-shadow dt('rating.transition.duration');
    }

    .p-rating-option:has(:focus-visible) {
        box-shadow: dt('rating.focus.ring.shadow');
        outline: dt('rating.focus.ring.width') dt('rating.focus.ring.style') dt('rating.focus.ring.color');
        outline-offset: dt('rating.focus.ring.offset');
    }

    .p-rating-icon {
        color: dt('rating.icon.color');
        transition:
            background dt('rating.transition.duration'),
            color dt('rating.transition.duration'),
            border-color dt('rating.transition.duration'),
            outline-color dt('rating.transition.duration'),
            box-shadow dt('rating.transition.duration');
        font-size: dt('rating.icon.size');
        width: dt('rating.icon.size');
        height: dt('rating.icon.size');
    }

    /* The stars up to the one that is pointed at, as many as a click gives. */
    .p-rating:not(.p-disabled):not(.p-readonly) .p-rating-option:is(:hover, :has(~ .p-rating-option:hover)) .p-rating-icon {
        color: dt('rating.icon.hover.color');
    }

    .p-rating-option-active .p-rating-icon {
        color: dt('rating.icon.active.color');
    }

    .p-rating-off-icon.p-invalid {
        color: dt('form.field.invalid.border.color');
    }

    .p-rating.p-readonly .p-rating-option {
        cursor: default;
    }
`;
