import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { waitUntil } from '../spec-helpers';
import { ScrollPanel } from './scrollpanel';

@Component({
    imports: [ScrollPanel],
    template: `
        <div [dir]="dir()">
            <agl-scrollpanel [style]="{ width: '200px', height: height(), 'max-height': maxHeight() }" class="mine" [pt]="{ root: { 'data-test': 'root' }, barY: 'my-bar' }">
                <div class="inside" [style.height.px]="tall()" [style.width.px]="wide()">Inside</div>
            </agl-scrollpanel>
        </div>
    `
})
class Host {
    dir = signal<'ltr' | 'rtl'>('ltr');
    height = signal<string | undefined>('200px');
    maxHeight = signal<string | undefined>(undefined);
    tall = signal(400);
    wide = signal(100);
    panel = viewChild.required(ScrollPanel);
}

describe('ScrollPanel', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const panel: HTMLElement = fixture.nativeElement.querySelector('agl-scrollpanel');
        const content = panel.querySelector('div.p-scrollpanel-content') as HTMLElement;
        const bars = () => [...panel.querySelectorAll<HTMLElement>('div.p-scrollpanel-bar')];

        return { fixture, host: fixture.componentInstance, panel, content, bars, places: () => bars().map(({ style }) => [style.width || style.height, style.insetInlineStart || style.insetBlockStart]) };
    }

    it('has a bar where there is more than fits, as long as what is seen of it', async () => {
        const { fixture, host, content, bars, places } = await setup();

        await waitUntil(() => bars().length === 1, fixture);
        expect(places()).toEqual([['50%', '0%']]);
        expect(content.tabIndex).toBe(0);

        host.wide.set(800);
        host.tall.set(100);
        await fixture.whenStable();
        host.panel().refresh();
        await fixture.whenStable();
        expect(places()).toEqual([['25%', '0%']]);

        host.wide.set(100);
        await fixture.whenStable();
        host.panel().refresh();
        await fixture.whenStable();
        expect(bars()).toEqual([]);
        expect(content.hasAttribute('tabindex')).toBeFalse();
    });

    it('moves its bars with the content, from the right where text runs that way', async () => {
        const { fixture, content, bars, places } = await setup((host) => {
            host.dir.set('rtl');
            host.wide.set(400);
        });

        await waitUntil(() => bars().length === 2, fixture);
        content.scrollTo(-100, 200);
        await waitUntil(() => places()[1][1] === '50%', fixture);
        expect(places()).toEqual([
            ['50%', '25%'],
            ['50%', '50%']
        ]);
    });

    it('scrolls with the bar that is dragged', async () => {
        const { fixture, content, bars } = await setup();

        await waitUntil(() => bars().length === 1, fixture);
        const [bar] = bars();
        const { left, top } = bar.getBoundingClientRect();
        spyOn(bar, 'setPointerCapture');
        const pointer = (type: string, down: number) => bar.dispatchEvent(new PointerEvent(type, { clientX: left + 2, clientY: top + 2 + down }));

        pointer('pointermove', 20);
        expect(content.scrollTop).toBe(0);
        pointer('pointerdown', 0);
        pointer('pointermove', 50);
        expect(content.scrollTop).toBe(100);
        pointer('lostpointercapture', 50);
        pointer('pointermove', 0);
        expect(content.scrollTop).toBe(100);
    });

    it('is as high as its content up to the height it may have', async () => {
        const { fixture, host, panel, content } = await setup((host) => {
            host.height.set(undefined);
            host.maxHeight.set('150px');
            host.tall.set(80);
        });

        expect(panel.offsetHeight).toBe(80);
        host.tall.set(400);
        await fixture.whenStable();
        expect([panel.offsetHeight, content.clientHeight]).toEqual([150, 150]);
        host.panel().scrollTop(60);
        expect(content.scrollTop).toBe(60);
    });

    it('takes classes and attributes for its parts', async () => {
        const { fixture, panel, bars } = await setup();

        await waitUntil(() => bars().length === 1, fixture);
        expect([...panel.classList].sort()).toEqual(['mine', 'p-component', 'p-scrollpanel']);
        expect(panel.dataset['test']).toBe('root');
        expect(bars()[0].classList).toContain('my-bar');
        expect(bars()[0].getAttribute('aria-hidden')).toBe('true');
    });
});
