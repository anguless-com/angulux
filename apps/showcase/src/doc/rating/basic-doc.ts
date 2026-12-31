import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RatingModule } from '@anguless/angulux/rating';

@Component({
    selector: 'agl-rating-basic-doc',
    imports: [FormsModule, RatingModule],
    template: `
        <div class="card">
            <agl-rating aria-label="Food" [(ngModel)]="value" />
        </div>
    `
})
export class BasicDoc {
    value: number | null = 3;
}
