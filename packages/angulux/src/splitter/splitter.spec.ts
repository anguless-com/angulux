import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Splitter } from './splitter';

@Component({
    imports: [Splitter],
    template: `
        <div [dir]="dir()">
            <agl-splitter
                [style]="{ width: '408px', height: '408px', border: 0 }"
                [layout]="layout()"
                [panelSizes]="sizes()"
                [minSizes]="minSizes()"
                [gutterSize]="4"
                [step]="20"
                stateKey="splitter-spec"
                [stateStorage]="storage()"
                panelStyleClass="mine"
                (onResizeStart)="log.push('start ' + $event.sizes)"
                (onResizeEnd)="log.push('end ' + $event.sizes)"
            >
                <ng-template #panel>One</ng-template>
                <ng-template #panel><span>Two</span><span>words</span></ng-template>
                @if (third()) {
                    <ng-template #panel>Three</ng-template>
                }
            </agl-splitter>
        </div>
    `
})
class Host {
    dir = signal<'ltr' | 'rtl'>('ltr');
    layout = signal('horizontal');
    sizes = signal<number[]>([20, 30]);
    minSizes = signal<number[]>([]);
    storage = signal('session');
    third = signal(true);
    log: string[] = [];
}

describe('Splitter', () => {
    beforeEach(() => sessionStorage.removeItem('splitter-spec'));

    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const splitter: HTMLElement = fixture.nativeElement.querySelector('agl-splitter');
        const lines = () => [...splitter.querySelectorAll<HTMLElement>('[role=separator]')];
        const measured = () => [...splitter.querySelectorAll<HTMLElement>('div.p-splitterpanel')].map((panel) => (fixture.componentInstance.layout() === 'vertical' ? panel.offsetHeight : panel.offsetWidth));
        const key = async (index: number, key: string) => {
            lines()[index].dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
            await fixture.whenStable();
        };
        const letGo = () => lines()[0].dispatchEvent(new KeyboardEvent('keyup'));

        return { fixture, host: fixture.componentInstance, splitter, lines, measured, key, letGo };
    }

    it('gives each panel its size, and what is left to the ones without', async () => {
        const { fixture, host, measured } = await setup();

        expect(measured()).toEqual([80, 120, 200]);
        host.sizes.set([]);
        host.third.set(false);
        await fixture.whenStable();
        expect(measured()).toEqual([202, 202]);
    });

    it('has a line between two panels that says how much the first one has', async () => {
        const { lines } = await setup((host) => host.minSizes.set([10, 5]));
        const read = (line: HTMLElement) => ['aria-orientation', 'aria-valuemin', 'aria-valuenow', 'aria-valuemax', 'tabindex'].map((name) => line.getAttribute(name));

        expect(lines().map(read)).toEqual([
            ['vertical', '10', '20', '45', '0'],
            ['vertical', '5', '30', '80', '0']
        ]);
    });

    it('moves a line with the arrow keys, the way it looks', async () => {
        const { fixture, host, measured, key } = await setup();

        await key(0, 'ArrowRight');
        expect(measured()).toEqual([100, 100, 200]);
        await key(0, 'ArrowUp');
        expect(measured()).toEqual([100, 100, 200]);
        host.dir.set('rtl');
        await fixture.whenStable();
        await key(0, 'ArrowRight');
        expect(measured()).toEqual([80, 120, 200]);
    });

    it('moves it down with the arrow down where the panels lie one under the other', async () => {
        const { lines, measured, key } = await setup((host) => host.layout.set('vertical'));

        await key(1, 'ArrowDown');
        expect(measured()).toEqual([80, 140, 180]);
        expect(lines()[1].getAttribute('aria-orientation')).toBe('horizontal');
    });

    it('stops at the least size of each panel, whichever it is', async () => {
        const { measured, key } = await setup((host) => host.minSizes.set([10, 20, 30]));

        await key(1, 'End');
        expect(measured()).toEqual([80, 200, 120]);
        await key(1, 'Home');
        expect(measured()).toEqual([80, 80, 240]);
        await key(0, 'End');
        expect(measured()).toEqual([80, 80, 240]);
        await key(0, 'Home');
        expect(measured()).toEqual([40, 120, 240]);
    });

    it('moves it with the pointer, and says when that begins and ends', async () => {
        const { fixture, host, splitter, lines, measured } = await setup();
        const gutter = lines()[0].parentElement as HTMLElement;
        const { left } = gutter.getBoundingClientRect();
        spyOn(gutter, 'setPointerCapture');
        spyOn(gutter, 'hasPointerCapture').and.returnValue(true);
        const pointer = async (type: string, on: number) => {
            gutter.dispatchEvent(new PointerEvent(type, { clientX: left + on, clientY: 0, pointerId: 1 }));
            await fixture.whenStable();
        };

        await pointer('pointerdown', 0);
        expect(splitter.classList).toContain('p-splitter-resizing');
        expect(document.activeElement).toBe(lines()[0]);
        await pointer('pointermove', 40);
        await pointer('pointermove', 60);
        expect(measured()).toEqual([140, 60, 200]);
        await pointer('lostpointercapture', 60);
        expect(splitter.classList).not.toContain('p-splitter-resizing');
        await pointer('pointermove', 0);
        expect(measured()).toEqual([140, 60, 200]);
        expect(host.log).toEqual(['start 20,30,50', 'end 35,15,50']);
    });

    it('keeps the sizes for the next time, and starts anew with ones that do not fit', async () => {
        const { host, key, letGo } = await setup();

        await key(0, 'ArrowRight');
        await key(0, 'ArrowRight');
        letGo();
        expect(host.log).toEqual(['start 20,30,50', 'end 30,20,50']);
        expect(sessionStorage.getItem('splitter-spec')).toBe('[30,20,50]');

        for (const [kept, sizes] of [
            ['[30,20,50]', [120, 80, 200]],
            ['[30,70]', [80, 120, 200]],
            ['nonsense', [80, 120, 200]]
        ] as const) {
            TestBed.resetTestingModule();
            sessionStorage.setItem('splitter-spec', kept);
            expect((await setup()).measured())
                .withContext(kept)
                .toEqual([...sizes]);
        }
    });

    it('leaves what is written in a panel as it is laid out, and gives the panels a class', async () => {
        const { splitter } = await setup();
        const panels = [...splitter.querySelectorAll<HTMLElement>('div.mine')];

        expect(panels.map((panel) => getComputedStyle(panel).display)).toEqual(['block', 'block', 'block']);
        expect(panels[1].hasAttribute('tabindex')).toBeFalse();
    });
});
