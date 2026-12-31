import { Component } from '@angular/core';
import { ScrollPanelModule } from '@anguless/angulux/scrollpanel';

@Component({
    selector: 'agl-scrollpanel-basic-doc',
    imports: [ScrollPanelModule],
    template: `
        <div class="card card-block">
            <agl-scrollpanel [style]="{ height: '10rem' }">
                @for (line of lines; track line) {
                    <p>{{ line }}. A line of a long text, which goes on under the edge of the panel.</p>
                }
            </agl-scrollpanel>
        </div>
    `
})
export class BasicDoc {
    lines = Array.from({ length: 12 }, (_, index) => index + 1);
}
