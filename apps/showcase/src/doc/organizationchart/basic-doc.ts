import { Component } from '@angular/core';
import { OrganizationChartModule } from '@anguless/angulux/organizationchart';

@Component({
    selector: 'agl-organizationchart-basic-doc',
    imports: [OrganizationChartModule],
    template: `
        <div class="card card-block">
            <agl-organizationchart ariaLabel="Our team" [value]="team" [collapsible]="true" />
        </div>
    `
})
export class BasicDoc {
    team = [
        {
            label: 'Lan',
            expanded: true,
            children: [
                { label: 'Minh', expanded: true, children: [{ label: 'An' }, { label: 'Hoa' }] },
                { label: 'Nam', children: [{ label: 'Tu' }] }
            ]
        }
    ];
}
