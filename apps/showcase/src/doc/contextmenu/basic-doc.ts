import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { ContextMenuModule } from '@anguless/angulux/contextmenu';

@Component({
    selector: 'agl-contextmenu-basic-doc',
    imports: [ContextMenuModule],
    template: `
        <div class="card card-block">
            <div #picture role="group" aria-label="A picture" tabindex="0" style="padding: 3rem 1rem; text-align: center; border: 1px dashed var(--p-content-border-color)">Right click here</div>
            <agl-contextmenu ariaLabel="Picture" [target]="picture" [model]="actions" />
        </div>
    `
})
export class BasicDoc {
    actions: MenuItem[] = [
        { label: 'Copy', icon: 'pi pi-copy' },
        { label: 'Rename', icon: 'pi pi-pencil' },
        { separator: true },
        { label: 'Share', icon: 'pi pi-share-alt', items: [{ label: 'By mail' }, { label: 'As a link' }] }
    ];
}
