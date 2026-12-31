import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CascadeSelectModule } from '@anguless/angulux/cascadeselect';

@Component({
    selector: 'agl-cascadeselect-basic-doc',
    imports: [CascadeSelectModule, FormsModule],
    template: `
        <div class="card">
            <label for="cascadeselect-city">City</label>
            <agl-cascadeselect inputId="cascadeselect-city" [(ngModel)]="city" [options]="countries" optionLabel="name" optionValue="code" optionGroupLabel="name" [optionGroupChildren]="['cities']" placeholder="Choose a city" [showClear]="true" />
        </div>
    `
})
export class BasicDoc {
    city: string | null = null;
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
