import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorModule } from '@anguless/angulux/editor';

@Component({
    selector: 'agl-editor-basic-doc',
    imports: [FormsModule, EditorModule],
    template: `
        <div class="card">
            <agl-editor class="w-full" ariaLabel="Description" [(ngModel)]="text" placeholder="What is it about?" style="height: 16rem" />
        </div>
    `
})
export class BasicDoc {
    text = '<h2>A walk in the old town</h2><p>Two hours on foot, with <strong>three stops</strong>:</p><ol><li>The old bridge</li><li>The covered market</li><li>The lake</li></ol>';
}
