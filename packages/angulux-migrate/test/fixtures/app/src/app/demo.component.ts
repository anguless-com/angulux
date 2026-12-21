import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'demo-root',
    imports: [ButtonModule, TableModule],
    template: `
        <p-button label="Save"></p-button>
        <button pButton pTooltip="hint">Inline</button>
    `,
    styles: [
        // A CSS class, NOT a selector. Target 22 leaves it untouched: angulux 22 keeps the
        // .p-* class names so themes and custom styling keep working. Target 23 renames it.
        `.p-button { border-radius: 4px; }`
    ]
})
export class DemoComponent {
    items: MenuItem[] = [];
    kind = 'success';

    paint(el: HTMLElement): void {
        el.classList.add('p-' + this.kind);
    }
}
