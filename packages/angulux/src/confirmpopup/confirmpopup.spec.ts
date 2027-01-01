import { Component, inject, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Confirmation, ConfirmationService, ConfirmEventType } from '@anguless/angulux/api';
import { waitUntil } from '../spec-helpers';
import { ConfirmPopup } from './confirmpopup';

@Component({
    imports: [ConfirmPopup],
    providers: [ConfirmationService],
    template: `
        <button type="button" class="ask" (click)="ask($event)"><span class="words">Delete</span></button>
        <button type="button" class="other">Other</button>
        <agl-confirmpopup [key]="key()" [defaultFocus]="focus()">
            @if (headless()) {
                <ng-template #headless let-question let-onAccept="onAccept"
                    ><b>{{ question?.message }}</b
                    ><button type="button" class="mine" (click)="onAccept()">Mine</button></ng-template
                >
            }
        </agl-confirmpopup>
    `
})
class Host {
    service = inject(ConfirmationService);
    popup = viewChild.required(ConfirmPopup);
    key = signal<string | undefined>(undefined);
    focus = signal('accept');
    headless = signal(false);
    options: Confirmation = {};
    log: string[] = [];

    ask(event: Event) {
        this.service.confirm({ target: event.target as EventTarget, message: 'Delete it?', icon: 'pi pi-trash', accept: () => this.log.push('yes'), reject: () => this.log.push('no'), ...this.options });
    }
}

describe('ConfirmPopup', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const popup = () => document.querySelector<HTMLElement>('[role=alertdialog]');
        const find = (selector: string) => document.querySelector(selector) as HTMLElement;
        const open = async () => {
            find('.words').click();
            await waitUntil(() => !!popup() && popup()!.parentElement === document.body, fixture);
            await waitUntil(() => popup()!.dataset['phase'] !== 'enter', fixture);
        };
        const gone = () => waitUntil(() => !popup(), fixture);
        const key = (key: string) => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

        return { fixture, host: fixture.componentInstance, popup, find, open, gone, key };
    }

    it('asks at the button that was clicked, and waits on the button that accepts', async () => {
        const { popup, find, open } = await setup();

        await open();
        const words = document.getElementById(popup()?.getAttribute('aria-labelledby') ?? '');
        expect(words?.textContent?.trim()).toBe('Delete it?');
        expect(popup()?.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
        expect(document.activeElement?.textContent?.trim()).toBe('Yes');
        expect(Math.abs(popup()!.getBoundingClientRect().left - find('.ask').getBoundingClientRect().left)).toBeLessThanOrEqual(1);
    });

    it('answers, closes, and gives the focus back', async () => {
        const { host, find, open, gone } = await setup();

        find('.ask').focus();
        await open();
        (document.activeElement as HTMLElement).click();
        await gone();
        expect(host.log).toEqual(['yes']);
        expect(document.activeElement).toBe(find('.ask'));

        await open();
        find('[role=alertdialog] button').click();
        await gone();
        expect(host.log).toEqual(['yes', 'no']);
    });

    it('can be asked the next question by the answer', async () => {
        const { host, popup, open, fixture } = await setup((host) => {
            host.options = { accept: () => host.service.confirm({ message: 'Really?', target: document.querySelector('.other') as EventTarget }) };
        });

        await open();
        (document.activeElement as HTMLElement).click();
        await waitUntil(() => !!popup()?.textContent?.includes('Really?'), fixture);
        await waitUntil(() => popup()!.dataset['phase'] !== 'enter', fixture);
        expect(popup()).not.toBeNull();
        expect(host.log).toEqual([]);
    });

    it('is rejected with Escape, and not when that is turned off', async () => {
        const { host, popup, open, gone, key } = await setup();

        await open();
        key('Escape');
        await gone();
        expect(host.log).toEqual(['no']);
        host.options = { closeOnEscape: false };
        await open();
        key('Escape');
        expect(host.log).toEqual(['no']);
        expect(popup()).not.toBeNull();
    });

    it('says whether somebody said no or only closed it', async () => {
        const { host, find, open, gone, key } = await setup();
        const types: ConfirmEventType[] = [];

        host.options = { reject: (type: ConfirmEventType) => types.push(type) };
        await open();
        key('Escape');
        await gone();
        await open();
        find('[role=alertdialog] button').click();
        await gone();
        expect(types).toEqual([ConfirmEventType.CANCEL, ConfirmEventType.REJECT]);
    });

    it('closes without an answer on a click outside, unless that is turned off', async () => {
        const { host, popup, find, open, gone } = await setup();

        await open();
        find('.other').click();
        await gone();
        expect(host.log).toEqual([]);
        host.options = { dismissableMask: false };
        await open();
        find('.other').click();
        expect(popup()).not.toBeNull();
    });

    it('hears only what is asked under its key, and closes when the service says so', async () => {
        const { host, popup, find, open, gone, fixture } = await setup((host) => host.key.set('mine'));

        find('.words').click();
        await fixture.whenStable();
        expect(popup()).toBeNull();
        host.options = { key: 'mine' };
        await open();
        host.service.close();
        await gone();
        expect(popup()).toBeNull();
    });

    it('leaves out a button, takes other words and another focus', async () => {
        const { popup, open } = await setup((host) => {
            host.options = { acceptLabel: 'Do it', rejectVisible: false };
        });

        await open();
        expect([...popup()!.querySelectorAll('button')].map((button) => button.textContent?.trim())).toEqual(['Do it']);
    });

    it('waits on the button that rejects where that is asked for', async () => {
        const { open } = await setup((host) => host.focus.set('reject'));

        await open();
        expect(document.activeElement?.textContent?.trim()).toBe('No');
    });

    it('can be written by the application', async () => {
        const { host, find, open, gone } = await setup((host) => host.headless.set(true));

        await open();
        expect(find('[role=alertdialog] b').textContent).toBe('Delete it?');
        find('.mine').click();
        await gone();
        expect(host.log).toEqual(['yes']);
    });

    it('is answered by the application, through the component', async () => {
        const { host, open, gone } = await setup();

        for (const answer of [() => host.popup().onAccept(), () => host.popup().onReject()]) {
            await open();
            answer();
            await gone();
        }
        expect(host.log).toEqual(['yes', 'no']);
    });

    it('leaves nothing on the page when it goes', async () => {
        const { fixture, popup, open } = await setup();

        await open();
        fixture.destroy();
        expect(popup()).toBeNull();
    });
});
