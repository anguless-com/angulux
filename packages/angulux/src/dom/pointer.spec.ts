import { ɵwhenPointerMoves } from './pointer';

describe('whenPointerMoves', () => {
    let element: HTMLElement;
    let moved: jasmine.Spy;
    const send = (type: string, pointerType = 'mouse') => element.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true }));

    beforeEach(() => {
        element = document.createElement('div');
        moved = jasmine.createSpy('moved');
        element.addEventListener('pointerover', (event) => ɵwhenPointerMoves(event, moved));
    });

    it('waits for the first move, and calls back once', () => {
        send('pointerover');
        expect(moved).not.toHaveBeenCalled();

        send('pointermove');
        send('pointermove');
        expect(moved).toHaveBeenCalledTimes(1);
    });

    it('waits no longer when the pointer leaves, as when the list scrolls on', () => {
        send('pointerover');
        send('pointerleave');
        send('pointermove');
        expect(moved).not.toHaveBeenCalled();
    });

    it('is not for a finger', () => {
        send('pointerover', 'touch');
        send('pointermove', 'touch');
        expect(moved).not.toHaveBeenCalled();
    });
});
