import { Component } from '@angular/core';
import { AccordionModule } from '@anguless/angulux/accordion';

@Component({
    selector: 'agl-accordion-disabled-doc',
    imports: [AccordionModule],
    template: `
        <div class="card card-block">
            <agl-accordion>
                <agl-accordion-panel value="personal">
                    <agl-accordion-header>Personal orders</agl-accordion-header>
                    <agl-accordion-content>Ready to use.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="business" [disabled]="true">
                    <agl-accordion-header>Business orders</agl-accordion-header>
                    <agl-accordion-content>Not open yet.</agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>
        </div>
    `
})
export class DisabledDoc {}
