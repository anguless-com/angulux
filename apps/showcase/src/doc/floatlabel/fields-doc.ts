import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { InputNumberModule } from '@anguless/angulux/inputnumber';
import { SelectModule } from '@anguless/angulux/select';
import { TextareaModule } from '@anguless/angulux/textarea';

@Component({
    selector: 'agl-floatlabel-fields-doc',
    imports: [FloatLabelModule, FormsModule, InputNumberModule, SelectModule, TextareaModule],
    template: `
        <div class="card">
            <agl-floatlabel variant="on">
                <agl-select inputId="floatlabel-city" [options]="cities" [(ngModel)]="city" [style]="{ width: '14rem' }" />
                <label for="floatlabel-city">City</label>
            </agl-floatlabel>
            <agl-floatlabel variant="on">
                <agl-inputnumber inputId="floatlabel-amount" [(ngModel)]="amount" />
                <label for="floatlabel-amount">Amount</label>
            </agl-floatlabel>
            <agl-floatlabel variant="on">
                <textarea aglTextarea id="floatlabel-note" [(ngModel)]="note" rows="3"></textarea>
                <label for="floatlabel-note">Note</label>
            </agl-floatlabel>
        </div>
    `
})
export class FieldsDoc {
    cities = ['Hanoi', 'Hue', 'Da Nang'];
    city: string | null = null;
    amount: number | null = 1250;
    note = '';
}
