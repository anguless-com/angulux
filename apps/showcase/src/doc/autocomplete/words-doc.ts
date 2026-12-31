import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';

@Component({
    selector: 'agl-autocomplete-words-doc',
    imports: [AutoCompleteModule, FormsModule],
    template: `
        <div class="card card-block">
            <label for="autocomplete-labels">Labels, with a comma between them</label>
            <agl-autocomplete inputId="autocomplete-labels" [(ngModel)]="labels" [multiple]="true" [typeahead]="false" separator="," [addOnBlur]="true" [fluid]="true" />
        </div>
    `
})
export class WordsDoc {
    labels = ['new', 'wood'];
}
