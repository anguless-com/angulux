import { Component } from '@angular/core';
import { BadgeModule } from '@anguless/angulux/badge';
import { FieldsetModule } from '@anguless/angulux/fieldset';

@Component({
    selector: 'agl-fieldset-template-doc',
    imports: [BadgeModule, FieldsetModule],
    template: `
        <div class="card card-block">
            <agl-fieldset [toggleable]="true">
                <ng-template #header>
                    <span>Messages <agl-badge value="3" /></span>
                </ng-template>
                <p>Three messages came in today.</p>
            </agl-fieldset>
        </div>
    `
})
export class TemplateDoc {}
