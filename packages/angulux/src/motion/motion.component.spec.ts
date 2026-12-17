import { Component, PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Motion } from './motion.component';

@Component({
    imports: [Motion],
    template: `<agl-motion [visible]="visible" [mountOnEnter]="mountOnEnter"><span class="probe">content</span></agl-motion>`
})
class TestMotionHost {
    visible = false;
    mountOnEnter = true;
}

async function render(platform: 'server' | 'browser', visible: boolean, mountOnEnter = true): Promise<HTMLElement> {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        imports: [TestMotionHost],
        providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: platform }]
    });

    const fixture = TestBed.createComponent(TestMotionHost);

    fixture.componentInstance.visible = visible;
    fixture.componentInstance.mountOnEnter = mountOnEnter;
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

        it('still hides a closed one in a browser — the guard must not be inverted', async () => {
            const host = await render('browser', false);

            expect(host.style.display).toBe('none');
        });
    });
});
