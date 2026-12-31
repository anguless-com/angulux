const originalStyles = new WeakMap<HTMLElement, { display?: string; visibility?: string; maxHeight?: string; overflow?: string }>();

/** On an element that the server hid. That style reaches the browser with the HTML, and is not the element's own. */
const HIDDEN_BY_SERVER = 'data-p-ssr-hidden';

export function applyHiddenStyles(element: HTMLElement, strategy: 'display' | 'visibility', onServer?: boolean) {
    if (!element) return;

    if (!originalStyles.has(element)) {
        // Kept as the element's own, what the server wrote came back with every enter.
        const { display, visibility, maxHeight, overflow }: Partial<CSSStyleDeclaration> = element.hasAttribute(HIDDEN_BY_SERVER) ? {} : element.style;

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

    const original = originalStyles.get(element) ?? element.style;

    switch (strategy) {
        case 'display':
            element.style.display = original?.display || '';
            break;
        case 'visibility':
            element.style.visibility = original?.visibility || '';
            element.style.maxHeight = original?.maxHeight || '';
            element.style.overflow = original?.overflow || '';
            break;
    }

    originalStyles.delete(element);
}
