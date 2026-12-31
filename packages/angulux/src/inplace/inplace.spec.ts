import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Inplace, InplaceModule } from './inplace';

@Component({
    imports: [InplaceModule],
    template: `
        <agl-inplace [(active)]="active" [disabled]="disabled()" [preventClick]="preventClick()" [closable]="closable()" (onActivate)="log.push('open')" (onDeactivate)="log.push('close')">
            <ng-template #display><span class="value">Lan</span></ng-template>
            <ng-template #content let-closeCallback="closeCallback">
                <input class="field" />
                <button type="button" class="done" (click)="closeCallback($event)">Done</button>
            </ng-template>
        </agl-inplace>
        <agl-inplace class="written">
            <agl-inplacedisplay>Shown</agl-inplacedisplay>
            <agl-inplacecontent><input /></agl-inplacecontent>
        </agl-inplace>
        <button type="button" class="outside">Outside</button>
    `
})
class Host {
    active = signal(false);
    disabled = signal(false);
    preventClick = signal(false);
    closable = signal(false);
    log: string[] = [];
    inplace = viewChild.required(Inplace);
}

describe('Inplace', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const element: HTMLElement = fixture.nativeElement.querySelector('agl-inplace');
        const find = (selector: string) => element.querySelector(selector) as HTMLElement;

        return { fixture, host: fixture.componentInstance, element, find, display: () => find('[data-pc-section=display]') };
    }

    it('turns the value into its field, with focus in it, and back to the value', async () => {
        const { fixture, host, find, display } = await setup();

        expect(display().getAttribute('role')).toBe('button');
        display().focus();
        display().click();
        await fixture.whenStable();
        expect(display()).toBeNull();
        expect(document.activeElement).toBe(find('.field'));
        expect(host.active()).toBeTrue();

        find('.done').focus();
        find('.done').click();
        await fixture.whenStable();
        expect(find('.field')).toBeNull();
        expect(document.activeElement).toBe(display());
        expect(host.active()).toBeFalse();
        expect(host.log).toEqual(['open', 'close']);
    });

    it('is pressed with Enter and with Space', async () => {
        for (const key of ['Enter', ' ']) {
            const { fixture, host, display } = await setup();
            const event = new KeyboardEvent('keydown', { key, cancelable: true });

            display().dispatchEvent(event);
            await fixture.whenStable();
            expect(host.active()).withContext(key).toBeTrue();
            expect(event.defaultPrevented).toBeTrue();
            TestBed.resetTestingModule();
        }
    });

    it('leaves focus outside where it is when the application opens it or closes it', async () => {
        const { fixture, host } = await setup();
        const outside: HTMLElement = fixture.nativeElement.querySelector('.outside');

        outside.focus();
        for (const active of [true, false]) {
            host.active.set(active);
            await fixture.whenStable();
            expect(document.activeElement).toBe(outside);
        }

        host.active.set(true);
        await fixture.whenStable();
        host.inplace().deactivate();
        await fixture.whenStable();
        expect(document.activeElement).toBe(outside);
    });

    it('stays as it is while it is disabled', async () => {
        const { fixture, host, display } = await setup((host) => host.disabled.set(true));

        display().click();
        await fixture.whenStable();
        expect(host.active()).toBeFalse();
        expect(display().hasAttribute('tabindex')).toBeFalse();
        expect(display().getAttribute('aria-disabled')).toBe('true');
        expect(display().classList).toContain('p-disabled');
    });

    it('is no button when only the application opens it', async () => {
        const { fixture, host, display } = await setup((host) => host.preventClick.set(true));

        display().click();
        display().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        await fixture.whenStable();
        expect(host.active()).toBeFalse();
        expect(display().hasAttribute('role')).toBeFalse();

        host.inplace().activate();
        await fixture.whenStable();
        expect(host.active()).toBeTrue();
    });

    it('has a button of its own to close it, with a name', async () => {
        const { fixture, host, find } = await setup((host) => {
            host.closable.set(true);
            host.active.set(true);
        });
        const close = find('agl-button button');

        expect(close.getAttribute('aria-label')).toBe('Close');
        close.click();
        await fixture.whenStable();
        expect(host.active()).toBeFalse();
    });

    it('takes the two parts as elements too', async () => {
        const { fixture } = await setup();
        const written: HTMLElement = fixture.nativeElement.querySelector('.written');

        expect(written.textContent?.trim()).toBe('Shown');
        (written.querySelector('[role=button]') as HTMLElement).click();
        await fixture.whenStable();
        expect(written.textContent?.trim()).toBe('');
        expect(document.activeElement).toBe(written.querySelector('input'));
    });
});
