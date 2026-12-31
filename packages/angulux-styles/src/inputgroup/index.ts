export const style = /*css*/ `
    .p-inputgroup,
    .p-inputgroup .p-iconfield,
    .p-inputgroup .p-floatlabel,
    .p-inputgroup .p-iftalabel {
        display: flex;
        align-items: stretch;
        width: 100%;
    }

    .p-inputgroup .p-floatlabel .p-inputwrapper,
    .p-inputgroup .p-iftalabel .p-inputwrapper {
        display: inline-flex;
    }

    .p-inputgroup .p-inputtext,
    .p-inputgroup .p-textarea,
    .p-inputgroup .p-inputwrapper {
        flex: 1 1 auto;
        width: 1%;
    }

    .p-inputgroup > :is(.p-inputtext, .p-textarea, .p-inputwrapper, .p-iconfield, .p-floatlabel, .p-iftalabel) {
        min-width: 5rem;
    }

    .p-inputgroup > * {
        margin: 0;
    }

    /* A button is as high as the group, also where an addon takes two lines. */
    .p-inputgroup > :has(> .p-button) {
        display: flex;
    }

    /* The field gives the group its height, so that it is as high as a field on its own. */
    .p-inputgroupaddon {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: dt('inputgroup.addon.padding');
        padding-block: 0;
        font-size: dt('form.field.font.size', '1rem');
        background: dt('inputgroup.addon.background');
        color: dt('inputgroup.addon.color');
        border: 1px solid dt('inputgroup.addon.border.color');
        border-inline-width: 0;
        border-radius: dt('inputgroup.addon.border.radius');
        min-width: dt('inputgroup.addon.min.width');
        overflow-wrap: anywhere;
    }

    .p-inputgroupaddon:first-child,
    .p-inputgroupaddon + .p-inputgroupaddon {
        border-inline-start-width: 1px;
    }

    .p-inputgroupaddon:last-child {
        border-inline-end-width: 1px;
    }

    .p-inputgroup:has(.p-inputtext-sm, .p-select-sm, .p-multiselect-sm) > .p-inputgroupaddon {
        font-size: dt('inputtext.sm.font.size');
    }

    .p-inputgroup:has(.p-inputtext-lg, .p-select-lg, .p-multiselect-lg) > .p-inputgroupaddon {
        font-size: dt('inputtext.lg.font.size');
    }

    .p-inputgroupaddon:has(.p-button) {
        align-items: stretch;
        padding: 0;
        min-width: 0;
    }

    .p-inputgroupaddon .p-button {
        margin-block: -1px;
        height: calc(100% + 2px);
        border-radius: 0;
    }

    /* Two borders that meet are drawn as one. */
    .p-inputgroup > :not(.p-inputgroupaddon) + :not(.p-inputgroupaddon) {
        margin-inline-start: -1px;
    }

    .p-inputgroup > :not(:first-child):is(.p-component, .p-inputgroupaddon),
    .p-inputgroup > :not(:first-child, .p-inputgroupaddon) > :is(.p-inputtext, .p-textarea, .p-select, .p-multiselect, .p-button, .p-inputnumber-button),
    .p-inputgroup > :not(:first-child) > .p-inputwrapper > .p-inputtext,
    .p-inputgroup > .p-splitbutton:not(:first-child) .p-splitbutton-button {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }

    .p-inputgroup > :not(:last-child):is(.p-component, .p-inputgroupaddon),
    .p-inputgroup > :not(:last-child, .p-inputgroupaddon) > :is(.p-inputtext, .p-textarea, .p-select, .p-multiselect, .p-button, .p-inputnumber-button),
    .p-inputgroup > :not(:last-child) > .p-inputwrapper > .p-inputtext,
    .p-inputgroup > .p-inputnumber:not(:last-child) .p-inputnumber-button,
    .p-inputgroup > .p-splitbutton:not(:last-child) .p-splitbutton-dropdown {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }

    /* The border of the part that is pointed at, wrong or in use is whole, above its neighbors. */
    .p-inputgroup > :is(:hover, .p-invalid, :has(.p-invalid)) {
        z-index: 1;
    }

    .p-inputgroup > :focus-within {
        z-index: 2;
    }

    /* What it opens stands above the page, and not only above the group. */
    .p-inputgroup > :has(.p-overlay, .p-datepicker-panel, .p-tieredmenu) {
        z-index: auto;
    }

    .p-inputgroup > .p-button:not(.p-button-icon-only) {
        width: auto;
    }
`;
