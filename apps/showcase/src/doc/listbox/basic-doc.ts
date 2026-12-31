import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ListboxModule } from '@anguless/angulux/listbox';

@Component({
    selector: 'agl-listbox-basic-doc',
    imports: [FormsModule, ListboxModule],
    template: `
        <div class="card card-block">
            <agl-listbox ariaLabel="City" [(ngModel)]="city" [options]="cities" optionLabel="name" optionValue="code" [checkmark]="true" />
        </div>
    `
})
export class BasicDoc {
    city = 'HUE';
    cities = [
        { name: 'Da Nang', code: 'DAN' },
        { name: 'Hanoi', code: 'HAN' },
        { name: 'Hue', code: 'HUE' },
        { name: 'Nha Trang', code: 'NHA' }
    ];
}
