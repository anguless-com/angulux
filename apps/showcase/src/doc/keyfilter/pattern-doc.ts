import { Component } from '@angular/core';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { KeyFilterModule } from '@anguless/angulux/keyfilter';

@Component({
    selector: 'agl-keyfilter-pattern-doc',
    imports: [InputTextModule, KeyFilterModule],
    template: `
        <div class="card">
            <input aglInputText [aglKeyFilter]="noSpaces" aria-label="Without spaces" placeholder="Without spaces" />
            <input aglInputText [aglKeyFilter]="time" aria-label="Time, like 14:30" placeholder="14:30" />
        </div>
    `
})
export class PatternDoc {
    noSpaces = /[^\s]/;
    time = /^\d{0,2}(:\d{0,2})?$/;
}
