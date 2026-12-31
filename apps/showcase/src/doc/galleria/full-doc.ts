import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { GalleriaModule } from '@anguless/angulux/galleria';

@Component({
    selector: 'agl-galleria-full-doc',
    imports: [ButtonModule, GalleriaModule],
    template: `
        <div class="card">
            <agl-button label="Show the pictures" (onClick)="visible.set(true)" />
            <agl-galleria aria-label="Hills over the page" [value]="pictures" [fullScreen]="true" [visible]="visible()" (visibleChange)="visible.set($event)" [showThumbnails]="false" [showIndicators]="true" [showItemNavigators]="true" [containerStyle]="{ 'max-width': '40rem' }">
                <ng-template #item let-picture><img [src]="picture.src" [alt]="picture.name" style="display: block; width: 100%" /></ng-template>
            </agl-galleria>
        </div>
    `
})
export class FullDoc {
    visible = signal(false);
    pictures = [
        { name: 'Hills in the evening', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="seagreen"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` },
        { name: 'Hills in the rain', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="slategray"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` },
        { name: 'Hills in autumn', src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="peru"/><circle cx="240" cy="50" r="24" fill="white" opacity=".8"/><path d="M0 180 100 80 180 150 230 110 320 180z" fill="black" opacity=".35"/></svg>')}` }
    ];
}
