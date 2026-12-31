import { Component, ElementRef, inject, Input, NgModule, signal, viewChild, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import type { TerminalPassThrough } from '@anguless/angulux/types/terminal';
import { TerminalStyle } from './style/terminalstyle';
import { TerminalService } from './terminalservice';

/**
 * Terminal takes commands and shows what they answer. The application gets the commands from a
 * `TerminalService` that it provides, and answers with it.
 * @group Components
 */
@Component({
    selector: 'agl-terminal',
    imports: [Bind],
    template: `
        @if (welcomeMessage) {
            <div [class]="cx('welcomeMessage')" [aglBind]="ptm('welcomeMessage')">{{ welcomeMessage }}</div>
        }
        <div [class]="cx('commandList')" [aglBind]="ptm('commandList')" role="log">
            @for (command of commands(); track $index) {
                <div [class]="cx('command')" [aglBind]="ptm('command')">
                    <span [class]="cx('promptLabel')" [aglBind]="ptm('promptLabel')">{{ prompt }}</span>
                    <span [class]="cx('commandValue')" [aglBind]="ptm('commandValue')">{{ command.text }}</span>
                    <div [class]="cx('commandResponse')" [aglBind]="ptm('commandResponse')">{{ command.response }}</div>
                </div>
            }
        </div>
        <div [class]="cx('prompt')" [aglBind]="ptm('prompt')">
            <span [class]="cx('promptLabel')" [aglBind]="ptm('promptLabel')" aria-hidden="true">{{ prompt }}</span>
            <input
                #in
                type="text"
                [class]="cx('promptValue')"
                [aglBind]="ptm('promptValue')"
                [attr.aria-label]="ariaLabel ?? prompt ?? welcomeMessage"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                (keydown.enter)="onEnter($event)"
            />
        </div>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [TerminalStyle, { provide: PARENT_INSTANCE, useExisting: Terminal }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(click)': 'onHostClick()'
    },
    hostDirectives: [Bind]
})
export class Terminal extends BaseComponent<TerminalPassThrough> {
    componentName = 'Terminal';

    _componentStyle = inject(TerminalStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    terminalService = inject(TerminalService);

    /**
     * What stands above the first command.
     * @group Props
     */
    @Input() welcomeMessage: string | undefined;
    /**
     * What stands before each command.
     * @group Props
     */
    @Input() prompt: string | undefined;
    /**
     * What the field for the commands is called for a screen reader. Without it, the prompt.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * The answer to the last command, for an application that does not send it with the service.
     * @group Props
     */
    @Input() set response(value: string | null | undefined) {
        if (value) {
            this.answer(value);
        }
    }

    protected commands = signal<{ text: string; response?: string }[]>([]);

    private field = viewChild.required<ElementRef<HTMLInputElement>>('in');

    /** Whether something was written at the end, for the reader to see. */
    private written = false;

    constructor() {
        super();
        this.terminalService.responseHandler.pipe(takeUntilDestroyed()).subscribe((response) => this.answer(response));
    }

    onAfterViewChecked() {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));

        if (this.written) {
            this.written = false;
            this.el.nativeElement.scrollTop = this.el.nativeElement.scrollHeight;
        }
    }

    protected onEnter(event: Event) {
        const field = event.target as HTMLInputElement;

        // Enter also ends a word that is being composed.
        if (!(event as KeyboardEvent).isComposing) {
            const text = field.value;

            field.value = '';
            this.write([...this.commands(), { text }]);
            this.terminalService.sendCommand(text);
        }
    }

    private answer(response: string) {
        const commands = this.commands();

        if (commands.length) {
            this.write([...commands.slice(0, -1), { ...commands[commands.length - 1], response }]);
        }
    }

    private write(commands: { text: string; response?: string }[]) {
        this.commands.set(commands);
        this.written = true;
    }

    protected onHostClick() {
        // Text that was marked to be copied stays marked.
        if (this.document.getSelection()?.isCollapsed !== false) {
            this.field().nativeElement.focus({ preventScroll: true });
        }
    }
}

@NgModule({
    exports: [Terminal, SharedModule],
    imports: [Terminal, SharedModule]
})
export class TerminalModule {}
