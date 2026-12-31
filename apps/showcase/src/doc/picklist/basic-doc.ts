import { Component, signal } from '@angular/core';
import { PickListModule } from '@anguless/angulux/picklist';

@Component({
    selector: 'agl-picklist-basic-doc',
    imports: [PickListModule],
    template: `
        <div class="card card-block">
            <agl-picklist
                sourceHeader="Team"
                targetHeader="On the project"
                [(source)]="team"
                [(target)]="project"
                [dragdrop]="true"
                [showSourceControls]="false"
                [showTargetControls]="false"
                [responsive]="true"
                breakpoint="700px"
            />
        </div>
    `
})
export class BasicDoc {
    team = signal([{ name: 'An' }, { name: 'Binh' }, { name: 'Chi' }, { name: 'Dung' }]);
    project = signal([{ name: 'Giang' }]);
}
