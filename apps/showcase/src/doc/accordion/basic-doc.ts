import { Component } from '@angular/core';
import { AccordionModule } from '@anguless/angulux/accordion';

@Component({
    selector: 'agl-accordion-basic-doc',
    imports: [AccordionModule],
    template: `
        <div class="card card-block">
            <agl-accordion value="delivery">
                <agl-accordion-panel value="delivery">
                    <agl-accordion-header>When will my order arrive?</agl-accordion-header>
                    <agl-accordion-content>Two to four working days after it is sent.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="returns">
                    <agl-accordion-header>How do I send something back?</agl-accordion-header>
                    <agl-accordion-content>Within 30 days, in its own box.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="invoice">
                    <agl-accordion-header>Where is my invoice?</agl-accordion-header>
                    <agl-accordion-content>In the message that confirmed the order.</agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>
        </div>
    `
})
export class BasicDoc {}
