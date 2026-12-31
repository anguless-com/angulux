import { Component } from '@angular/core';
import { TreeNode } from '@anguless/angulux/api';
import { AvatarModule } from '@anguless/angulux/avatar';
import { OrganizationChartModule } from '@anguless/angulux/organizationchart';

@Component({
    selector: 'agl-organizationchart-template-doc',
    imports: [AvatarModule, OrganizationChartModule],
    template: `
        <div class="card card-block">
            <agl-organizationchart ariaLabel="Our team with its roles" [value]="team">
                <ng-template #node let-node>
                    <agl-avatar [label]="node.label[0]" shape="circle" />
                    <div>{{ node.label }}</div>
                    <small>{{ node.data }}</small>
                </ng-template>
            </agl-organizationchart>
        </div>
    `
})
export class TemplateDoc {
    team: TreeNode[] = [
        {
            label: 'Lan',
            data: 'Leads the shop',
            expanded: true,
            children: [
                { label: 'Minh', data: 'Orders' },
                { label: 'Nam', data: 'Delivery' }
            ]
        }
    ];
}
