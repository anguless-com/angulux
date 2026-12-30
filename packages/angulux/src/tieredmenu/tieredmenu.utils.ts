import { calculateScrollbarWidth, getHiddenElementOuterHeight, getHiddenElementOuterWidth, getOffset, getOuterHeight, getOuterWidth, getViewport, isRTL } from '@anguless/angulux-utils';

/**
 * Places a TieredMenu submenu beside its item: after it, or before it when there is no room after.
 * Right to left, after is on the left. The upstream helper, `nestedPosition` in angulux-utils,
 * measured the room on the right in any page, so right to left a menu near the right edge, where
 * such a page starts, opened its submenus to the right and off the screen. This is that helper,
 * with the room measured on the side a submenu opens towards.
 *
 * One with no room under its item opens upwards, and where that is not enough either it moves down
 * until it is whole: on a low screen its first items were above the edge. Returns whether it is
 * taller than the screen.
 */
export function nestedPosition(element: HTMLElement, level: number): boolean {
    const parentItem = element.parentElement;
    const viewport = getViewport();
    const viewportWidth = viewport.width - calculateScrollbarWidth();
    const sublistWidth = element.offsetParent ? element.offsetWidth : getHiddenElementOuterWidth(element);
    const sublistHeight = element.offsetParent ? element.offsetHeight : getHiddenElementOuterHeight(element);
    const itemOuterWidth = getOuterWidth(parentItem?.children?.[0]);
    const itemOuterHeight = getOuterHeight(parentItem?.children?.[0] as HTMLElement);
    const offsetLeft = getOffset(parentItem).left as number;
    // How far the item is from the edge its submenus open away from.
    const start = isRTL(element) ? viewportWidth - offsetLeft - itemOuterWidth : offsetLeft;
    let inlineStart = '100%';

    if (start + itemOuterWidth + sublistWidth > viewportWidth) {
        if (start >= sublistWidth) inlineStart = '-100%';
        // For too small screens.
        else if (level % 2 === 1) inlineStart = start ? '-' + start + 'px' : '100%';
        else inlineStart = viewportWidth - sublistWidth + 'px';
    }

    const itemTop = parentItem?.getBoundingClientRect().top ?? 0;
    let top = element.getBoundingClientRect().top + itemOuterHeight + sublistHeight > viewport.height ? itemOuterHeight - sublistHeight : 0;

    if (itemTop + top < 0) top = Math.min(0, Math.max(8, viewport.height - sublistHeight - 8) - itemTop);

    element.style.top = top + 'px';
    element.style.insetInlineStart = inlineStart;

    return sublistHeight > viewport.height;
}
