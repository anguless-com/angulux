import { Component, inject, signal } from '@angular/core';
import { ConfirmationService } from '@anguless/angulux/api';
import { ConfirmDialogModule } from '@anguless/angulux/confirmdialog';
import { ButtonModule } from '@anguless/angulux/button';

@Component({
    selector: 'agl-confirmdialog-basic-doc',
    imports: [ConfirmDialogModule, ButtonModule],
    providers: [ConfirmationService],
    template: `
        <div class="card">
            <agl-confirmDialog />
            <agl-button label="Delete" severity="danger" (onClick)="confirm()" />
            <span>{{ result() }}</span>
        </div>
    `
})
export class BasicDoc {
    private readonly confirmation = inject(ConfirmationService);

    readonly result = signal('');

    confirm(): void {
        this.confirmation.confirm({
            message: 'Delete this record?',
            header: 'Confirm',
            icon: 'pi pi-exclamation-triangle',
            // A destructive action: the dialog opens on No, so Enter keeps the record.
            defaultFocus: 'reject',
            // Without these the two answers are drawn alike. No is the quiet one; Yes is the colour of what it does.
            rejectButtonProps: { label: 'No', severity: 'secondary', outlined: true },
            acceptButtonProps: { label: 'Yes', severity: 'danger' },
            accept: () => this.result.set('accepted'),
            reject: () => this.result.set('rejected')
        });
    }
}
