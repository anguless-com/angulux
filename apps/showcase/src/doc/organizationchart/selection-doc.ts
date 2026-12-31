import { Component } from '@angular/core';
import { TreeNode } from '@anguless/angulux/api';
import { OrganizationChartModule } from '@anguless/angulux/organizationchart';

@Component({
    selector: 'agl-organizationchart-selection-doc',
    imports: [OrganizationChartModule],
    template: `
        <div class="card card-block">
            <agl-organizationchart ariaLabel="Whom do we ask?" [value]="team" selectionMode="single" [(selection)]="person" />
            <p>{{ person?.label ?? 'Nobody' }} is selected.</p>
        </div>
    `
})
export class SelectionDoc {
    person: TreeNode | null = null;
    team: TreeNode[] = [{ label: 'Lan', expanded: true, children: [{ label: 'Minh' }, { label: 'Nam' }, { label: 'Vy' }] }];
}
