import { Component } from '@angular/core';
import { GalleriaModule } from '@anguless/angulux/galleria';

@Component({
    selector: 'agl-galleria-basic-doc',
    imports: [GalleriaModule],
    template: `
        <div class="card card-block">
            <agl-galleria aria-label="Hills" [value]="pictures" [numVisible]="3" [showItemNavigators]="true" [containerStyle]="{ 'max-width': '30rem' }">
                <ng-template #item let-picture><img [src]="picture.src" [alt]="picture.name" style="display: block; width: 100%" /></ng-template>
                <ng-template #thumbnail let-picture><img [src]="picture.src" [alt]="picture.name" width="80" style="display: block" /></ng-template>
                <ng-template #caption let-picture>{{ picture.name }}</ng-template>
            </agl-galleria>
        </div>
    `
})
export class BasicDoc {
    pictures = [
        { name: 'Hills in the evening', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="seagreen"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` },
        { name: 'Hills in the rain', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="slategray"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` },
        { name: 'Hills in autumn', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="peru"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` }
    ];
}
