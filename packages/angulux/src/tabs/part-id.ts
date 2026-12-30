/** The id of a tab or of its panel. A value may be any text, and an id with a space in it is two ids to `aria-controls`. */
export function partId(tabs: string, part: 'tab' | 'tabpanel', value: string | number | undefined): string {
    return `${tabs}_${part}_${String(value).replace(/\s/g, (space) => '_' + space.charCodeAt(0).toString(16))}`;
}
