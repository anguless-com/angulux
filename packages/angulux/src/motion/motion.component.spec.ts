import { ApplicationRef, Component, createComponent, inputBinding, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Motion } from './motion.component';

@Component({
    imports: [Motion],
    template: `<agl-motion [visible]="visible" [mountOnEnter]="mountOnEnter" [hideStrategy]="hideStrategy"><span class="probe">content</span></agl-motion>`
})
class TestMotionHost {
    visible = false;
    mountOnEnter = true;
    hideStrategy: 'display' | 'visibility' = 'display';
}

async function render(platform: 'server' | 'browser', visible: boolean, mountOnEnter = true, hideStrategy: 'display' | 'visibility' = 'display'): Promise<HTMLElement> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        imports: [TestMotionHost],
        providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: platform }]
    });

    const fixture = TestBed.createComponent(TestMotionHost);

    fixture.componentInstance.visible = visible;
    fixture.componentInstance.mountOnEnter = mountOnEnter;
    fixture.componentInstance.hideStrategy = hideStrategy;
    fixture.detectChanges();
    await fixture.whenStable();

    return fixture.nativeElement.querySelector('agl-motion');
}

describe('Motion', () => {
    describe('Server rendering', () => {
        // The first render hid the host with an inline `display: none`, on the server too. That
        // style went out with the HTML, hydration kept the element, and the browser's own first
        // render then recorded `none` as the host's original display and restored it on every
        // enter: a hydrated inline DatePicker stayed hidden and a popup one never opened.
        it('writes no hide into a server render, shown or not', async () => {
            for (const visible of [false, true]) {
                const host = await render('server', visible);

                expect(host.style.display).withContext(`visible: ${visible}`).toBe('');
                expect(host.querySelector('.probe') !== null)
                    .withContext(`content rendered, visible: ${visible}`)
                    .toBe(visible);
            }
        });

        it('still hides content the server renders while it is hidden (mountOnEnter off)', async () => {
            const host = await render('server', false, false);

            expect(host.querySelector('.probe')).not.toBeNull();
            expect(host.style.display).toBe('none');
        });

        // Hydration keeps the element with the style the server wrote. The browser recorded that style
        // as the element's own and put it back on every enter: a panel of an Accordion that the server
        // had rendered closed said that it was open, and nothing was shown.
        for (const hideStrategy of ['display', 'visibility'] as const) {
            for (const openAtOnce of [false, true]) {
                it(`shows in the browser what the server hid (${hideStrategy}, ${openAtOnce ? 'open from the first render' : 'opened later'})`, async () => {
                    const written = await render('server', false, false, hideStrategy);
                    const host = document.createElement('div');

                    for (const { name, value } of Array.from(written.attributes)) if (/^(style|data-p-ssr-hidden)$/.test(name)) host.setAttribute(name, value);
                    document.body.append(host);

                    const shown = () => getComputedStyle(host).display !== 'none' && getComputedStyle(host).visibility === 'visible' && getComputedStyle(host).maxHeight === 'none';

                    expect(shown()).withContext('as the server wrote it').toBe(false);

                    TestBed.resetTestingModule();
                    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });

                    const app = TestBed.inject(ApplicationRef);
                    const visible = signal(openAtOnce);
                    const ref = createComponent(Motion, {
                        environmentInjector: app.injector,
                        hostElement: host,
                        bindings: [inputBinding('visible', visible), inputBinding('mountOnEnter', () => false), inputBinding('hideStrategy', () => hideStrategy)]
                    });
                    const frames = async () => {
                        await app.whenStable();
                        for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
                    };

                    app.attachView(ref.hostView);
                    await frames();
                    expect(shown()).withContext('before anything is pressed').toBe(openAtOnce);

                    visible.set(true);
                    await frames();
                    expect(shown()).withContext('open').toBe(true);

                    visible.set(false);
                    await frames();
                    expect(shown()).withContext('closed again').toBe(false);

                    ref.destroy();
                    host.remove();
                });
            }
        }

        it('still hides a closed one in a browser — the guard must not be inverted', async () => {
            const host = await render('browser', false);

            expect(host.style.display).toBe('none');
        });
    });
});
