import { Component } from '@angular/core';
import { MeterGroupModule } from '@anguless/angulux/metergroup';

@Component({
    selector: 'agl-metergroup-list-doc',
    imports: [MeterGroupModule],
    template: `
        <div class="card card-block">
            <agl-metergroup [value]="parts" labelPosition="start" labelOrientation="vertical" />
        </div>
    `
})
export class ListDoc {
    parts = [
        { label: 'Paid', value: 54, color: '#047857', icon: 'pi pi-check' },
        { label: 'Open', value: 27, color: '#b45309', icon: 'pi pi-clock' }
    ];
}
