import { Component, inject, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Terminal } from './terminal';
import { TerminalService } from './terminalservice';

@Component({
    imports: [Terminal],
    providers: [TerminalService],
    template: `<agl-terminal welcomeMessage="Hello" prompt="$" [response]="response()" style="height: 100px" />`
})
class Host {
    service = inject(TerminalService);
    response = signal<string | null>(null);
    sent: string[] = [];

    constructor() {
        this.service.commandHandler.subscribe((command) => this.sent.push(command));
    }
}

describe('Terminal', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const terminal: HTMLElement = fixture.nativeElement.querySelector('agl-terminal');
        const field = terminal.querySelector('input') as HTMLInputElement;
        const enter = async (text: string, isComposing = false) => {
            field.value = text;
            field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing }));
            await fixture.whenStable();
        };
        const log = () => [...terminal.querySelectorAll('[role=log] > div')].map((command) => [...command.children].map((part) => part.textContent));

        return { fixture, host: fixture.componentInstance, terminal, field, enter, log };
    }

    it('sends a command and shows it with its answer', async () => {
        const { fixture, host, field, enter, log } = await setup();

        await enter('date');
        expect(host.sent).toEqual(['date']);
        expect(field.value).toBe('');
        expect(log()).toEqual([['$', 'date', '']]);

        host.service.sendResponse('Thursday');
        await fixture.whenStable();
        expect(log()).toEqual([['$', 'date', 'Thursday']]);
        await enter('who');
        host.response.set('Lan');
        await fixture.whenStable();
        expect(log()).toEqual([
            ['$', 'date', 'Thursday'],
            ['$', 'who', 'Lan']
        ]);
    });

    it('stays with an answer to nothing, with an empty command and with a word that is being composed', async () => {
        const { fixture, host, enter, log } = await setup();

        host.service.sendResponse('early');
        await fixture.whenStable();
        expect(log()).toEqual([]);
        await enter('ni', true);
        expect(log()).toEqual([]);
        await enter('');
        expect(log()).toEqual([['$', '', '']]);
        expect(host.sent).toEqual([]);
    });

    it('has a field with a name, which a click on it goes to', async () => {
        const { terminal, field } = await setup();

        expect(terminal.firstElementChild?.textContent).toBe('Hello');
        expect(field.getAttribute('aria-label')).toBe('$');
        terminal.click();
        expect(document.activeElement).toBe(field);
    });

    it('leaves text that is marked as it is', async () => {
        const { terminal, field } = await setup();

        document.getSelection()?.selectAllChildren(terminal.firstElementChild as Element);
        terminal.click();
        expect(document.getSelection()?.toString()).toBe('Hello');
        expect(document.activeElement).not.toBe(field);
        document.getSelection()?.removeAllRanges();
    });

    it('stays at its end', async () => {
        const { fixture, host, terminal, enter } = await setup();

        await enter('help');
        host.service.sendResponse('line\n'.repeat(40));
        await fixture.whenStable();
        expect(terminal.scrollTop).toBeGreaterThan(100);
        expect(terminal.scrollTop + terminal.clientHeight).toBeGreaterThanOrEqual(terminal.scrollHeight - 1);
    });
});
