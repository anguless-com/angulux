import { Component } from '@angular/core';
import { AccordionModule } from '@anguless/angulux/accordion';

@Component({
    selector: 'agl-accordion-heading-doc',
    imports: [AccordionModule],
    template: `
        <div class="card card-block">
            <agl-accordion>
                <agl-accordion-panel value="delivery">
                    <h3><agl-accordion-header>When will my order arrive?</agl-accordion-header></h3>
                    <agl-accordion-content>Two to four working days after it is sent.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="returns">
                    <h3><agl-accordion-header>How do I send something back?</agl-accordion-header></h3>
                    <agl-accordion-content>Within 30 days, in its own box.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="invoice">
                    <h3><agl-accordion-header>Where is my invoice?</agl-accordion-header></h3>
                    <agl-accordion-content>In the message that confirmed the order.</agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>
        </div>
    `
})
export class HeadingDoc {}
