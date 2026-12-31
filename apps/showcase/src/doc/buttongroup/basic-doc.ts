import { Component } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { ButtonGroupModule } from '@anguless/angulux/buttongroup';

@Component({
    selector: 'agl-buttongroup-basic-doc',
    imports: [ButtonGroupModule, ButtonModule],
    template: `
        <div class="card">
            <agl-buttongroup aria-label="Document">
                <agl-button label="Save" icon="pi pi-check" />
                <agl-button label="Copy" icon="pi pi-copy" />
                <agl-button label="Delete" icon="pi pi-trash" />
            </agl-buttongroup>
        </div>
    `
})
export class BasicDoc {}
