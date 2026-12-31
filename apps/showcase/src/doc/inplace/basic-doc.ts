import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { InplaceModule } from '@anguless/angulux/inplace';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-inplace-basic-doc',
    imports: [ButtonModule, FormsModule, InplaceModule, InputTextModule],
    template: `
        <div class="card">
            <agl-inplace>
                <ng-template #display>{{ name }}</ng-template>
                <ng-template #content let-closeCallback="closeCallback">
                    <input aglInputText aria-label="Name" [(ngModel)]="name" />
                    <agl-button label="Done" (onClick)="closeCallback($event)" />
                </ng-template>
            </agl-inplace>
        </div>
    `
})
export class BasicDoc {
    name = 'Lan Tran';
}
