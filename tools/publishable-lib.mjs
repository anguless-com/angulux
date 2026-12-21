/**
 * The pure halves of two check-publishable rules: what a manifest may say about PrimeNG, and
 * whether the `ng update` migration a package names is in its tarball (`ngUpdateProblems`).
 *
 * The brand rule:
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

/** A path the factory loads, relative to it: `require('../x')` or `import('../x')`. */
const LOADS = /\b(?:require|import)\(\s*'(\.{1,2}\/[^']+)'\s*\)/g;

/** `dir/../x` → `x`, for paths inside the tarball. */
function normalise(path) {
    const parts = [];
    for (const part of path.split('/')) {
        if (part === '..') parts.pop();
        else if (part !== '.' && part !== '') parts.push(part);
    }
    return parts.join('/');
}

/**
 * Every problem of a package's `ng update` migration, read off the tarball: the collection
 * `ng-update.migrations` names, each factory it names, every file a factory loads by a relative
 * path, and a `packageGroup` an install can resolve. `entries` are the tarball's paths
 * (`package/...`); `read(path)` returns the text of one. `required` is for a package that must
 * carry a migration. Empty when clean.
 */
export function ngUpdateProblems(pkg, entries, read, { required = false } = {}) {
    const field = pkg['ng-update'];
    if (!field) return required ? ['no ng-update field: `ng update` would move the version and run no migration'] : [];

    const problems = [];
    const has = (path) => entries.includes(`package/${path}`);
    const group = field.packageGroup;
    if (Array.isArray(group)) {
        problems.push("ng-update.packageGroup is an array: the CLI moves every member to this package's version");
    } else {
        for (const [name, range] of Object.entries(group ?? {})) {
            if (typeof range !== 'string' || !range || /^(workspace|catalog):/.test(range)) problems.push(`ng-update.packageGroup.${name} = "${range}": not a range an install can resolve`);
        }
    }

    const collection = normalise(String(field.migrations ?? ''));
    if (!has(collection)) return [...problems, `ng-update.migrations names ${collection || 'nothing'}, which is NOT in the tarball`];

    const dir = collection.split('/').slice(0, -1).join('/');
    const schematics = JSON.parse(read(`package/${collection}`)).schematics ?? {};
    for (const [id, schematic] of Object.entries(schematics)) {
        const factory = normalise(`${dir}/${String(schematic.factory ?? '').split('#')[0]}`);
        if (!has(factory)) {
            problems.push(`migration ${id}: its factory ${factory} is NOT in the tarball`);
            continue;
        }
        const factoryDir = factory.split('/').slice(0, -1).join('/');
        for (const [, relative] of read(`package/${factory}`).matchAll(LOADS)) {
            const loaded = normalise(`${factoryDir}/${relative}`);
            if (!has(loaded)) problems.push(`migration ${id}: ${factory} loads ${relative}, and ${loaded} is NOT in the tarball`);
        }
    }
    return problems;
}
