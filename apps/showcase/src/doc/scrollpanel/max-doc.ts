import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { ScrollPanelModule } from '@anguless/angulux/scrollpanel';

@Component({
    selector: 'agl-scrollpanel-max-doc',
    imports: [ButtonModule, ScrollPanelModule],
    template: `
        <div class="card card-block">
            <agl-button label="Add a line" severity="secondary" (onClick)="add()" />
            <agl-scrollpanel [style]="{ maxHeight: '8rem' }">
                @for (line of lines(); track line) {
                    <p>Line {{ line }}</p>
                }
            </agl-scrollpanel>
        </div>
    `
})
export class MaxDoc {
    lines = signal([1, 2]);

    add() {
        this.lines.update((lines) => [...lines, lines.length + 1]);
    }
}
