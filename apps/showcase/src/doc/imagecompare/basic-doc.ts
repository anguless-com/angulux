import { Component } from '@angular/core';
import { ImageCompareModule } from '@anguless/angulux/imagecompare';

@Component({
    selector: 'agl-imagecompare-basic-doc',
    imports: [ImageCompareModule],
    template: `
        <div class="card">
            <agl-imagecompare ariaLabel="Before and after" [style]="{ width: '20rem', maxWidth: '100%' }">
                <ng-template #left><img [src]="before" alt="The hills in grey" /></ng-template>
                <ng-template #right><img [src]="after" alt="The hills in green" /></ng-template>
            </agl-imagecompare>
        </div>
    `
})
export class BasicDoc {
    before = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="slategray"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}`;
    after = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="seagreen"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}`;
}
