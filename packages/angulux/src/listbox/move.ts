/** Where a button moves what is chosen: one place on, or to an end. */
export type ɵMove = 'up' | 'top' | 'down' | 'bottom';

/**
 * Puts what is chosen in another place, and gives the new order.
 *
 * Only what is seen moves. One place on is one among the items that are seen, and those that a filter hides keep their
 * places. Items that are chosen side by side stay together, also when they come to an end.
 */
export function ɵmoveItems<T>(items: readonly T[], seen: readonly T[], isChosen: (item: T) => boolean, to: ɵMove): T[] {
    let last = -1;
    // In their order, so that a text that is there twice is told apart.
    const places = seen.map((item) => (last = items.indexOf(item, last + 1)));
    const chosen = places.filter((place) => isChosen(items[place]));

    if (to === 'top' || to === 'bottom') {
        const others = items.filter((_, place) => !chosen.includes(place));
        const moved = chosen.map((place) => items[place]);

        return to === 'top' ? [...moved, ...others] : [...others, ...moved];
    }

    const order = to === 'up' ? [...places] : [...places].reverse();

    order.forEach((place, at) => {
        if (at && chosen.includes(place) && !chosen.includes(order[at - 1])) [order[at - 1], order[at]] = [place, order[at - 1]];
    });
    if (to === 'down') order.reverse();

    const moved = [...items];

    places.forEach((place, at) => moved.splice(place, 1, items[order[at]]));

    return moved;
}

/** Changes an array of the application in its place, for one that does not listen. One that is frozen stays as it is. */
export function ɵwriteItems<T>(array: T[] | null | undefined, items: readonly T[]): void {
    if (!array || Object.isFrozen(array)) return;
    array.length = 0;
    items.forEach((item) => array.push(item));
}

/** Width of a screen on which lists are under one another, and their buttons in rows. The style sheets have it too. */
export const ɵPHONE = '40rem';
