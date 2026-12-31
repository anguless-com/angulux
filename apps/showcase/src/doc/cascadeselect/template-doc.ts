import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CascadeSelectModule } from '@anguless/angulux/cascadeselect';

@Component({
    selector: 'agl-cascadeselect-template-doc',
    imports: [CascadeSelectModule, FormsModule],
    template: `
        <div class="card">
            <label for="cascadeselect-airport">Airport</label>
            <agl-cascadeselect inputId="cascadeselect-airport" [(ngModel)]="airport" [options]="countries" optionLabel="name" optionGroupLabel="name" [optionGroupChildren]="['cities']" placeholder="Choose an airport">
                <ng-template #option let-place>{{ place.name }} {{ place.code }}</ng-template>
            </agl-cascadeselect>
        </div>
    `
})
export class TemplateDoc {
    airport: { name: string; code: string } | null = null;
    countries = [
        {
            name: 'Vietnam',
            cities: [
                { name: 'Hanoi', code: 'HAN' },
                { name: 'Hue', code: 'HUI' }
            ]
        },
        {
            name: 'France',
            cities: [
                { name: 'Paris', code: 'PAR' },
                { name: 'Lyon', code: 'LYS' }
            ]
        }
    ];
}
