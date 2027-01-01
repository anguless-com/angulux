import { Component, signal } from '@angular/core';
import { OrderListModule } from '@anguless/angulux/orderlist';

@Component({
    selector: 'agl-orderlist-template-doc',
    imports: [OrderListModule],
    template: `
        <div class="card card-block">
            <agl-orderlist header="Queue" [(value)]="songs" dataKey="id" optionLabel="title" filterBy="title,artist" filterPlaceholder="Search" controlsPosition="right" [responsive]="true" breakpoint="600px">
                <ng-template #item let-song>
                    <span class="song"><strong>{{ song.title }}</strong><small>{{ song.artist }}</small></span>
                </ng-template>
            </agl-orderlist>
        </div>
    `,
    styles: `
        .song {
            display: grid;
        }
    `
})
export class TemplateDoc {
    songs = signal([
        { id: 1, title: 'Morning walk', artist: 'The Lanterns' },
        { id: 2, title: 'Paper boats', artist: 'Mai Linh' },
        { id: 3, title: 'Slow train', artist: 'North Field' },
        { id: 4, title: 'Rain on tin', artist: 'Mai Linh' }
    ]);
}
