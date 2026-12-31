import { ApplicationRef, Component, createComponent, inputBinding, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MotionDirective } from './motion.directive';

@Component({
    imports: [MotionDirective],
    template: `<div class="moved" [aglMotion]="visible()">content</div>`
})
class TestDirectiveHost {
    visible = signal(false);
}

/** Takes over the element, as hydration does. */
@Component({ template: `` })
class TestTaken {}

/** The element as a render on the server leaves it. */
async function onServer(visible: boolean): Promise<HTMLElement> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }] });

    const fixture = TestBed.createComponent(TestDirectiveHost);

    fixture.componentInstance.visible.set(visible);
    await fixture.whenStable();

    return fixture.nativeElement.querySelector('.moved');
}

describe('MotionDirective', () => {
    // A closed panel was drawn open by the server, and closed when the browser came to it.
    it('hides on the server what begins hidden, and only that', async () => {
        expect((await onServer(false)).style.display).toBe('none');
        expect((await onServer(true)).style.display).toBe('');
    });

    for (const openAtOnce of [false, true]) {
        it(`shows in the browser what the server hid (${openAtOnce ? 'open from the first render' : 'opened later'})`, async () => {
            const written = await onServer(false);
            const host = document.createElement('div');

            for (const { name, value } of Array.from(written.attributes)) if (/^(style|data-p-ssr-hidden)$/.test(name)) host.setAttribute(name, value);
            document.body.append(host);

            TestBed.resetTestingModule();
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });

            const app = TestBed.inject(ApplicationRef);
            const visible = signal(openAtOnce);
            const ref = createComponent(TestTaken, { environmentInjector: app.injector, hostElement: host, directives: [{ type: MotionDirective, bindings: [inputBinding('aglMotion', visible)] }] });
            const shownAfter = async () => {
                await app.whenStable();
                for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);

                return getComputedStyle(host).display !== 'none';
            };

            app.attachView(ref.hostView);
            expect(await shownAfter()).withContext('before anything is pressed').toBe(openAtOnce);
            visible.set(true);
            expect(await shownAfter()).withContext('open').toBe(true);
            visible.set(false);
            expect(await shownAfter()).withContext('closed again').toBe(false);

            ref.destroy();
            host.remove();
        });
    }
});
