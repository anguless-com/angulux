import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AvatarModule } from '@anguless/angulux/avatar';
import { BadgeModule } from '@anguless/angulux/badge';
import { ButtonModule } from '@anguless/angulux/button';
import { TableModule } from '@anguless/angulux/table';
import { ToggleButtonModule } from '@anguless/angulux/togglebutton';

/**
 * A badge pinned to something: an icon, a button, a toggle button, an avatar, a plain element. The badge is
 * the same badge on all of them. e2e/invariants-badge-host.spec.ts measures it.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [AvatarModule, BadgeModule, ButtonModule, FormsModule, TableModule, ToggleButtonModule],
    styles: `
        main {
            display: grid;
            gap: 32px;
            justify-items: start;
            padding: 32px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
        section {
            display: flex;
            align-items: center;
            gap: 32px;
        }
        .near {
            gap: 8px;
        }
        /* What the stylesheet of an icon font sets. The page loads no such font: its name is enough. */
        .glyph {
            display: inline-block;
            font-family: glyphs;
            font-size: 24px;
            line-height: 1;
        }
        .glyph::before {
            content: '\\25CF';
        }
        .wide {
            width: 1.3em;
            text-align: center;
        }
        .own-font,
        :host ::ng-deep .own-font {
            font-family: monospace;
        }
    `,
    template: `
        <main>
            <section id="icons">
                <i id="icon" class="glyph pi pi-bell" aglBadge value="2"></i>
                <i id="icon-plain" class="glyph pi pi-bell"></i>
                <i id="icon-dot" class="glyph pi pi-bell" aglBadge></i>
                <i id="icon-fixed" class="glyph wide pi pi-bell" aglBadge value="2"></i>
                <i id="icon-fixed-plain" class="glyph wide pi pi-bell"></i>
                <i id="icon-own" class="glyph pi pi-bell" aglBadge value="2" badgeStyleClass="own-font"></i>
                <span id="words" aglBadge value="2">Inbox</span>
                <span id="words-own" class="own-font" aglBadge value="2">Inbox</span>
            </section>

            <section id="hosts">
                <agl-button id="button" label="Emails" severity="secondary" aglBadge value="2" />
                <button id="directive" type="button" aglButton aglBadge value="2">Emails</button>
                <agl-button id="button-icon" icon="pi pi-bell" severity="secondary" ariaLabel="Notifications" aglBadge value="2" />
                <agl-toggleButton id="toggle" [(ngModel)]="muted" onLabel="Muted" offLabel="Alerts" aglBadge value="2" />
                <agl-avatar id="avatar" label="A" aglBadge value="2" />
                <span id="plain" aglBadge value="2">Inbox</span>
            </section>

            @for (kind of ['button', 'plain']; track kind) {
                <section [id]="'sizes-' + kind">
                    @for (size of sizes; track size) {
                        @if (kind === 'button') {
                            <agl-button [class]="size ?? 'default'" label="Emails" severity="secondary" aglBadge value="2" [badgeSize]="size" />
                        } @else {
                            <span [class]="size ?? 'default'" aglBadge value="2" [badgeSize]="size">Inbox</span>
                        }
                    }
                    @if (kind === 'button') {
                        <agl-button class="dot" label="Emails" severity="secondary" aglBadge />
                        <agl-button class="long" label="Emails" severity="secondary" aglBadge value="99+" />
                    } @else {
                        <span class="dot" aglBadge>Inbox</span>
                        <span class="long" aglBadge value="99+">Inbox</span>
                    }
                </section>
            }

            <section id="inside">
                <agl-button id="own" label="Emails" badge="2" />
                <agl-button id="own-and-pinned" label="Emails" badge="2" aglBadge value="8" severity="danger" />
                <span id="nested" aglBadge value="8">Inbox <agl-badge value="2" /></span>
            </section>

            <section id="changing">
                <span id="changing-host" aglBadge value="2" [badgeSize]="size()">Inbox</span>
                @for (next of sizes; track next) {
                    <button type="button" (click)="size.set(next)">{{ next ?? 'default' }}</button>
                }
            </section>

            <section id="near" class="near">
                <agl-button label="Emails" severity="secondary" aglBadge value="2" />
                <agl-button label="Archive" severity="secondary" />
            </section>

            <section id="rtl" dir="rtl">
                <agl-button id="rtl-button" label="Emails" severity="secondary" aglBadge value="2" />
                <i id="rtl-icon" class="glyph pi pi-bell" aglBadge value="2"></i>
            </section>

            <agl-table id="rows" [value]="rows" [scrollable]="true" scrollHeight="140px" [style]="{ width: '320px' }">
                <ng-template #header>
                    <tr>
                        <th>Mailbox</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td><agl-button [label]="'Mailbox ' + row" severity="secondary" aglBadge value="2" /></td>
                    </tr>
                </ng-template>
            </agl-table>
        </main>
    `
})
export class LuxBadge {
    protected readonly sizes = [undefined, 'small', 'large', 'xlarge'] as const;
    protected readonly size = signal<'small' | 'large' | 'xlarge' | undefined>(undefined);
    protected readonly rows = [1, 2, 3, 4, 5, 6];
    protected muted = false;
}
