import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { waitUntil } from '../spec-helpers';
import { AnimateOnScroll } from './animateonscroll';

@Component({
    imports: [AnimateOnScroll],
    styles: `
        @keyframes spec-in {
            from {
                opacity: 0;
            }
        }
        @keyframes spec-out {
            to {
                opacity: 0;
            }
        }
        .come {
            animation: spec-in 30ms;
        }
        .go {
            animation: spec-out 30ms;
        }
    `,
    template: `
        <div #box class="box" style="height: 200px; width: 200px; overflow: auto">
            <div style="height: 400px"></div>
            <div class="item" aglAnimateOnScroll enterClass="come" [leaveClass]="leave()" [once]="once()" [root]="box" [style.height.px]="height()">Here</div>
            <div style="height: 400px"></div>
        </div>
    `
})
class Host {
    leave = signal<string | undefined>('go');
    once = signal(false);
    height = signal(100);
}

describe('AnimateOnScroll', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const box: HTMLElement = fixture.nativeElement.querySelector('.box');
        const item: HTMLElement = fixture.nativeElement.querySelector('.item');
        const played: string[] = [];
        item.addEventListener('animationstart', ({ animationName }) => played.push(animationName.includes('spec-in') ? 'in' : 'out'));
        /** Scrolls, and waits for so many animations to have begun and for the last one to be over. */
        const scroll = async (top: number, times: number) => {
            box.scrollTop = top;
            await waitUntil(() => played.length === times && !/come|go/.test(item.className), fixture);
        };
        const hidden = () => item.style.opacity === '0';

        return { fixture, box, item, played, scroll, hidden };
    }

    it('is not seen before it comes into sight, and comes with its animation', async () => {
        const { played, scroll, hidden } = await setup();

        expect(hidden()).toBeTrue();
        await scroll(300, 1);
        expect(played).toEqual(['in']);
        expect(hidden()).toBeFalse();
    });

    it('goes with the other animation at the lower edge, and comes again', async () => {
        const { played, scroll, hidden } = await setup();

        await scroll(300, 1);
        await scroll(230, 2);
        expect(played).toEqual(['in', 'out']);
        expect(hidden()).toBeTrue();
        await scroll(300, 3);
        expect(played).toEqual(['in', 'out', 'in']);
        expect(hidden()).toBeFalse();
    });

    it('stays as it is over the upper edge', async () => {
        const { fixture, box, played, scroll, hidden } = await setup();

        await scroll(300, 1);
        await scroll(700, 1);
        await scroll(400, 1);
        await waitUntil(() => box.scrollTop === 400, fixture);
        expect(played).toEqual(['in']);
        expect(hidden()).toBeFalse();
    });

    it('plays only the first time where that is asked for', async () => {
        const { played, scroll, hidden } = await setup((host) => host.once.set(true));

        await scroll(300, 1);
        await scroll(0, 1);
        await scroll(300, 1);
        expect(played).toEqual(['in']);
        expect(hidden()).toBeFalse();
    });

    it('comes also when it is so tall that never half of it is in sight', async () => {
        const { played, scroll, hidden } = await setup((host) => host.height.set(2000));

        await scroll(500, 1);
        expect(played).toEqual(['in']);
        expect(hidden()).toBeFalse();
    });
});
