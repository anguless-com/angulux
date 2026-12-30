import { Component } from '@angular/core';
import { AccordionModule } from '@anguless/angulux/accordion';

@Component({
    selector: 'agl-accordion-multiple-doc',
    imports: [AccordionModule],
    template: `
        <div class="card card-block">
            <agl-accordion [(value)]="open" [multiple]="true">
                <agl-accordion-panel value="size">
                    <agl-accordion-header>Size</agl-accordion-header>
                    <agl-accordion-content>Small, medium and large.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="color">
                    <agl-accordion-header>Color</agl-accordion-header>
                    <agl-accordion-content>Green, gray and white.</agl-accordion-content>
                </agl-accordion-panel>
                <agl-accordion-panel value="price">
                    <agl-accordion-header>Price</agl-accordion-header>
                    <agl-accordion-content>From 10 to 80.</agl-accordion-content>
                </agl-accordion-panel>
            </agl-accordion>
        </div>
    `
})
export class MultipleDoc {
    open = ['size', 'color'];
}
