import { Component, signal } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { SpeedDialModule } from '@anguless/angulux/speeddial';

@Component({
    selector: 'agl-speeddial-basic-doc',
    imports: [SpeedDialModule],
    template: `
        <div class="card card-block" style="position: relative; height: 16rem">
            <agl-speeddial ariaLabel="Actions" [model]="actions" [style]="{ position: 'absolute', right: '1rem', bottom: '1rem' }" [tooltipOptions]="{ tooltipPosition: 'left' }" />
            <agl-speeddial ariaLabel="More actions" [model]="actions" direction="right" [style]="{ position: 'absolute', left: '1rem', top: '1rem' }" />
            <span role="status">{{ last() }}</span>
        </div>
    `
})
export class BasicDoc {
    last = signal('');
    actions: MenuItem[] = [
        { label: 'Add', icon: 'pi pi-plus', command: () => this.last.set('Added.') },
        { label: 'Change', icon: 'pi pi-pencil', command: () => this.last.set('Changed.') },
        { label: 'Delete', icon: 'pi pi-trash', command: () => this.last.set('Deleted.') }
    ];
}
