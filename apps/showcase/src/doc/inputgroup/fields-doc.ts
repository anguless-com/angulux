import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from '@anguless/angulux/datepicker';
import { InputGroupModule } from '@anguless/angulux/inputgroup';
import { InputGroupAddonModule } from '@anguless/angulux/inputgroupaddon';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { SelectModule } from '@anguless/angulux/select';

@Component({
    selector: 'agl-inputgroup-fields-doc',
    imports: [DatePickerModule, FormsModule, InputGroupModule, InputGroupAddonModule, InputNumberModule, SelectModule],
    template: `
        <div class="card card-block">
            <agl-inputgroup>
                <agl-inputnumber [(ngModel)]="amount" ariaLabel="Amount" />
                <agl-select [options]="currencies" [(ngModel)]="currency" ariaLabel="Currency" />
            </agl-inputgroup>
            <agl-inputgroup>
                <agl-inputgroup-addon>Due</agl-inputgroup-addon>
                <agl-datepicker [(ngModel)]="due" [showIcon]="true" ariaLabel="Due" />
            </agl-inputgroup>
        </div>
    `
})
export class FieldsDoc {
    amount = 1200;
    currencies = ['USD', 'EUR', 'VND'];
    currency = 'USD';
    due: Date | null = null;
}
