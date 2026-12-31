import { Component } from '@angular/core';
import { AnimateOnScrollModule } from '@anguless/angulux/animateonscroll';

@Component({
    selector: 'agl-animateonscroll-basic-doc',
    imports: [AnimateOnScrollModule],
    template: `
        <div class="card card-block">
            <div #box style="height: 14rem; overflow: auto" tabindex="0" role="region" aria-label="Scroll here">
                <p style="height: 16rem">Scroll down.</p>
                @for (step of steps; track step) {
                    <p aglAnimateOnScroll enterClass="animate-pulse" [root]="box" [once]="true" style="height: 6rem">{{ step }}</p>
                }
            </div>
        </div>
    `
})
export class BasicDoc {
    steps = ['We take the order.', 'We pack it.', 'It is on its way.'];
}
