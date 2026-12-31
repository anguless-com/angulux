/** Finds an item by the first letters of its name, as they are typed one after another. */
export class ɵTypeahead {
    private typed = '';

    private timer: ReturnType<typeof setTimeout> | undefined;

    find<T>(key: string, items: T[], active: T | null | undefined, name: (item: T) => string | undefined, locale?: string): T | undefined {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.clear(), 500);
        this.typed += key.toLocaleLowerCase(locale);

        const at = items.indexOf(active!);
        const find = (text: string, from: number) => [...items.slice(from), ...items].find((item) => name(item)?.toLocaleLowerCase(locale).startsWith(text));
        const [first, ...others] = this.typed;

        // The first letter goes on to the next item, and so does the same one again. Others narrow it down.
        return (others.length ? find(this.typed, Math.max(0, at)) : undefined) ?? (others.every((letter) => letter === first) ? find(first, at + 1) : undefined);
    }

    clear(): void {
        this.typed = '';
    }

    destroy(): void {
        clearTimeout(this.timer);
    }
}
