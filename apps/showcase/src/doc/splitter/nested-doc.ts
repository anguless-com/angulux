import { Component } from '@angular/core';
import { SplitterModule } from '@anguless/angulux/splitter';

@Component({
    selector: 'agl-splitter-nested-doc',
    imports: [SplitterModule],
    template: `
        <div class="card card-block">
            <agl-splitter [style]="{ height: '16rem' }" [panelSizes]="[25, 75]">
                <ng-template #panel><p style="padding: 1rem">Folders</p></ng-template>
                <ng-template #panel>
                    <agl-splitter layout="vertical" [panelSizes]="[40, 60]">
                        <ng-template #panel><p style="padding: 1rem">Messages</p></ng-template>
                        <ng-template #panel><p style="padding: 1rem">The message</p></ng-template>
                    </agl-splitter>
                </ng-template>
            </agl-splitter>
        </div>
    `
})
export class NestedDoc {}
