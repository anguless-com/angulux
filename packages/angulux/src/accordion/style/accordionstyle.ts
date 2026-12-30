import { Injectable } from '@angular/core';
import { style as accordion_style } from '@anguless/angulux-styles/accordion';
import { BaseStyle } from '@anguless/angulux/base';

const style = /*css*/ `
    ${accordion_style}

    /* The element is one of its own name, which a browser lays out as a word in a line: a margin above it did nothing. */
    .p-accordion {
        display: block;
    }

    .p-accordionheader-toggle-icon.icon-start {
        order: -1;
    }

    .p-accordionheader:has(.p-accordionheader-toggle-icon.icon-start) {
        justify-content: flex-start;
        gap: dt('accordion.header.padding');
    }

    .p-accordionheader.p-ripple {
        overflow: hidden;
        position: relative;
    }

    .p-accordioncontent .p-motion {
        display: grid;
        grid-template-rows: 1fr;
    }

    /* A header in a heading of the page looks like one on its own. */
    .p-accordionpanel > :is(h1, h2, h3, h4, h5, h6) {
        margin: 0;
        font: inherit;
    }
`;

const classes = {
    root: 'p-accordion p-component',
    panel: ({ instance }) => [
        'p-accordionpanel',
        {
            'p-accordionpanel-active': instance.active(),
            'p-disabled': instance.disabled()
        }
    ],
    header: 'p-accordionheader',
    toggleicon: 'p-accordionheader-toggle-icon',
    contentContainer: 'p-accordioncontent',
    contentWrapper: 'p-accordioncontent-wrapper',
    content: 'p-accordioncontent-content'
};

@Injectable()
export class AccordionStyle extends BaseStyle {
    name = 'accordion';

    style = style;

    classes = classes;
}

/**
 *
 * Accordion stacks panels of content, each under a header that opens and closes it.
 *
 * @module accordionstyle
 *
 */
export enum AccordionClasses {
    /**
     * Class name of the root element
     */
    root = 'p-accordion',
    /**
     * Class name of the content wrapper
     */
    contentwrapper = 'p-accordioncontent',
    /**
     * Class name of the content
     */
    content = 'p-accordioncontent-content',
    /**
     * Class name of the header
     */
    header = 'p-accordionheader',
    /**
     * Class name of the toggle icon
     */
    toggleicon = 'p-accordionheader-toggle-icon',
    /**
     * Class name of the panel
     */
    panel = 'p-accordionpanel'
}

export interface AccordionStyle extends BaseStyle {}
