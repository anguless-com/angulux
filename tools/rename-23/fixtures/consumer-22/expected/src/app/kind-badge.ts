// Class names this component builds or tests at run time: the rename cannot see them, so it reports each.
export function paint(el: HTMLElement, kind: string): string | undefined {
    el.classList.add('p-' + kind);
    el.classList.add(`agl-tag-${kind}`);
    const own = [...el.classList].find((c) => c.startsWith('p-'));
    const anyAngulux = document.querySelector('[class^="p-"]');
    return /^p-button/.test(own ?? '') && anyAngulux ? own : undefined;
}
