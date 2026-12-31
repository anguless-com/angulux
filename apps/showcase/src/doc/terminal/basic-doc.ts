import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TerminalModule, TerminalService } from '@anguless/angulux/terminal';

@Component({
    selector: 'agl-terminal-basic-doc',
    imports: [TerminalModule],
    providers: [TerminalService],
    template: `
        <div class="card card-block">
            <agl-terminal welcomeMessage="Type date or hello." prompt="shop $" />
        </div>
    `
})
export class BasicDoc {
    private terminal = inject(TerminalService);

    constructor() {
        this.terminal.commandHandler.pipe(takeUntilDestroyed()).subscribe((command) => {
            this.terminal.sendResponse(command === 'date' ? new Date().toDateString() : command === 'hello' ? 'Hello!' : `Unknown command: ${command}`);
        });
    }
}
