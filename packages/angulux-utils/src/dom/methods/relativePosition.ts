import isRTL from './isRTL';
import { keepOnScreen, measurePanel, putPanel } from './panel';

export default function relativePosition(element: HTMLElement, target: HTMLElement, gutter: boolean = true, fixedOrigin: 'top' | 'bottom' | undefined = undefined): void {
    if (element && target) {
        const measured = measurePanel(element, target);
        const { width, height, box } = measured;
        const rtl = isRTL(element);
        // It hangs from the side its field starts on.
        const aligned = rtl ? box.right - width : box.left;
        const moved = keepOnScreen(aligned, measured) - aligned;
        const over = !fixedOrigin && measured.under + height > measured.viewport;

        element.style.insetInlineStart = (rtl ? -moved : moved) + 'px';
        putPanel(element, over ? Math.max(-height, -box.top) : target.offsetHeight, over ? 'bottom' : (fixedOrigin ?? 'top'), gutter);
    }
}
