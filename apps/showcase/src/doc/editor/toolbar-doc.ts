import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorModule } from '@anguless/angulux/editor';

@Component({
    selector: 'agl-editor-toolbar-doc',
    imports: [FormsModule, EditorModule],
    template: `
        <div class="card">
            <agl-editor class="w-full" ariaLabel="Comment" [(ngModel)]="text" [formats]="formats" placeholder="Write a comment" style="height: 8rem">
                <ng-template #header>
                    <span class="ql-formats">
                        <button type="button" class="ql-bold" aria-label="Bold"></button>
                        <button type="button" class="ql-italic" aria-label="Italic"></button>
                        <button type="button" class="ql-link" aria-label="Link"></button>
                    </span>
                </ng-template>
            </agl-editor>
        </div>
    `
})
export class ToolbarDoc {
    text = '';
    formats = ['bold', 'italic', 'link'];
}
