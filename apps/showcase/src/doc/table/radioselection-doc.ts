import { Component } from '@angular/core';
import { TableModule } from '@anguless/angulux/table';

type Plan = { id: string; name: string; seats: number; price: string };

@Component({
    selector: 'agl-table-radioselection-doc',
    imports: [TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="plans" [(selection)]="selected" dataKey="id" selectionMode="single" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #header>
                        <tr>
                            <th style="width: 4rem"><span class="sr-only">Choose</span></th>
                            <th>Plan</th>
                            <th>Seats</th>
                            <th>Price</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-plan>
                        <tr>
                            <td><agl-tableRadioButton [value]="plan" name="table-radioselection-plan" [ariaLabel]="plan.name" /></td>
                            <td>{{ plan.name }}</td>
                            <td>{{ plan.seats }}</td>
                            <td>{{ plan.price }}</td>
                        </tr>
                    </ng-template>
                </agl-table>
                <p class="mt-4">Selected: {{ selected?.name ?? 'none' }}</p>
            </div>
        </div>
    `
})
export class RadioSelectionDoc {
    plans: Plan[] = [
        { id: 'solo', name: 'Solo', seats: 1, price: '$9' },
        { id: 'team', name: 'Team', seats: 10, price: '$49' },
        { id: 'business', name: 'Business', seats: 50, price: '$199' },
        { id: 'enterprise', name: 'Enterprise', seats: 500, price: '$899' }
    ];
    selected: Plan | undefined;
}
