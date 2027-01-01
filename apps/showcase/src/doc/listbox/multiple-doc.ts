import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ListboxModule } from '@anguless/angulux/listbox';

@Component({
    selector: 'agl-listbox-multiple-doc',
    imports: [FormsModule, ListboxModule],
    template: `
        <div class="card card-block">
            <agl-listbox ariaLabel="Days open" [(ngModel)]="days" [options]="week" [multiple]="true" [checkbox]="true" [filter]="true" filterPlaceHolder="Search" />
        </div>
    `
})
export class MultipleDoc {
    days = ['Monday', 'Tuesday'];
    week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
}
