import isRTL from './isRTL';
import { keepOnScreen, measurePanel, putPanel, standOnScreen } from './panel';

/**
 * `target` is guarded alongside `element`, not just documented as required. Callers reach
 * this with a missing target through ordinary use — an overlay whose anchor was captured
 * from `event.currentTarget`, which the DOM clears the moment dispatch ends — and the three
 * dereferences below turn that into a TypeError that takes down the host application. A
 * mispositioned overlay is a visual defect; a thrown TypeError is an outage.
 */
export default function absolutePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true): void {
    if (element && target) {
        const measured = measurePanel(element, target);
        const { width, box, scrollTop } = measured;
        // In line with the target, with its other side where the panel would not fit on the screen.
        const aligned = box.left + width > measured.screen ? box.right - width : box.left;
        const place = standOnScreen(element, measured);

        element.style[isRTL(element) ? 'insetInlineEnd' : 'insetInlineStart'] = keepOnScreen(aligned, measured) + measured.scrollLeft + 'px';
        putPanel(element, scrollTop + place.top, place, gutter);
    }
}
