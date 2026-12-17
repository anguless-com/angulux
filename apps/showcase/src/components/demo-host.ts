import { NgComponentOutlet } from '@angular/common';
import { Component, input, Type } from '@angular/core';

/**
 * Where a demo runs.
 *
 * A demo is hydrated like the page around it: the prerendered HTML is kept and Angular attaches
 * to it, as it does in a reader's application that renders on the server. Until the library's
 * `agl-motion` stopped writing its hide into the server HTML, this host carried
 * `ngSkipHydration` and every demo was rendered afresh in the browser: hydrated, the inline
 * DatePicker stayed hidden and a popup one never opened. `e2e/showcase-hydration.spec.ts` now
 * compares every demo, hydrated, with the same demo rendered by the client alone, so a
 * component that breaks under hydration fails the browser gate instead of being skipped here.
 */
@Component({
    selector: 'agl-demo-host',
    imports: [NgComponentOutlet],
    host: { class: 'contents' },
    template: `<ng-container *ngComponentOutlet="component()" />`
})
export class DemoHost {
    readonly component = input.required<Type<unknown>>();
}
