import { Component } from '@angular/core';
import { SplitterModule } from '@anguless/angulux/splitter';

@Component({
    selector: 'agl-splitter-basic-doc',
    imports: [SplitterModule],
    template: `
        <div class="card card-block">
            <agl-splitter [style]="{ height: '12rem' }" [panelSizes]="[30, 70]" [minSizes]="[15, 30]">
                <ng-template #panel><p style="padding: 1rem">Folders</p></ng-template>
                <ng-template #panel><p style="padding: 1rem">Messages</p></ng-template>
            </agl-splitter>
        </div>
    `
})
export class BasicDoc {}
