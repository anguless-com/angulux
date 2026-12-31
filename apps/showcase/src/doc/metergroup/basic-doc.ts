import { Component } from '@angular/core';
import { MeterGroupModule } from '@anguless/angulux/metergroup';

@Component({
    selector: 'agl-metergroup-basic-doc',
    imports: [MeterGroupModule],
    template: `
        <div class="card card-block">
            <agl-metergroup [value]="parts" />
        </div>
    `
})
export class BasicDoc {
    parts = [
        { label: 'Photos', value: 32, color: '#047857' },
        { label: 'Mail', value: 18, color: '#1d4ed8' },
        { label: 'Files', value: 11, color: '#b45309' }
    ];
}
