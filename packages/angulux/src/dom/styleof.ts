/**
 * The style that somebody wrote, as an object: `width: 10rem` becomes `{ width: '10rem' }`.
 *
 * `style="width: 10rem"` reaches an input named `style` as a string, and NgStyle throws at one. NgStyle writes no
 * value that is `!important` either, so the mark is left out: a style of the element wins over a style sheet
 * without it. A value ends at its semicolon, unless that is in brackets, as in `url(data:image/png;base64,…)`.
 */
export function ɵstyleOf(style: string | object | null | undefined): { [klass: string]: unknown } | null | undefined {
    const object: { [klass: string]: unknown } = {};

    return typeof style === 'string' ? (style.replace(/([\w-]+)\s*:((?:\([^)]*\)|[^;(!])+)/g, (_, name, value) => (object[name] = value.trim())), object) : (style as { [klass: string]: unknown });
}
