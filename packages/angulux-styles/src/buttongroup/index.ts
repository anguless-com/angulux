export const style = /*css*/ `
    .p-buttongroup {
        display: inline-flex;
    }

    .p-buttongroup > * {
        position: relative;
    }

    .p-buttongroup .p-button {
        margin: 0;
    }

    .p-buttongroup > :has(> .p-button) {
        display: flex;
    }

    /* Two borders that meet are drawn as one. */
    .p-buttongroup > :not(:first-child) {
        margin-inline-start: -1px;
    }

    .p-buttongroup > .p-button:not(:first-child),
    .p-buttongroup > :not(:first-child) > .p-button,
    .p-buttongroup > .p-splitbutton:not(:first-child) .p-splitbutton-button {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }

    .p-buttongroup > .p-button:not(:last-child),
    .p-buttongroup > :not(:last-child) > .p-button,
    .p-buttongroup > .p-splitbutton:not(:last-child) .p-splitbutton-dropdown {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }

    /* The border of the button that is pointed at or in use is whole, above its neighbors. */
    .p-buttongroup > :hover {
        z-index: 1;
    }

    .p-buttongroup > :focus-within {
        z-index: 2;
    }

    /* The menu of a split button stands above the page, and not only above the group. */
    .p-buttongroup > :has(.p-tieredmenu) {
        z-index: auto;
    }
`;
