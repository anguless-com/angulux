import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChipModule } from '@anguless/angulux/chip';
import { DatePickerModule } from '@anguless/angulux/datepicker';

/** The day `offset` days away from today. */
const day = (offset: number): Date => {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
};

/**
 * What answers the pointer and carries a mark of its own: today in a calendar, the days inside a
 * chosen range (today among them), and the remove icon of a chip.
 * e2e/invariants-lux-states.spec.ts reads their fills at rest and under the pointer, on a day it
 * fixes in the middle of a month, so the whole range is on the page.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [FormsModule, ChipModule, DatePickerModule],
    styles: `
        main {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            align-items: flex-start;
            width: 660px;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
        }
    `,
    template: `
        <main>
            <agl-datepicker id="plain" [inline]="true" />
            <agl-datepicker id="range" [inline]="true" selectionMode="range" [(ngModel)]="range" />
            <agl-chip id="chip" label="Hanoi" [removable]="true" />
            <agl-chip id="chip-off" label="Hue" [removable]="true" [disabled]="true" />
        </main>
    `
})
export class LuxHover {
    protected range: Date[] = [day(-3), day(3)];
}
