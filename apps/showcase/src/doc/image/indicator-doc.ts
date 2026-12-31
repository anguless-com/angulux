import { Component } from '@angular/core';
import { ImageModule } from '@anguless/angulux/image';

@Component({
    selector: 'agl-image-indicator-doc',
    imports: [ImageModule],
    template: `
        <div class="card">
            <agl-image [src]="hills" alt="Grey hills" width="240" [preview]="true">
                <ng-template #indicator><b>Look closer</b></ng-template>
            </agl-image>
        </div>
    `
})
export class IndicatorDoc {
    hills = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="slategray"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}`;
}
