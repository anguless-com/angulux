/**
 * Says which of the options for smaller screens fits, now and each time that changes. The smallest
 * one that fits counts, in whatever order they are given. Returns what stops it.
 */
export function ɵwatchBreakpoints<T extends { breakpoint: string }>(window: Window, options: T[] | null | undefined, changed: (option: T | undefined) => void): () => void {
    const queries = [...(options ?? [])].sort((a, b) => parseFloat(a.breakpoint) - parseFloat(b.breakpoint)).map((option) => ({ option, query: window.matchMedia(`(max-width: ${option.breakpoint})`) }));
    const change = () => changed(queries.find(({ query }) => query.matches)?.option);

    queries.forEach(({ query }) => query.addEventListener('change', change));
    change();

    return () => queries.forEach(({ query }) => query.removeEventListener('change', change));
}
