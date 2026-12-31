import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MenuItem } from '@anguless/angulux/api';
import { Steps } from './steps';

@Component({ template: '' })
class Page {}

@Component({
    imports: [Steps],
    template: `<agl-steps ariaLabel="Order" [model]="model()" [(activeIndex)]="index" [readonly]="readonly()" [exact]="exact()" />`
})
class Host {
    log: string[] = [];
    index = signal(1);
    readonly = signal(false);
    exact = signal(true);
    model = signal<MenuItem[]>([
        { label: 'Address', command: ({ index }) => this.log.push('address ' + index) },
        { label: 'Payment', url: '#pay' },
        { label: 'Hidden', visible: false },
        { label: '<b>Check</b>', escape: false, disabled: true, command: () => this.log.push('check') }
    ]);
}

describe('Steps', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({
            providers: [
                provideZonelessChangeDetection(),
                provideRouter([
                    { path: 'one', component: Page },
                    { path: 'one/more', component: Page },
                    { path: 'two', component: Page }
                ])
            ]
        });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
        const steps = () => [...nav.querySelectorAll<HTMLElement>('ol > li')].map((item) => item.firstElementChild as HTMLElement);
        const current = () => steps().map((step) => step.getAttribute('aria-current'));

        return { fixture, host: fixture.componentInstance, nav, steps, current };
    }

    it('is a list of steps in a navigation with a name, and says which one is active', async () => {
        const { nav, steps, current } = await setup();

        expect(nav.getAttribute('aria-label')).toBe('Order');
        expect(steps().map((step) => [step.tagName, step.textContent?.trim()])).toEqual([
            ['BUTTON', '1Address'],
            ['A', '2Payment'],
            ['SPAN', '4Check']
        ]);
        expect(current()).toEqual([null, 'step', null]);
    });

    it('goes to a step that is chosen', async () => {
        const { fixture, host, steps, current } = await setup();

        steps()[0].click();
        await fixture.whenStable();
        expect(host.index()).toBe(0);
        expect(host.log).toEqual(['address 0']);
        expect(current()).toEqual(['step', null, null]);
        steps()[2].click();
        expect(host.log).toEqual(['address 0']);
    });

    it('only shows them when it is only to be read', async () => {
        const { nav, steps, current } = await setup((host) => host.readonly.set(true));

        expect(steps().every((step) => step.tagName === 'SPAN')).toBeTrue();
        expect(nav.querySelector('a, button, [tabindex]')).toBeNull();
        expect(current()).toEqual([null, 'step', null]);
    });

    it('follows the route', async () => {
        const { fixture, host, steps, current } = await setup((host) =>
            host.model.set([
                { label: 'One', routerLink: '/one' },
                { label: 'Two', routerLink: ['/two'] }
            ])
        );
        const router = TestBed.inject(Router);

        steps()[1].click();
        await fixture.whenStable();
        await router.navigateByUrl('/two?page=3');
        await fixture.whenStable();
        expect(current()).toEqual([null, 'step']);
        await router.navigateByUrl('/one/more');
        await fixture.whenStable();
        expect(current()).toEqual([null, null]);
        host.exact.set(false);
        await fixture.whenStable();
        expect(current()).toEqual(['step', null]);
    });
});
