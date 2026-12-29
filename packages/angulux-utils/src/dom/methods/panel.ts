import getCSSVariableByRegex from './getCSSVariableByRegex';
import getHiddenElementDimensions from './getHiddenElementDimensions';
import getViewport from './getViewport';
import getWindowScrollLeft from './getWindowScrollLeft';
import getWindowScrollTop from './getWindowScrollTop';
import isTouchDevice from './isTouchDevice';

/** The panels that scroll on their own, for want of a screen as tall as they are, by the element that is placed. */
const SCROLLING = new WeakMap<HTMLElement, HTMLElement>();

/** The box that is drawn as the panel: what is placed can be a box around it, which would cut off its border and shadow. */
function drawnBox(element: HTMLElement): HTMLElement {
    const { backgroundColor, borderTopWidth } = getComputedStyle(element);
    const plain = /^transparent$|^rgba.*, 0\)$|\/ 0\)$/.test(backgroundColor) && !parseFloat(borderTopWidth);

    return plain && element.childElementCount === 1 ? drawnBox(element.firstElementChild as HTMLElement) : element;
}

/**
 * A panel taller than the screen takes what the screen has, less 8px on both sides, and scrolls. Its end was
 * out of reach: a scroll of the page moves the panel along or closes it. For the same reason a scroll that
 * gets to its end stops there. One that says it shows what is outside of it (`overflow-y: visible`) is left alone.
 */
function fitHeight(element: HTMLElement, viewport: number): void {
    if (element.style.overflowY === 'visible') return;

    const scrolls = SCROLLING.get(element);
    const hidden = scrolls ? scrolls.scrollHeight - scrolls.clientHeight : 0;
    const tall = element.offsetHeight + hidden > viewport;

    if (tall === !!scrolls) return;

    const box = scrolls ?? drawnBox(element);
    const limit = (less: number) => (box.style.maxHeight = tall ? `calc(100dvh - ${less}px)` : '');

    if (tall) SCROLLING.set(element, box);
    else SCROLLING.delete(element);

    box.style.overflowY = tall ? 'auto' : '';
    box.style.overscrollBehavior = tall ? 'contain' : '';
    limit(16);

    // Its padding and border come on top of that where the page has no `box-sizing: border-box`.
    const more = element.offsetHeight - (viewport - 16);
    if (more > 1) limit(16 + more);
}

/**
 * The size of a floating panel, where what it opens beside is, and the size of the screen.
 *
 * On a phone Chrome counts what sticks out: with a panel 35px over the edge a screen of 320 by 800 reads
 * 355 by 888, so the panel reads as one that fits, and right to left the page itself moves. The panel is out
 * of the page (`fixed`) while that is read. Only then: a box around the field that is scrolled into the room
 * the panel gives it moves back when the panel is out, and a panel closes on a scroll.
 */
export function measurePanel(element: HTMLElement, target: HTMLElement) {
    const { position } = element.style;
    const screen = document.documentElement.clientWidth;

    if (isTouchDevice() && window.innerWidth > screen) element.style.position = 'fixed';

    const box = target.getBoundingClientRect();
    const measured = { box, under: box.top + target.offsetHeight, screen, viewport: getViewport().height, scrollTop: getWindowScrollTop(), scrollLeft: getWindowScrollLeft() };

    element.style.position = position;
    fitHeight(element, measured.viewport);

    const { width, height } = element.offsetParent ? { width: element.offsetWidth, height: element.offsetHeight } : getHiddenElementDimensions(element);

    return { ...measured, width, height };
}

/**
 * Where the left edge of a panel goes on the screen: where it was asked to be, moved only as far as it takes
 * for the panel to be whole and 8px from both edges. A field that is nearer an edge takes its panel along, so
 * the two stay in line. A panel with no room for that stands in the middle.
 */
export function keepOnScreen(left: number, { width, box, screen }: ReturnType<typeof measurePanel>): number {
    const margin = (room: number) => Math.max(0, Math.min(8, room));
    const start = margin(box.left);
    const end = screen - margin(screen - box.right);

    return width > end - start ? Math.max(0, (screen - width) / 2) : Math.min(Math.max(left, start), end - width);
}

/**
 * Where the top edge of a panel goes on the screen: under what it opens beside, or over it where only that
 * has the room. Where neither has, it opens on the side with more of it and moves over its field as far as it
 * takes to be whole and 8px from the edge.
 *
 * Its margin counts as room it needs: that is where the arrow of a popover is.
 */
export function standOnScreen(element: HTMLElement, { height, box, under, viewport }: ReturnType<typeof measurePanel>): { top: number; over: boolean; moved: boolean } {
    const margin = Math.abs(parseFloat(getComputedStyle(element).marginTop)) || 2;
    const roomOver = box.top - margin;
    const roomUnder = viewport - under - margin;
    const over = height > roomUnder && roomOver > roomUnder;
    const moved = height > (over ? roomOver : roomUnder);
    const edge = Math.max(0, Math.min(8, (viewport - height) / 2));

    return { top: moved ? (over ? edge : Math.max(0, viewport - height - edge)) : over ? box.top - height : under, over, moved };
}

/** Puts a panel `top` pixels down. The gutter is what is between it and its field, so one that is over its field has none. */
export function putPanel(element: HTMLElement, top: number, { over, moved }: { over: boolean; moved: boolean }, gutter: boolean): void {
    element.style.top = top + 'px';
    element.style.transformOrigin = over ? 'bottom' : 'top';

    if (moved) element.style.marginTop = '0';
    else if (gutter) {
        const value = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

        element.style.marginTop = over ? `calc(${value ?? '2px'} * -1)` : (value ?? '');
    }
}
