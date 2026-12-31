import { Component, inject, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from '@anguless/angulux/dynamicdialog';
import { InputTextModule } from '@anguless/angulux/inputtext';

@Component({
    selector: 'agl-dynamicdialog-name-form',
    imports: [ButtonModule, InputTextModule],
    template: `
        <div style="display: grid; gap: 1rem">
            <input aglInputText #field aria-label="Name" [value]="config.data.name" />
            <agl-button label="Save" (onClick)="ref.close(field.value)" />
        </div>
    `
})
export class NameForm {
    ref = inject(DynamicDialogRef);
    config = inject(DynamicDialogConfig);
}

@Component({
    selector: 'agl-dynamicdialog-basic-doc',
    imports: [ButtonModule],
    providers: [DialogService],
    template: `
        <div class="card">
            <agl-button label="Change the name" (onClick)="change()" />
            <span role="status">{{ name() }}</span>
        </div>
    `
})
export class BasicDoc {
    private dialogs = inject(DialogService);

    name = signal('Lan');

    change() {
        this.dialogs.open(NameForm, { header: 'Name', width: '20rem', closable: true, data: { name: this.name() } })?.onClose.subscribe((name: string) => name && this.name.set(name));
    }
}
