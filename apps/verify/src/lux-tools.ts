import { Component, computed, inject, signal, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { AnimateOnScrollModule } from '@anguless/angulux/animateonscroll';
import { ButtonModule } from '@anguless/angulux/button';
import { ClassNamesModule } from '@anguless/angulux/classnames';
import { ImageCompareModule } from '@anguless/angulux/imagecompare';
import { InputOtpModule } from '@anguless/angulux/inputotp';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { KnobModule } from '@anguless/angulux/knob';
import { MeterGroupModule } from '@anguless/angulux/metergroup';
import { ScrollPanelModule } from '@anguless/angulux/scrollpanel';
import { SplitterModule } from '@anguless/angulux/splitter';
import { StyleClassModule } from '@anguless/angulux/styleclass';
import { TerminalModule, TerminalService } from '@anguless/angulux/terminal';

const picture = (color: string, name: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="${color}"/><text x="80" y="50" text-anchor="middle" font-size="14" fill="white">${name}</text></svg>`)}`;

/**
 * What is moved, measured and typed into, the way applications write it: a splitter, a scroll panel, a knob, a code from
 * a message, meters, two images over each other, a terminal, a menu that a button shows, and what comes in on scrolling.
 * e2e/invariants-tools.spec.ts uses it the way a person does. `#model` says what the application holds.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [
        AnimateOnScrollModule,
        ButtonModule,
        ClassNamesModule,
        FormsModule,
        ImageCompareModule,
        InputOtpModule,
        InputTextModule,
        KnobModule,
        MeterGroupModule,
        ScrollPanelModule,
        SplitterModule,
        StyleClassModule,
        TerminalModule
    ],
    providers: [TerminalService],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
            max-width: 720px;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main p {
            margin: 0;
            padding: 12px;
        }
        main .line {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 16px;
        }
        main .hidden {
            display: none;
        }
        main .menu {
            position: absolute;
            inset: 100% auto auto 0;
            z-index: 3;
            padding: 8px;
            border: 1px solid var(--p-content-border-color);
            background: var(--p-content-background);
        }
        @keyframes verify-in {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
        }
        @keyframes verify-out {
            to {
                opacity: 0;
            }
        }
        main .come {
            animation: verify-in 200ms;
        }
        main .go {
            animation: verify-out 200ms;
        }
        @media (prefers-reduced-motion: reduce) {
            main .come,
            main .go {
                animation: none;
            }
        }
        main > output {
            font-family: monospace;
            overflow-wrap: anywhere;
        }
    `,
    template: `
        <main>
            <agl-splitter id="splitter" [style]="{ height: '180px' }" [panelSizes]="[25, 75]" [minSizes]="[10, 30]" (onResizeEnd)="sizes.set($event.sizes.join())">
                <ng-template #panel><p>Folders</p></ng-template>
                <ng-template #panel>
                    <agl-splitter layout="vertical">
                        <ng-template #panel><p>Messages</p></ng-template>
                        <ng-template #panel><p>The text of a message, <b>with words</b> in it.</p></ng-template>
                    </agl-splitter>
                </ng-template>
            </agl-splitter>

            <div class="line">
                <agl-scrollpanel id="scroll" [style]="{ width: '240px', height: '140px' }">
                    <p style="width: 400px">
                        @for (line of lines; track line) {
                            Line {{ line }} of a long text.<br />
                        }
                    </p>
                </agl-scrollpanel>
                <agl-scrollpanel id="short" [style]="{ width: '240px', maxHeight: '140px' }"><p>All of it is seen.</p></agl-scrollpanel>
            </div>

            <div class="line" id="knobs">
                <agl-knob id="knob" ariaLabel="Volume" [(ngModel)]="volume" />
                <agl-knob ariaLabel="Warmth" [ngModel]="20" [min]="-50" [max]="50" valueTemplate="{value}°" [strokeWidth]="8" [size]="140" />
                <agl-knob ariaLabel="Read" [ngModel]="70" [readonly]="true" />
                <agl-knob ariaLabel="Off" [ngModel]="30" [disabled]="true" />
            </div>

            <div class="line">
                <agl-inputotp id="otp" aria-label="Code from the message" [(ngModel)]="code" [length]="6" [integerOnly]="true" />
                <agl-inputotp aria-label="Small" size="small" [ngModel]="'12'" />
                <agl-inputotp aria-label="Wrong" [ngModel]="'1234'" [invalid]="true" [mask]="true" />
            </div>

            <agl-metergroup id="meter" [value]="parts" />
            <div class="line">
                <agl-metergroup orientation="vertical" labelOrientation="vertical" ariaLabel="Space" [style]="{ height: '160px' }" [value]="parts" />
                <agl-metergroup [style]="{ width: '300px' }" labelPosition="start" ariaLabel="Too much" [max]="50" [value]="[{ label: 'Without a color', value: 40 }, { label: 'More than fits', value: 40, color: '#b45309' }]" />
            </div>

            <!-- In an element of its own: a grid or a flex box would lay it out as a box whatever it says itself. -->
            <div>
                <agl-imagecompare id="images" ariaLabel="Before and after" [style]="{ width: '320px' }">
                    <ng-template #left><img [src]="before" alt="Before" /></ng-template>
                    <ng-template #right><img [src]="after" alt="After" /></ng-template>
                </agl-imagecompare>
            </div>

            <agl-terminal id="terminal" welcomeMessage="Type date or help." prompt="orders $" [style]="{ height: '180px' }" />

            <div class="line" style="position: relative">
                <agl-button id="menu" label="Menu" severity="secondary" aglStyleClass="@next" enterFromClass="hidden" enterActiveClass="come" leaveActiveClass="go" leaveToClass="hidden" [hideOnOutsideClick]="true" [hideOnEscape]="true" />
                <div class="hidden menu"><input aglInputText aria-label="Filter" /></div>
                <span id="class" [aglClass]="['one', { two: volume() > 50 }]">Classes</span>
            </div>

            <div style="height: 900px"></div>
            <div id="come" aglAnimateOnScroll enterClass="come" leaveClass="go" style="height: 100px; background: var(--p-highlight-background)">Comes in</div>
            <div style="height: 900px"></div>

            <output id="model">{{ model() }}</output>
        </main>
    `
})
export class LuxTools {
    private readonly terminal = inject(TerminalService);

    protected readonly lines = Array.from({ length: 20 }, (_, index) => index + 1);
    protected readonly parts = [
        { label: 'Orders', value: 24, color: '#047857' },
        { label: 'Messages', value: 16, color: '#1d4ed8' },
        { label: 'Files', value: 8, color: '#b45309' }
    ];
    protected readonly before = picture('#475569', 'Before');
    protected readonly after = picture('#047857', 'After');
    protected readonly sizes = signal('');
    protected readonly volume = signal(40);
    protected readonly code = signal('');
    protected readonly model = computed(() => JSON.stringify({ sizes: this.sizes(), volume: this.volume(), code: this.code() }));

    constructor() {
        this.terminal.commandHandler.pipe(takeUntilDestroyed()).subscribe((command) => this.terminal.sendResponse(command === 'help' ? 'date  what day it is\nhelp  this list' : command === 'date' ? '31 December' : `${command}: not known`));
    }
}
