import isRTL from './isRTL';
import { keepOnScreen, measurePanel, putPanel, standOnScreen } from './panel';

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element && target) {
        const measured = measurePanel(element, target);
        const { width, box, under } = measured;
        const rtl = isRTL(element);
        // It hangs from the side its field starts on.
        const aligned = rtl ? box.right - width : box.left;
        const moved = keepOnScreen(aligned, measured) - aligned;
        const place = fixedOrigin ? { top: under, over: fixedOrigin === 'bottom', moved: false } : standOnScreen(element, measured);

        element.style.insetInlineStart = (rtl ? -moved : moved) + 'px';
        putPanel(element, place.top - box.top, place, gutter);
    }
}
