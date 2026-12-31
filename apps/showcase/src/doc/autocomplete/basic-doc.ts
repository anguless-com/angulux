import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';

@Component({
    selector: 'agl-autocomplete-basic-doc',
    imports: [AutoCompleteModule, FormsModule],
    template: `
        <div class="card">
            <label for="autocomplete-city">City</label>
            <agl-autocomplete inputId="autocomplete-city" [(ngModel)]="city" [suggestions]="suggestions()" (completeMethod)="find($event.query)" />
        </div>
    `
})
export class BasicDoc {
    city = '';
    suggestions = signal<string[]>([]);

    find(query: string) {
        const cities = ['Berlin', 'Boston', 'Cairo', 'Chicago', 'Da Nang', 'Hanoi', 'Hue', 'Lagos', 'Lima', 'London', 'Paris', 'Prague', 'Rome'];

        this.suggestions.set(cities.filter((city) => city.toLowerCase().startsWith(query.toLowerCase())));
    }
}
