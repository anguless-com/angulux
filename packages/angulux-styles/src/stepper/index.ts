export const style = /*css*/ `
    /* The elements have names of their own, which a browser lays out as words in a line. */
    .p-stepper,
    .p-steppanels,
    .p-steppanel {
        display: block;
    }

    .p-steplist {
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 0;
        padding: 0;
        list-style-type: none;
        overflow-x: auto;
    }

    .p-step {
        position: relative;
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: dt('stepper.step.gap');
        padding: dt('stepper.step.padding');
    }

    .p-step:last-of-type {
        flex: initial;
    }

    .p-step-header {
        border: 0 none;
        display: inline-flex;
        min-width: 0;
        font: inherit;
        align-items: center;
        text-decoration: none;
        cursor: pointer;
        transition:
            background dt('stepper.transition.duration'),
            color dt('stepper.transition.duration'),
            border-color dt('stepper.transition.duration'),
            outline-color dt('stepper.transition.duration'),
            box-shadow dt('stepper.transition.duration');
        border-radius: dt('stepper.step.header.border.radius');
        outline-color: transparent;
        background: transparent;
        padding: dt('stepper.step.header.padding');
        gap: dt('stepper.step.header.gap');
    }

    .p-step-header:focus-visible {
        box-shadow: dt('stepper.step.header.focus.ring.shadow');
        outline: dt('stepper.step.header.focus.ring.width') dt('stepper.step.header.focus.ring.style') dt('stepper.step.header.focus.ring.color');
        outline-offset: dt('stepper.step.header.focus.ring.offset');
    }

    .p-step-title {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        color: dt('stepper.step.title.color');
        font-weight: dt('stepper.step.title.font.weight');
        transition:
            background dt('stepper.transition.duration'),
            color dt('stepper.transition.duration'),
            border-color dt('stepper.transition.duration'),
            box-shadow dt('stepper.transition.duration'),
            outline-color dt('stepper.transition.duration');
    }

    .p-step-number {
        display: flex;
        align-items: center;
        justify-content: center;
        color: dt('stepper.step.number.color');
        border: 2px solid dt('stepper.step.number.border.color');
        background: dt('stepper.step.number.background');
        min-width: dt('stepper.step.number.size');
        height: dt('stepper.step.number.size');
        line-height: dt('stepper.step.number.size');
        font-size: dt('stepper.step.number.font.size');
        z-index: 1;
        border-radius: dt('stepper.step.number.border.radius');
        position: relative;
        font-weight: dt('stepper.step.number.font.weight');
    }

    .p-step-number::after {
        content: ' ';
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: dt('stepper.step.number.border.radius');
        box-shadow: dt('stepper.step.number.shadow');
    }

    .p-step-active .p-step-header,
    .p-step-header:disabled {
        cursor: default;
    }

    .p-step-active .p-step-number {
        background: dt('stepper.step.number.active.background');
        border-color: dt('stepper.step.number.active.border.color');
        color: dt('stepper.step.number.active.color');
    }

    .p-step-active .p-step-title {
        color: dt('stepper.step.title.active.color');
    }

    .p-step:has(~ .p-step-active) .p-stepper-separator {
        background: dt('stepper.separator.active.background');
    }

    .p-stepper-separator {
        flex: 1 1 0;
        background: dt('stepper.separator.background');
        width: 100%;
        height: dt('stepper.separator.size');
        transition:
            background dt('stepper.transition.duration'),
            color dt('stepper.transition.duration'),
            border-color dt('stepper.transition.duration'),
            box-shadow dt('stepper.transition.duration'),
            outline-color dt('stepper.transition.duration');
    }

    .p-steppanels {
        padding: dt('stepper.steppanels.padding');
    }

    .p-steppanel {
        background: dt('stepper.steppanel.background');
        color: dt('stepper.steppanel.color');
    }

    .p-steppanel:focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
    }

    .p-steppanel .p-motion {
        display: grid;
        grid-template-rows: 1fr;
    }

    .p-stepper:has(> .p-stepitem),
    .p-stepitem {
        display: flex;
        flex-direction: column;
    }

    .p-stepitem.p-stepitem-active {
        flex: 1 1 auto;
    }

    .p-stepitem > .p-step {
        flex: initial;
    }

    .p-stepitem > .p-step .p-step-title {
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: start;
    }

    .p-stepitem > .p-steppanel > .p-motion > .p-steppanel-content-wrapper {
        position: relative;
        min-height: 0;
    }

    /* Under the name of the step, in every item: the last one stood 4px further in than the others. */
    .p-stepitem > .p-steppanel > .p-motion > .p-steppanel-content-wrapper > .p-steppanel-content {
        padding: dt('stepper.steppanel.padding');
        margin-inline-start: calc(dt('stepper.step.number.size') + dt('stepper.steppanel.indent'));
    }

    .p-steppanel-content-wrapper > .p-stepper-separator {
        position: absolute;
        inset-block: 0;
        width: dt('stepper.separator.size');
        height: auto;
        margin: dt('stepper.separator.margin');
        /* From the edge that the margin names to the middle of the number. */
        transform: translateX(-150%);
    }

    /* The margin is one of the left side. */
    .p-steppanel-content-wrapper > .p-stepper-separator:dir(rtl) {
        margin: 0;
        inset-inline-start: calc(dt('stepper.step.number.size') / 2 + 0.5rem);
        transform: translateX(50%);
    }

    .p-stepitem:has(~ .p-stepitem-active) > .p-steppanel > .p-motion > .p-steppanel-content-wrapper > .p-stepper-separator {
        background: dt('stepper.separator.active.background');
    }
`;
