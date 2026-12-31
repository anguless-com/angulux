/**
 * Calls back once the pointer that came over an element moves on it: to be used in `pointerover` or `pointerenter`.
 *
 * A list that opens, or scrolls, under a mouse at rest is entered too, and must not take the mark from the
 * keyboard. Safari then even sends a `pointermove`, of no distance. To listen for `pointermove` in a template
 * instead would check the component again on every move. A finger has no hover: it is over an item only on
 * its way to press it.
 */
export function ɵwhenPointerMoves({ target, pointerType }: PointerEvent, moved: () => void): void {
    if (pointerType === 'touch' || !target) return;

    const stop = () => {
        target.removeEventListener('pointermove', move);
        target.removeEventListener('pointerleave', stop);
    };
    const move = (event: Event) => {
        const { isTrusted, pointerType, movementX, movementY } = event as PointerEvent;

        if (isTrusted && pointerType === 'mouse' && !movementX && !movementY) return;
        stop();
        moved();
    };

    target.addEventListener('pointermove', move);
    target.addEventListener('pointerleave', stop);
}
