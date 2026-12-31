import { Component } from '@angular/core';
import { SplitterModule } from '@anguless/angulux/splitter';

@Component({
    selector: 'agl-splitter-state-doc',
    imports: [SplitterModule],
    template: `
        <div class="card card-block">
            <agl-splitter [style]="{ height: '8rem' }" stateKey="splitter-demo" stateStorage="local">
                <ng-template #panel><p style="padding: 1rem">Move the line,</p></ng-template>
                <ng-template #panel><p style="padding: 1rem">then load the page again.</p></ng-template>
            </agl-splitter>
        </div>
    `
})
export class StateDoc {}
