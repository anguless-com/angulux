import { Component } from '@angular/core';
import { CarouselModule } from '@anguless/angulux/carousel';

@Component({
    selector: 'agl-carousel-circular-doc',
    imports: [CarouselModule],
    template: `
        <div class="card card-block">
            <agl-carousel aria-label="Offers" [value]="offers" [circular]="true" [autoplayInterval]="4000">
                <ng-template #item let-offer>
                    <div style="padding: 2.5rem 1rem; text-align: center">{{ offer }}</div>
                </ng-template>
            </agl-carousel>
        </div>
    `
})
export class CircularDoc {
    offers = ['Two for one', 'Free delivery', 'Ten years of guarantee'];
}
