import { Component } from '@angular/core';
import { ScrollTopModule } from '@anguless/angulux/scrolltop';

@Component({
    selector: 'agl-scrolltop-element-doc',
    imports: [ScrollTopModule],
    template: `
        <div class="card card-block">
            <div style="height: 12rem; overflow: auto" tabindex="0" role="region" aria-label="A long text">
                @for (part of parts; track part) {
                    <p>Part {{ part }}. Scroll down for the button that goes back to the top.</p>
                }
                <agl-scrolltop target="parent" [threshold]="100" buttonAriaLabel="Back to the first part" />
            </div>
        </div>
    `
})
export class ElementDoc {
    parts = Array.from({ length: 20 }, (_, index) => index + 1);
}
