import { Component, signal } from '@angular/core';
import { PickListModule } from '@anguless/angulux/picklist';

@Component({
    selector: 'agl-picklist-filter-doc',
    imports: [PickListModule],
    template: `
        <div class="card card-block">
            <agl-picklist
                sourceHeader="Columns"
                targetHeader="In the report"
                [(source)]="columns"
                [(target)]="report"
                optionLabel="title"
                filterBy="title"
                sourceFilterPlaceholder="Search columns"
                targetFilterPlaceholder="Search the report"
                sourceOptionDisabled="locked"
                [responsive]="true"
                breakpoint="1200px"
            />
        </div>
    `
})
export class FilterDoc {
    columns = signal([{ title: 'Address' }, { title: 'Discount' }, { title: 'Margin', locked: true }, { title: 'Phone' }, { title: 'Tax' }]);
    report = signal([{ title: 'Customer' }, { title: 'Date' }, { title: 'Total' }]);
}
