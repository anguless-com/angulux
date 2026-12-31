import { Component, inject, signal } from '@angular/core';
import { ConfirmationService } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { ConfirmPopupModule } from '@anguless/angulux/confirmpopup';

@Component({
    selector: 'agl-confirmpopup-basic-doc',
    imports: [ButtonModule, ConfirmPopupModule],
    providers: [ConfirmationService],
    template: `
        <div class="card">
            <agl-confirmpopup key="basic" />
            <agl-button label="Delete" severity="danger" (onClick)="remove($event)" />
            <span role="status">{{ answer() }}</span>
        </div>
    `
})
export class BasicDoc {
    private confirmation = inject(ConfirmationService);

    answer = signal('');

    remove(event: Event) {
        this.confirmation.confirm({
            key: 'basic',
            target: event.target as EventTarget,
            message: 'Delete this order?',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonProps: { label: 'Delete', severity: 'danger' },
            rejectButtonProps: { label: 'Keep', severity: 'secondary' },
            accept: () => this.answer.set('Deleted.'),
            reject: () => this.answer.set('Still there.')
        });
    }
}
