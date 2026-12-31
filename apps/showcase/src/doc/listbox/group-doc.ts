import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ListboxModule } from '@anguless/angulux/listbox';

@Component({
    selector: 'agl-listbox-group-doc',
    imports: [FormsModule, ListboxModule],
    template: `
        <div class="card card-block">
            <agl-listbox ariaLabel="Office" [(ngModel)]="office" [options]="countries" [group]="true" optionDisabled="closed" />
        </div>
    `
})
export class GroupDoc {
    office = 'osa';
    countries = [
        {
            label: 'Japan',
            items: [
                { label: 'Osaka', value: 'osa' },
                { label: 'Tokyo', value: 'tyo' }
            ]
        },
        {
            label: 'Vietnam',
            items: [
                { label: 'Da Nang', value: 'dad', closed: true },
                { label: 'Hanoi', value: 'han' }
            ]
        }
    ];
}
