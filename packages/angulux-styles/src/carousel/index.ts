export const style = /*css*/ `
    .p-carousel {
        display: flex;
        flex-direction: column;
    }

    .p-carousel-content-container {
        display: flex;
        flex-direction: column;
    }

    .p-carousel-content {
        display: flex;
        flex-direction: row;
        gap: dt('carousel.content.gap');
    }

    .p-carousel-viewport {
        flex: 1 1 0;
        min-width: 0;
        overflow: hidden;
        touch-action: pan-y pinch-zoom;
    }

    .p-carousel-item-list {
        display: flex;
        flex-direction: row;
        transition: transform 0.5s ease;
    }

    .p-carousel-horizontal .p-carousel-item-list:dir(rtl) {
        --p-carousel-direction: 1;
    }

    .p-carousel-item {
        flex: 1 0 100%;
        min-width: 0;
        min-height: 0;
    }

    .p-carousel-horizontal :is(.p-carousel-prev-button, .p-carousel-next-button):dir(rtl) .p-icon {
        transform: rotate(180deg);
    }

    .p-carousel-prev-button,
    .p-carousel-next-button {
        align-self: center;
        flex-shrink: 0;
    }

    .p-carousel-indicator-list {
        display: flex;
        flex-direction: row;
        justify-content: center;
        flex-wrap: wrap;
        padding: dt('carousel.indicator.list.padding');
        gap: dt('carousel.indicator.list.gap');
        margin: 0;
        list-style: none;
    }

    .p-carousel-indicator-button {
        display: flex;
        align-items: center;
        justify-content: center;
        background: dt('carousel.indicator.background');
        width: dt('carousel.indicator.width');
        height: dt('carousel.indicator.height');
        border: 0 none;
        transition:
            background dt('carousel.transition.duration'),
            color dt('carousel.transition.duration'),
            outline-color dt('carousel.transition.duration'),
            box-shadow dt('carousel.transition.duration');
        outline-color: transparent;
        border-radius: dt('carousel.indicator.border.radius');
        padding: 0;
        margin: 0;
        position: relative;
        user-select: none;
        cursor: pointer;
    }

    .p-carousel-indicator-button::after {
        content: '';
        position: absolute;
        inset-inline: 0;
        height: 1.5rem;
    }

    .p-carousel-indicator-button:focus-visible {
        box-shadow: dt('carousel.indicator.focus.ring.shadow');
        outline: dt('carousel.indicator.focus.ring.width') dt('carousel.indicator.focus.ring.style') dt('carousel.indicator.focus.ring.color');
        outline-offset: dt('carousel.indicator.focus.ring.offset');
    }

    .p-carousel-indicator-button:hover {
        background: dt('carousel.indicator.hover.background');
    }

    .p-carousel-indicator-active .p-carousel-indicator-button {
        background: dt('carousel.indicator.active.background');
    }

    .p-carousel-vertical .p-carousel-content {
        flex-direction: column;
    }

    .p-carousel-vertical .p-carousel-viewport {
        flex: 0 0 auto;
        touch-action: pan-x pinch-zoom;
    }

    .p-carousel-vertical .p-carousel-item-list {
        flex-direction: column;
        height: 100%;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-carousel-item-list {
            transition: none;
        }
    }
`;
