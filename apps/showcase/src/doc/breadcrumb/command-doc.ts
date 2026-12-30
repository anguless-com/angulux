import { Component, computed, signal } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { BreadcrumbModule } from '@anguless/angulux/breadcrumb';
import { ButtonModule } from '@anguless/angulux/button';

@Component({
    selector: 'agl-breadcrumb-command-doc',
    imports: [BreadcrumbModule, ButtonModule],
    template: `
        <div class="card card-block">
            <agl-breadcrumb [model]="items()" ariaLabel="Folder" />
            <agl-button label="Back to 2026" [text]="true" (onClick)="folder.set(all)" />
        </div>
    `
})
export class CommandDoc {
    readonly all = ['Files', 'Photos', 'Summer', '2026'];
    folder = signal(this.all);
    items = computed<MenuItem[]>(() => {
        const last = this.folder().length - 1;

        return this.folder().map((label, i) => (i === last ? { label } : { label, command: () => this.folder.set(this.all.slice(0, i + 1)) }));
    });
}
