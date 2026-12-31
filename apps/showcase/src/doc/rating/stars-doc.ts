import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RatingModule } from '@anguless/angulux/rating';

@Component({
    selector: 'agl-rating-stars-doc',
    imports: [FormsModule, RatingModule],
    template: `
        <div class="card">
            <agl-rating aria-label="Service" [(ngModel)]="value" [stars]="10" />
        </div>
    `
})
export class StarsDoc {
    value: number | null = 7;
}
