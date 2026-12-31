import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/stepper';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: ({ instance }) => ['p-stepper p-component', { 'p-readonly': instance.linear() }],
    separator: 'p-stepper-separator',
    list: 'p-steplist',
    item: ({ instance }) => ['p-stepitem', { 'p-stepitem-active': instance.isActive() }],
    step: ({ instance }) => ['p-step', { 'p-step-active': instance.active(), 'p-disabled': instance.disabled() && !instance.active() }],
    header: 'p-step-header',
    number: 'p-step-number',
    title: 'p-step-title',
    panels: 'p-steppanels',
    panel: ({ instance }) => ['p-steppanel', { 'p-steppanel-active': instance.isVertical() && instance.active() }],
    contentWrapper: 'p-steppanel-content-wrapper',
    content: 'p-steppanel-content'
};

@Injectable()
export class StepperStyle extends BaseStyle {
    name = 'stepper';

    style = style;

    classes = classes;
}

/**
 *
 * Stepper takes the reader through a task one step at a time.
 *
 * @module stepperstyle
 *
 */
export enum StepperClasses {
    /**
     * Class name of the root element
     */
    root = 'p-stepper',
    /**
     * Class name of the separator element
     */
    separator = 'p-stepper-separator',
    /**
     * Class name of the row of steps
     */
    list = 'p-steplist',
    /**
     * Class name of the item element
     */
    item = 'p-stepitem',
    /**
     * Class name of the step element
     */
    step = 'p-step',
    /**
     * Class name of the header element of a step
     */
    header = 'p-step-header',
    /**
     * Class name of the number element of a step
     */
    number = 'p-step-number',
    /**
     * Class name of the title element of a step
     */
    title = 'p-step-title',
    /**
     * Class name of the element that holds the panels
     */
    panels = 'p-steppanels',
    /**
     * Class name of the panel element
     */
    panel = 'p-steppanel',
    /**
     * Class name of the content wrapper element of a panel
     */
    contentWrapper = 'p-steppanel-content-wrapper',
    /**
     * Class name of the content element of a panel
     */
    content = 'p-steppanel-content'
}

export interface StepperStyle extends BaseStyle {}
