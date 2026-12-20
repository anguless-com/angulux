import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { SelectModule } from '@anguless/angulux/select';
import { TooltipModule } from '@anguless/angulux/tooltip';
import type { ButtonPassThrough } from '@anguless/angulux/types/button';

@Component({
    selector: 'app-root',
    imports: [ButtonModule, InputTextModule, SelectModule, TooltipModule],
    templateUrl: './app.html',
    styleUrl: './app.css',
    styles: [`.agl-button-label { font-weight: 600; } .p-2 { margin: 0; }`]
})
export class App {
    readonly sizes = ['small', 'large'];
    readonly invalid = false;
    readonly buttonPt = signal<ButtonPassThrough>({ root: 'p-mine', aglBadge: { root: 'agl-badge-sm' } });
}
