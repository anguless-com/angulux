import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataViewModule } from '@anguless/angulux/dataview';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';

@Component({
    selector: 'agl-dataview-basic-doc',
    imports: [DataViewModule, FormsModule, SelectButtonModule],
    template: `
        <div class="card card-block">
            <agl-dataview [value]="products" [layout]="layout">
                <ng-template #header>
                    <agl-selectbutton aria-label="Layout" [options]="layouts" [(ngModel)]="layout" [allowEmpty]="false" />
                </ng-template>
                <ng-template #list let-items>
                    @for (product of items; track product.name) {
                        <div style="display: flex; justify-content: space-between; padding: 0.75rem 1rem">
                            <span>{{ product.name }}</span>
                            <span>{{ product.price }} €</span>
                        </div>
                    }
                </ng-template>
                <ng-template #grid let-items>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 1rem; padding: 0.75rem 1rem">
                        @for (product of items; track product.name) {
                            <div>
                                <b>{{ product.name }}</b>
                                <div>{{ product.price }} €</div>
                            </div>
                        }
                    </div>
                </ng-template>
            </agl-dataview>
        </div>
    `
})
export class BasicDoc {
    layouts: ('list' | 'grid')[] = ['list', 'grid'];
    layout: 'list' | 'grid' = 'list';
    products = [
        { name: 'Chair', price: 45 },
        { name: 'Desk', price: 180 },
        { name: 'Lamp', price: 32 },
        { name: 'Shelf', price: 75 }
    ];
}
