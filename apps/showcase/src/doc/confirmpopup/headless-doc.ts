import { Component, inject } from '@angular/core';
import { ConfirmationService } from '@anguless/angulux/api';
import { ButtonModule } from '@anguless/angulux/button';
import { ConfirmPopupModule } from '@anguless/angulux/confirmpopup';

@Component({
    selector: 'agl-confirmpopup-headless-doc',
    imports: [ButtonModule, ConfirmPopupModule],
    providers: [ConfirmationService],
    template: `
        <div class="card">
            <agl-confirmpopup key="headless">
                <ng-template #headless let-question let-onAccept="onAccept" let-onReject="onReject">
                    <div style="display: grid; gap: 0.75rem; padding: 1rem">
                        <b>{{ question?.message }}</b>
                        <agl-button label="Send" size="small" (onClick)="onAccept()" />
                        <agl-button label="Not yet" size="small" severity="secondary" (onClick)="onReject()" />
                    </div>
                </ng-template>
            </agl-confirmpopup>
            <agl-button label="Send" (onClick)="send($event)" />
        </div>
    `
})
export class HeadlessDoc {
    private confirmation = inject(ConfirmationService);

    send(event: Event) {
        this.confirmation.confirm({ key: 'headless', target: event.target as EventTarget, message: 'Send the invoice now?' });
    }
}
