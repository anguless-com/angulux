const DECLARATION = /([\w-]+)\s*:\s*((?:"[^"]*"|'[^']*'|\([^)]*\)|[^;"'(])+)/g;

/**
 * The style that somebody wrote, as an object: `width: 10rem` becomes `{ width: '10rem' }`.
 *
 * For what goes through NgStyle, or is merged with another style. `style="width: 10rem"` reaches an input named
 * `style` as a string, and NgStyle throws at one. A binding to `[style]` takes both by itself. NgStyle writes
 * no value that is `!important`, so the mark is left out: a style of the element wins over a style sheet without it.
 */
export function ɵstyleOf(style: string | object | null | undefined): { [klass: string]: unknown } | null | undefined {
    if (typeof style !== 'string') return style as { [klass: string]: unknown } | null | undefined;

    return Object.fromEntries([...style.matchAll(DECLARATION)].map(([, name, value]) => [name, value.replace(/!\s*important/i, '').trim()]));
}
