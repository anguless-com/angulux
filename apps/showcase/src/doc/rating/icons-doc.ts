import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RatingModule } from '@anguless/angulux/rating';

@Component({
    selector: 'agl-rating-icons-doc',
    imports: [FormsModule, RatingModule],
    template: `
        <div class="card">
            <agl-rating aria-label="Taste" [(ngModel)]="value" iconOnClass="pi pi-heart-fill" iconOffClass="pi pi-heart" />
        </div>
    `
})
export class IconsDoc {
    value: number | null = 2;
}
