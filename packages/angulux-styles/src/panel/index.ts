export const style = /*css*/ `
    .p-panel {
        display: block;
        border: 1px solid dt('panel.border.color');
        border-radius: dt('panel.border.radius');
        background: dt('panel.background');
        color: dt('panel.color');
    }

    .p-panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
        padding: dt('panel.header.padding');
        background: dt('panel.header.background');
        color: dt('panel.header.color');
        border-style: solid;
        border-width: dt('panel.header.border.width');
        border-color: dt('panel.header.border.color');
        border-radius: dt('panel.header.border.radius');
    }

    .p-panel-toggleable .p-panel-header {
        padding: dt('panel.toggleable.header.padding');
    }

    .p-panel-title,
    .p-panel-header > div > :is(h1, h2, h3, h4, h5, h6) {
        margin: calc((1em - 1lh) / 2) 0;
        font: inherit;
        font-weight: dt('panel.title.font.weight');
    }

    .p-panel-header-actions {
        display: flex;
        flex-shrink: 0;
        align-items: center;
        gap: 0.5rem;
    }

    .p-panel-icons-start {
        order: -1;
    }

    .p-panel-header:has(> .p-panel-icons-start) {
        justify-content: flex-start;
    }

    .p-panel-header:has(> .p-panel-icons-center)::after {
        content: '';
    }

    .p-panel-header:has(> .p-panel-icons-center)::after,
    .p-panel-header:has(> .p-panel-icons-center) .p-panel-title {
        flex: 1;
    }

    .p-panel-content-container {
        display: grid;
        grid-template: 1fr / minmax(0, 1fr);
    }

    .p-panel-content-wrapper {
        min-height: 0;
    }

    .p-panel-content {
        padding: dt('panel.content.padding');
    }

    .p-panel-content-container:first-child > .p-panel-content-wrapper > .p-panel-content {
        padding: dt('panel.header.padding');
    }

    .p-panel-footer {
        padding: dt('panel.footer.padding');
    }
`;
