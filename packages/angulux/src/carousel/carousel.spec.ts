import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CarouselResponsiveOptions } from '@anguless/angulux/types/carousel';
import { waitUntil } from '../spec-helpers';
import { Carousel } from './carousel';

@Component({
    imports: [Carousel],
    template: `
        <div [dir]="dir()" style="width: 400px">
            <agl-carousel
                #carousel
                aria-label="Products"
                [value]="value()"
                [numVisible]="3"
                [numScroll]="scroll()"
                [page]="page()"
                [circular]="circular()"
                [responsiveOptions]="options()"
                [autoplayInterval]="interval()"
                [orientation]="orientation()"
                (onPage)="log.push($event.page)"
            >
                <ng-template #item let-item
                    ><a href="#">Item {{ item }}</a></ng-template
                >
            </agl-carousel>
        </div>
        <button type="button" class="stop" (click)="carousel.stopAutoplay()">Stop {{ carousel.isPlaying() }}</button>
    `
})
class Host {
    log: (number | undefined)[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    value = signal<number[] | undefined>([1, 2, 3, 4, 5, 6, 7, 8]);
    scroll = signal(3);
    page = signal(0);
    circular = signal(false);
    options = signal<CarouselResponsiveOptions[] | undefined>(undefined);
    interval = signal(0);
    orientation = signal<'horizontal' | 'vertical'>('horizontal');
}

describe('Carousel', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const all = (selector: string) => [...fixture.nativeElement.querySelectorAll(selector)] as HTMLElement[];
        const [previous, next] = [all('button[aria-label="Previous Page"]')[0], all('button[aria-label="Next Page"]')[0]];
        const dots = () => all('li button');
        const click = async (element: HTMLElement) => {
            element.click();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, all, previous, next, dots, click, shown: () => all('[role=group]:not([inert])').map((item) => item.textContent?.trim().slice(5)).join(' ') };
    }

    it('shows a page of items, and keeps the others out of reach', async () => {
        const { all, previous, next, dots, click, shown, host } = await setup();

        expect([all('agl-carousel')[0].getAttribute('role'), all('[role=group]').length, shown(), dots().length]).toEqual(['region', 8, '1 2 3', 3]);
        expect(all('[role=group]')[0].getAttribute('aria-label')).toBe('1');
        expect([previous, next].map((button) => button.getAttribute('aria-disabled'))).toEqual(['true', null]);
        await click(previous);
        expect(host.log).toEqual([]);
        await click(next);
        expect([shown(), host.log]).toEqual(['4 5 6', [1]]);
        await click(next);
        // The last page is full too.
        expect([shown(), next.getAttribute('aria-disabled')]).toEqual(['6 7 8', 'true']);
        await click(dots()[1]);
        expect([shown(), dots().map((dot) => dot.getAttribute('aria-current')), host.log]).toEqual(['4 5 6', [null, 'page', null], [1, 2, 1]]);
    });

    it('is one stop for Tab at its dots, with the arrows between them', async () => {
        const { dots } = await setup();
        const key = (key: string) => {
            document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

            return dots().indexOf(document.activeElement as HTMLElement);
        };

        expect(dots().map((dot) => dot.tabIndex)).toEqual([0, -1, -1]);
        dots()[0].focus();
        expect(['ArrowRight', 'End', 'ArrowRight', 'ArrowLeft', 'Home'].map(key)).toEqual([1, 2, 2, 1, 0]);
    });

    it('takes the page from the application, and stays on one that is there', async () => {
        const { fixture, host, shown, dots } = await setup((host) => host.page.set(2));

        expect(shown()).toBe('6 7 8');
        host.value.set([1, 2, 3, 4]);
        await fixture.whenStable();
        expect([shown(), dots().length]).toEqual(['2 3 4', 2]);
        host.value.set([1, 2]);
        await fixture.whenStable();
        expect([shown(), dots().length, host.log]).toEqual(['1 2', 0, []]);
        host.value.set(undefined);
        await fixture.whenStable();
        expect(shown()).toBe('');
    });

    it('goes round, over copies that nobody can reach', async () => {
        const { fixture, host, all, previous, next, click, shown } = await setup((host) => host.circular.set(true));
        const copies = () => all('[aria-hidden=true][inert]');

        expect([copies().map((copy) => copy.textContent?.trim().slice(5)).join(' '), shown()]).toEqual(['6 7 8 1 2 3', '1 2 3']);
        await click(previous);
        await waitUntil(() => shown() === '6 7 8', fixture);
        await click(next);
        await waitUntil(() => shown() === '1 2 3', fixture);
        // Faster than it moves.
        for (let time = 0; time < 4; time++) next.click();
        await waitUntil(() => shown() === '4 5 6', fixture);
        expect(host.log).toEqual([2, 0, 1, 2, 0, 1]);
    });

    it('takes the smallest width that fits, whatever the order, and leaves the list as it is', async () => {
        const options = [
            { breakpoint: '9000px', numVisible: 2, numScroll: 2 },
            { breakpoint: '1px', numVisible: 5, numScroll: 5 },
            { breakpoint: '8000px', numVisible: 1, numScroll: 1 }
        ];
        const { shown, dots } = await setup((host) => host.options.set(options));

        expect([shown(), dots().length, options[0].numVisible]).toEqual(['1', 8, 2]);
    });

    it('goes with a finger, the way the text goes', async () => {
        const { fixture, host, all, shown } = await setup();
        const list = all('[aria-live]')[0];
        const swipe = async (x: number, y = 0) => {
            const touch = (clientX: number, clientY: number) => new Touch({ identifier: 1, target: list, clientX, clientY, pageX: clientX, pageY: clientY });

            list.dispatchEvent(new TouchEvent('touchstart', { touches: [touch(200, 200)] }));
            list.dispatchEvent(new TouchEvent('touchend', { changedTouches: [touch(200 + x, 200 + y)] }));
            await fixture.whenStable();

            return shown();
        };

        expect(await swipe(-10)).toBe('1 2 3');
        expect(await swipe(-60, 90)).toBe('1 2 3');
        expect(await swipe(-60)).toBe('4 5 6');
        host.dir.set('rtl');
        await fixture.whenStable();
        expect(await swipe(-60)).toBe('1 2 3');
        host.orientation.set('vertical');
        await fixture.whenStable();
        expect(await swipe(0, -60)).toBe('4 5 6');
    });

    it('goes on by itself until somebody uses it', async () => {
        const { fixture, host, all, next, click } = await setup((host) => host.interval.set(20));
        const live = () => all('[aria-live]')[0].getAttribute('aria-live');

        expect(live()).toBe('off');
        await waitUntil(() => host.log.length >= 3, fixture);
        // From the last page to the first.
        expect(host.log.slice(0, 3)).toEqual([1, 2, 0]);
        next.focus();
        const paused = host.log.length;
        // As long as four pages take.
        let ticks = 0;
        const clock = setInterval(() => ticks++, 20);
        await waitUntil(() => ticks > 4, fixture);
        clearInterval(clock);
        expect(host.log.length).toBe(paused);
        await click(next);
        expect([live(), all('button.stop')[0].textContent]).toEqual(['polite', 'Stop false']);
    });
});
