import type Quill from 'quill';

/** What stands in a line of text, and so does not end it. */
const INLINE = /^\/?(a|b|code|em|i|img|s|span|strong|sub|sup|u)$/i;

/** An element that is a line of its own, with nothing in it. */
const EMPTY_LINE = /<(p|h[1-6]|li|blockquote)(\s[^>]*)?><\/\1>/g;

/** A space that ends a line: before the end of one, or before a list in it. */
const LAST_SPACE = / (?=<(\/(p|h[1-6]|li|blockquote|td)|[ou]l)>)/g;

/**
 * The text of an editor as HTML, which a form can keep and the editor can read again.
 *
 * It is what Quill exports, with three things put right:
 * - A video and a formula are written by Quill with their address as it is, so one with a quote in it is markup of its
 *   own (CVE-2025-15056), and a video comes back as a link. Here they are the elements that the editor shows, written by
 *   the browser, and come back as what they were.
 * - Quill writes every space as `&nbsp;`, and a text without spaces never goes on to the next line. Those that have to be
 *   are left: at the start and the end of a line, and after another space.
 * - An empty line has no height outside the editor, unless there is a `<br>` in it.
 */
export function htmlOf(quill: Quill): string {
    const embeds = quill.scroll.descendants((blot) => /^(video|formula)$/.test(blot.statics.blotName)) as unknown as { domNode: HTMLElement; html: () => string; value: () => Record<string, unknown> }[];

    for (const embed of embeds) {
        const [value] = Object.values(embed.value());

        // A format of the application under the same name writes its own.
        if ([`<a href="${value}">${value}</a>`, `<span>${value}</span>`].includes(embed.html())) {
            embed.html = () => {
                const copy = embed.domNode.cloneNode(false) as HTMLElement;

                copy.textContent = copy.dataset['value'] ?? '';

                return copy.outerHTML;
            };
        }
    }

    let gap = true;

    return quill
        .getSemanticHTML()
        .replace(/<(\/?[a-z]+\d?)(?:"[^"]*"|[^">])*>|&nbsp;|[^<&]+|&/gi, (part, tag?: string) => {
            if (part === '&nbsp;') {
                gap = !gap;

                return gap ? ' ' : part;
            }

            if (!tag || !INLINE.test(tag)) gap = !!tag;

            return part;
        })
        .replace(LAST_SPACE, '&nbsp;')
        .replace(EMPTY_LINE, '<$1$2><br></$1>');
}
