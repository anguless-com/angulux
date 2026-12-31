const originalStyles = new WeakMap<HTMLElement, { display?: string; visibility?: string; maxHeight?: string; overflow?: string }>();

/** On an element that the server hid. That style reaches the browser with the HTML, and is not the element's own. */
const HIDDEN_BY_SERVER = 'data-p-ssr-hidden';

/** The style an element came with, without what the server wrote to hide it: kept, that came back with every enter. */
const ownStyle = (element: HTMLElement): Partial<CSSStyleDeclaration> => (element.hasAttribute(HIDDEN_BY_SERVER) ? {} : element.style);

export function applyHiddenStyles(element: HTMLElement, strategy: 'display' | 'visibility', onServer?: boolean) {
    if (!element) return;

    if (!originalStyles.has(element)) {
        const { display, visibility, maxHeight, overflow } = ownStyle(element);

        originalStyles.set(element, { display, visibility, maxHeight, overflow });
    }

    element.toggleAttribute(HIDDEN_BY_SERVER, !!onServer);

    switch (strategy) {
        case 'display':
            element.style.display = 'none';
            break;
        case 'visibility':
            element.style.visibility = 'hidden';
            element.style.maxHeight = '0';
            element.style.overflow = 'hidden';
            break;
    }
}

export function resetStyles(element: HTMLElement, strategy: 'display' | 'visibility') {
    if (!element) return;

    const original = originalStyles.get(element) ?? ownStyle(element);

    element.removeAttribute(HIDDEN_BY_SERVER);

    if (strategy === 'display') {
        element.style.display = original.display || '';
    } else {
        element.style.visibility = original.visibility || '';
        element.style.maxHeight = original.maxHeight || '';
        element.style.overflow = original.overflow || '';
    }

    originalStyles.delete(element);
}
