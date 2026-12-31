import { calculateScrollbarWidth, getHiddenElementOuterHeight, getHiddenElementOuterWidth, getOffset, getOuterWidth, getViewport, isRTL } from '@anguless/angulux-utils';

/**
 * Places a submenu of a menu beside its item: after it, or before it when there is no room after.
 * Right to left, after is on the left. Returns whether the submenu is taller than the screen.
 *
 * The upstream helper, `nestedPosition` in angulux-utils, measured the room on the right in any page,
 * so right to left a menu near the right edge, where such a page starts, opened its submenus to the
 * right and off the screen. And it took the parent of the list for the item, which is the element
 * around the list: it measured the submenu itself. So one low on the screen went on below it, and one
 * wider than its item, opened before it, covered the menu.
 */
export function ɵnestedPosition(element: HTMLElement, level: number): boolean {
    const item = element.closest('li') as HTMLElement;
    const { width, height } = getViewport();
    const viewportWidth = width - calculateScrollbarWidth();
    const sublistWidth = element.offsetParent ? element.offsetWidth : getHiddenElementOuterWidth(element);
    const sublistHeight = element.offsetParent ? element.offsetHeight : getHiddenElementOuterHeight(element);
    const itemWidth = getOuterWidth(item);
    const offsetLeft = getOffset(item).left as number;
    // How far the item is from the edge its submenus open away from.
    const start = isRTL(element) ? viewportWidth - offsetLeft - itemWidth : offsetLeft;
    let inlineStart = '100%';

    if (start + itemWidth + sublistWidth > viewportWidth) {
        if (start >= sublistWidth) inlineStart = -sublistWidth + 'px';
        // For too small screens.
        else if (level % 2 === 1) inlineStart = start ? '-' + start + 'px' : '100%';
        else inlineStart = viewportWidth - sublistWidth + 'px';
    }

    // In line with its item, or as far up as it takes to be whole and 8px from the edge of the screen.
    element.style.top = Math.min(0, Math.max(8, height - sublistHeight - 8) - item.getBoundingClientRect().top) + 'px';
    element.style.insetInlineStart = inlineStart;

    return sublistHeight > height;
}
