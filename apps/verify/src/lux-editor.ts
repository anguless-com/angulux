import { JsonPipe } from '@angular/common';
import { Component, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { DialogModule } from '@anguless/angulux/dialog';
import { EditorModule } from '@anguless/angulux/editor';

/**
 * The editor, the way applications write it. e2e/invariants-editor.spec.ts writes in it like a person does, with a
 * mouse and the keyboard, and `#model` has the value that came out.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts). `?dir=rtl` turns the page round.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, DialogModule, EditorModule, FormsModule, JsonPipe],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
            max-width: 760px;
            min-height: 1800px;
            align-content: start;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main h1,
        main pre {
            margin: 0;
        }
        main h1 {
            font-size: 20px;
        }
        main pre {
            white-space: pre-wrap;
        }
        @media (max-width: 600px) {
            main {
                padding: 12px;
            }
        }
    `,
    template: `
        <main>
            <h1>Editor</h1>
            <section id="full">
                <agl-editor ariaLabel="Description" placeholder="Write here" [(ngModel)]="text" style="height: 220px" />
            </section>
            <button id="after" type="button">After</button>
            <pre id="model">{{ text() | json }}</pre>
            <section id="states">
                <agl-editor ariaLabel="Empty" placeholder="Write here" [(ngModel)]="empty" />
                <br />
                <agl-editor ariaLabel="Invalid" [invalid]="true" [(ngModel)]="short" />
                <br />
                <agl-editor ariaLabel="Disabled" [disabled]="true" [ngModel]="short()" />
                <br />
                <agl-editor ariaLabel="Read only" [readonly]="true" [modules]="{ toolbar: false }" [ngModel]="short()" />
            </section>
            <agl-button id="open" label="Open" (onClick)="open.set(true)" />
            <agl-dialog header="Note" [modal]="true" [(visible)]="open" [style]="{ width: '32rem' }" [breakpoints]="{ '600px': '96vw' }">
                <agl-editor ariaLabel="Note" [(ngModel)]="note" style="height: 140px" />
            </agl-dialog>
        </main>
    `
})
export class LuxEditor {
    readonly text = signal<string | null>(
        '<h2>A walk in the old town</h2><p>Two hours on foot, with <strong>three stops</strong> and <a href="https://example.com/map">a map</a>:</p>' +
            '<ol><li>The old bridge<ol><li>by train</li></ol></li><li>The covered market</li></ol><ul><li>water</li></ul><ul><li data-list="checked">hat</li><li data-list="unchecked">shoes</li></ul>' +
            '<blockquote>Bring small notes.</blockquote><pre>start = 9\nend = 11</pre>'
    );
    readonly empty = signal<string | null>(null);
    readonly short = signal<string | null>('<p>Two lines<br>of text</p>');
    readonly note = signal<string | null>(null);
    readonly open = signal(false);

    constructor() {
        document.documentElement.dir = new URLSearchParams(location.search).get('dir') ?? '';
    }
}
