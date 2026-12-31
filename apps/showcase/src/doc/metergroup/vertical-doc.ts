import { Component } from '@angular/core';
import { MeterGroupModule } from '@anguless/angulux/metergroup';

@Component({
    selector: 'agl-metergroup-vertical-doc',
    imports: [MeterGroupModule],
    template: `
        <div class="card">
            <agl-metergroup [value]="parts" orientation="vertical" labelOrientation="vertical" [max]="40" [style]="{ height: '12rem' }" />
        </div>
    `
})
export class VerticalDoc {
    parts = [
        { label: 'Minh', value: 12, color: '#1d4ed8' },
        { label: 'Lan', value: 20, color: '#047857' }
    ];
}
