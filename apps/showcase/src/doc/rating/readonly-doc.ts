import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RatingModule } from '@anguless/angulux/rating';

@Component({
    selector: 'agl-rating-readonly-doc',
    imports: [FormsModule, RatingModule],
    template: `
        <div class="card">
            <agl-rating aria-label="Rating of others" [ngModel]="4" [readonly]="true" />
            <agl-rating aria-label="Rating after the visit" [ngModel]="null" [disabled]="true" />
        </div>
    `
})
export class ReadonlyDoc {}
