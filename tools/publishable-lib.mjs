/**
 * The pure half of check-publishable's brand rule: what a manifest may say about PrimeNG.
 *
 * A package the library ships under the angulux name carries no keyword that names a PrimeTek
 * product and does not name PrimeTek as its author. npm search and the package page read both
 * from the manifest, so `primeng-fork` listed angulux as a PrimeNG package and the fork
 * packages read as PrimeTek's own. The copyright stays where MIT requires it, in LICENSE; this
 * rule never looks there.
 *
 * Two tools are let off the keyword half: angulux-license-guard and angulux-migrate are for
 * people who use PrimeNG, PrimeVue or PrimeReact, and those words are how they find them.
 * Neither may name PrimeTek as author.
 *
 * No fs, no process, no exit.
 */

const NAMES_PRIME = /prime/i;
const NAMES_PRIMETEK = /primetek/i;

/** The author's name, whether `author` is a string ("Name <email> (url)") or an object. */
function authorName(author) {
    if (typeof author === 'string') return author;
    if (author && typeof author === 'object' && typeof author.name === 'string') return author.name;
    return '';
}

/**
 * Every brand problem of one manifest, as sentences for the gate's report. Empty when clean.
 *
 * `keywordsMayNamePrime` is for the two tools above and nothing else.
 */
export function brandProblems(pkg, { keywordsMayNamePrime = false } = {}) {
    const problems = [];

    if (!keywordsMayNamePrime) {
        for (const keyword of Array.isArray(pkg.keywords) ? pkg.keywords : []) {
            if (typeof keyword === 'string' && NAMES_PRIME.test(keyword)) {
                problems.push(`keyword "${keyword}" names PrimeNG: npm search lists the package under it`);
            }
        }
    }

    const author = authorName(pkg.author);
    if (NAMES_PRIMETEK.test(author)) {
        problems.push(`author is "${author}": the copyright stays in LICENSE, the package is published by Anguless`);
    }

    return problems;
}
