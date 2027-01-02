import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorModule } from '@anguless/angulux/editor';

@Component({
    selector: 'agl-editor-readonly-doc',
    imports: [FormsModule, EditorModule],
    template: `
        <div class="card">
            <agl-editor ariaLabel="House rules" [ngModel]="text" [readonly]="true" [modules]="{ toolbar: false }" />
        </div>
    `
})
export class ReadonlyDoc {
    text = '<p>Rooms are free from <strong>2 pm</strong>.</p><ul><li>No smoking</li><li>Quiet after 10 pm</li></ul>';
}
