import { Component } from '@angular/core';
import { CarouselModule } from '@anguless/angulux/carousel';

@Component({
    selector: 'agl-carousel-basic-doc',
    imports: [CarouselModule],
    template: `
        <div class="card card-block">
            <agl-carousel aria-label="Chairs" [value]="chairs" [numVisible]="3" [numScroll]="3" [responsiveOptions]="screens">
                <ng-template #item let-chair>
                    <div style="margin: 0.5rem; padding: 2rem 1rem; text-align: center; border: 1px solid var(--p-content-border-color)">{{ chair }}</div>
                </ng-template>
            </agl-carousel>
        </div>
    `
})
export class BasicDoc {
    chairs = ['Oak', 'Pine', 'Beech', 'Ash', 'Walnut', 'Cherry', 'Birch', 'Elm'];
    screens = [{ breakpoint: '700px', numVisible: 1, numScroll: 1 }];
}
