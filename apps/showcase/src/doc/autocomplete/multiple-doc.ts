import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';

@Component({
    selector: 'agl-autocomplete-multiple-doc',
    imports: [AutoCompleteModule, FormsModule],
    template: `
        <div class="card card-block">
            <label for="autocomplete-stops">Stops</label>
            <agl-autocomplete inputId="autocomplete-stops" [(ngModel)]="stops" [multiple]="true" [fluid]="true" [suggestions]="suggestions()" (completeMethod)="find($event.query)" />
        </div>
    `
})
export class MultipleDoc {
    stops = ['Hanoi', 'Hue'];
    suggestions = signal<string[]>([]);

    find(query: string) {
        const cities = ['Berlin', 'Boston', 'Cairo', 'Chicago', 'Da Nang', 'Hanoi', 'Hue', 'Lagos', 'Lima', 'London', 'Paris', 'Prague', 'Rome'];

        this.suggestions.set(cities.filter((city) => city.toLowerCase().startsWith(query.toLowerCase())));
    }
}
