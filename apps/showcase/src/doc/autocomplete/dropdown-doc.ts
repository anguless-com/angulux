import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';

@Component({
    selector: 'agl-autocomplete-dropdown-doc',
    imports: [AutoCompleteModule, FormsModule],
    template: `
        <div class="card">
            <label for="autocomplete-start">Start</label>
            <agl-autocomplete inputId="autocomplete-start" [(ngModel)]="city" [dropdown]="true" [forceSelection]="true" [suggestions]="suggestions()" (completeMethod)="find($event.query)" />
        </div>
    `
})
export class DropdownDoc {
    city = 'Hue';
    suggestions = signal<string[]>([]);

    find(query: string) {
        const cities = ['Berlin', 'Boston', 'Cairo', 'Chicago', 'Da Nang', 'Hanoi', 'Hue', 'Lagos', 'Lima', 'London', 'Paris', 'Prague', 'Rome'];

        this.suggestions.set(cities.filter((city) => city.toLowerCase().startsWith(query.toLowerCase())));
    }
}
