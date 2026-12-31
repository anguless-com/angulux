// Actions that are hidden cannot be reached. They can again at once when they are shown: `visibility` waits only on the way out.
export const style = /*css*/ `
    .p-speeddial {
        position: relative;
        display: flex;
        gap: dt('speeddial.gap');
    }

    .p-speeddial-button {
        z-index: 1;
    }

    .p-speeddial-button.p-speeddial-rotate {
        transition:
            transform 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,
            background dt('speeddial.transition.duration'),
            color dt('speeddial.transition.duration'),
            border-color dt('speeddial.transition.duration'),
            box-shadow dt('speeddial.transition.duration'),
            outline-color dt('speeddial.transition.duration');
        will-change: transform;
    }

    .p-speeddial-list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: inset-block-start 0s linear dt('speeddial.transition.duration');
        pointer-events: none;
        outline: 0 none;
        z-index: 2;
        gap: dt('speeddial.gap');
    }

    .p-speeddial-direction-up,
    .p-speeddial-direction-up .p-speeddial-list {
        flex-direction: column-reverse;
        align-items: center;
    }

    .p-speeddial-direction-down,
    .p-speeddial-direction-down .p-speeddial-list {
        flex-direction: column;
        align-items: center;
    }

    .p-speeddial-direction-left,
    .p-speeddial-direction-left .p-speeddial-list,
    [dir='rtl'] .p-speeddial-direction-right,
    [dir='rtl'] .p-speeddial-direction-right .p-speeddial-list {
        flex-direction: row-reverse;
        justify-content: center;
    }

    .p-speeddial-direction-right,
    .p-speeddial-direction-right .p-speeddial-list,
    [dir='rtl'] .p-speeddial-direction-left,
    [dir='rtl'] .p-speeddial-direction-left .p-speeddial-list {
        flex-direction: row;
        justify-content: center;
    }

    .p-speeddial-item {
        display: flex;
        transform: scale(0);
        opacity: 0;
        visibility: hidden;
        transition:
            transform 200ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,
            opacity 0.8s,
            visibility 200ms;
        will-change: transform;
    }

    .p-speeddial-circle .p-speeddial-item,
    .p-speeddial-semi-circle .p-speeddial-item,
    .p-speeddial-quarter-circle .p-speeddial-item {
        position: absolute;
    }

    .p-speeddial-mask {
        position: absolute;
        border-radius: dt('content.border.radius');
    }

    .p-speeddial-open .p-speeddial-list {
        pointer-events: auto;
    }

    .p-speeddial-open .p-speeddial-item {
        transform: scale(1);
        opacity: 1;
        visibility: visible;
        transition-property: transform, opacity;
    }

    .p-speeddial-open .p-speeddial-rotate {
        transform: rotate(45deg);
    }

    @media (prefers-reduced-motion: reduce) {
        .p-speeddial-button.p-speeddial-rotate,
        .p-speeddial-list,
        .p-speeddial-item,
        .p-speeddial-open .p-speeddial-item {
            transition: none;
        }
    }
`;
