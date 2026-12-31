import { Component } from '@angular/core';
import { DataViewModule } from '@anguless/angulux/dataview';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-dataview-pages-doc',
    imports: [DataViewModule, InputTextModule],
    template: `
        <div class="card card-block">
            <agl-dataview #view [value]="cities" [paginator]="true" [rows]="3" sortField="name" filterBy="name">
                <ng-template #header>
                    <input aglInputText type="search" aria-label="Search a city" placeholder="Search" (input)="view.filter($any($event.target).value)" />
                </ng-template>
                <ng-template #list let-items>
                    @for (city of items; track city.name) {
                        <div style="padding: 0.75rem 1rem">{{ city.name }}</div>
                    }
                </ng-template>
            </agl-dataview>
        </div>
    `
})
export class PagesDoc {
    cities = ['Hanoi', 'Hue', 'Da Nang', 'Can Tho', 'Hai Phong', 'Vinh', 'Da Lat', 'Nha Trang'].map((name) => ({ name }));
}
