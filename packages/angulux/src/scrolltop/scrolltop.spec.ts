import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { settled, waitUntil } from '../spec-helpers';
import { ScrollTop } from './scrolltop';

@Component({
    imports: [ScrollTop],
    template: `
        <div class="box" style="height: 200px; overflow: auto">
            <div style="height: 2000px"></div>
            @if (there()) {
                <agl-scrolltop target="parent" [threshold]="100" behavior="auto" [icon]="icon()" [buttonAriaLabel]="label()" styleClass="mine" [style]="{ color: 'rgb(1, 2, 3)' }">
                    @if (template()) {
                        <ng-template #icon let-styleClass="styleClass"><b [class]="styleClass">up</b></ng-template>
                    }
                </agl-scrolltop>
            }
        </div>
    `
})
class Host {
    there = signal(true);
    icon = signal<string | undefined>(undefined);
    label = signal<string | undefined>(undefined);
    template = signal(false);
}

describe('ScrollTop', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const box: HTMLElement = fixture.nativeElement.querySelector('.box');
        const button = () => box.querySelector('button') as HTMLButtonElement | null;
        const scroll = async (top: number, shown: boolean) => {
            box.scrollTop = top;
            await waitUntil(() => !!button() === shown, fixture);
            await settled(fixture);
        };

        return { fixture, host: fixture.componentInstance, box, button, scroll };
    }

    it('is there once the reader is past the threshold, and goes when they are back', async () => {
        const { button, scroll } = await setup();

        expect(button()).toBeNull();
        await scroll(300, true);
        expect(button()?.classList).toContain('p-scrolltop-sticky');
        await scroll(50, false);
        expect(button()).toBeNull();
    });

    it('is there at once on what is already scrolled', async () => {
        const { fixture, host, box, button } = await setup((host) => host.there.set(false));

        box.scrollTop = 300;
        host.there.set(true);
        await waitUntil(() => !!button(), fixture);
        expect(button()).not.toBeNull();
    });

    it('goes to the top when it is pressed', async () => {
        const { fixture, box, button, scroll } = await setup();

        await scroll(300, true);
        button()?.click();
        await waitUntil(() => box.scrollTop === 0, fixture);
        expect(box.scrollTop).toBe(0);
    });

    it('has a name on the button itself, of the locale or of the application', async () => {
        const { fixture, host, button, scroll } = await setup();

        await scroll(300, true);
        expect(button()?.getAttribute('aria-label')).toBe('Scroll Top');
        host.label.set('Back up');
        await fixture.whenStable();
        expect(button()?.getAttribute('aria-label')).toBe('Back up');
    });

    it('draws its own icon, the one of a class or the one of a template', async () => {
        const { fixture, host, button, scroll } = await setup();

        await scroll(300, true);
        expect(button()?.querySelector('svg')).not.toBeNull();
        host.icon.set('pi pi-arrow-up');
        await fixture.whenStable();
        expect(button()?.querySelector('span.p-scrolltop-icon.pi-arrow-up')).not.toBeNull();
        host.template.set(true);
        await fixture.whenStable();
        expect(button()?.querySelector('b.p-scrolltop-icon')?.textContent).toBe('up');
    });

    it('takes class and style, and leaves nothing behind when it goes', async () => {
        const { fixture, host, box, button, scroll } = await setup();

        await scroll(300, true);
        expect(button()?.classList).toContain('mine');
        expect(button()?.style.color).toBe('rgb(1, 2, 3)');
        host.there.set(false);
        await fixture.whenStable();
        expect(box.querySelector('agl-scrolltop')).toBeNull();
        expect(() => box.dispatchEvent(new Event('scroll'))).not.toThrow();
    });
});
