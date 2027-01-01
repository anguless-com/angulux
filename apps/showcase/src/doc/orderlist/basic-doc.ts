import { Component, signal } from '@angular/core';
import { OrderListModule } from '@anguless/angulux/orderlist';

@Component({
    selector: 'agl-orderlist-basic-doc',
    imports: [OrderListModule],
    template: `
        <div class="card card-block">
            <agl-orderlist header="Agenda" [(value)]="agenda" optionLabel="title" [dragdrop]="true" />
        </div>
    `
})
export class BasicDoc {
    agenda = signal([{ title: 'Welcome' }, { title: 'Numbers of the quarter' }, { title: 'New office' }, { title: 'Questions' }, { title: 'Lunch' }]);
}
