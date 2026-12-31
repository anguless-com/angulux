export const style = /*css*/ `
    .p-scrollpanel {
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
    }

    .p-scrollpanel-content-container {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
    }

    .p-scrollpanel-content {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        box-sizing: border-box;
        border-radius: inherit;
        outline-color: transparent;
        scrollbar-width: none;
    }

    .p-scrollpanel-content::-webkit-scrollbar {
        display: none;
    }

    .p-scrollpanel-content:focus-visible {
        box-shadow: dt('scrollpanel.bar.focus.ring.shadow');
        outline: dt('scrollpanel.bar.focus.ring.width') dt('scrollpanel.bar.focus.ring.style') dt('scrollpanel.bar.focus.ring.color');
        outline-offset: calc(-1 * dt('scrollpanel.bar.focus.ring.width'));
    }

    .p-scrollpanel-bar {
        position: absolute;
        border-radius: dt('scrollpanel.bar.border.radius');
        cursor: pointer;
        touch-action: none;
        opacity: 0;
        background: dt('scrollpanel.bar.background');
        transition: opacity dt('scrollpanel.transition.duration');
    }

    .p-scrollpanel-bar-y {
        width: dt('scrollpanel.bar.size');
        inset-inline-end: 0;
    }

    .p-scrollpanel-bar-x {
        height: dt('scrollpanel.bar.size');
        inset-block-end: 0;
    }

    .p-scrollpanel:hover > .p-scrollpanel-bar,
    .p-scrollpanel:active > .p-scrollpanel-bar,
    .p-scrollpanel-content-container:focus-within ~ .p-scrollpanel-bar {
        opacity: 1;
    }
`;
