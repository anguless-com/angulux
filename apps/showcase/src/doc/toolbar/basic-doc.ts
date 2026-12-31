import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { ToolbarModule } from '@anguless/angulux/toolbar';

@Component({
    selector: 'agl-toolbar-basic-doc',
    imports: [ButtonModule, InputTextModule, ToolbarModule],
    template: `
        <div class="card card-block">
            <agl-toolbar aria-label="Orders">
                <ng-template #start>
                    <agl-button label="New" icon="pi pi-plus" />
                    <agl-button label="Print" severity="secondary" />
                </ng-template>
                <ng-template #center>
                    <input aglInputText aria-label="Search the orders" placeholder="Search" />
                </ng-template>
                <ng-template #end>
                    <agl-button label="Save" />
                </ng-template>
            </agl-toolbar>
        </div>
    `
})
export class BasicDoc {}
