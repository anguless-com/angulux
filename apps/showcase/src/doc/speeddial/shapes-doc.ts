import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { SpeedDialModule } from '@anguless/angulux/speeddial';

@Component({
    selector: 'agl-speeddial-shapes-doc',
    imports: [SpeedDialModule],
    template: `
        <div class="card card-block" style="position: relative; height: 18rem">
            <agl-speeddial ariaLabel="Around" type="circle" [radius]="80" [model]="actions" [style]="{ position: 'absolute', left: 'calc(50% - 1.25rem)', top: 'calc(50% - 1.25rem)' }" />
            <agl-speeddial ariaLabel="In the corner" type="quarter-circle" direction="down-right" [radius]="100" [model]="actions" [style]="{ position: 'absolute', left: '1rem', top: '1rem' }" />
            <agl-speeddial ariaLabel="At the edge" type="semi-circle" direction="left" [radius]="80" [model]="actions" [style]="{ position: 'absolute', right: '1rem', top: 'calc(50% - 1.25rem)' }" />
        </div>
    `
})
export class ShapesDoc {
    actions: MenuItem[] = [
        { label: 'Add', icon: 'pi pi-plus' },
        { label: 'Change', icon: 'pi pi-pencil' },
        { label: 'Share', icon: 'pi pi-share-alt' },
        { label: 'Delete', icon: 'pi pi-trash' }
    ];
}
