/**
 * Reads the two generated payloads: the API sliced out of the corpus by `build-api.mjs`, and
 * the demo code extracted by `build-demos.mjs`. Nothing here derives anything — if a fact is
 * not in one of those files, the site does not know it.
 */

export interface ApiMember {
    /** What a caller writes in a template. */
    name: string;
    /** What the class calls it — the same as `name` unless the member is published under an alias. */
    field: string;
    type: string;
    description: string;
    group: string;
    default: string;
    /**
     * Whether a default was actually written down. Only 127 of 1205 inputs declare one, so the
     * common case is "nobody recorded it" — which is not the same as "there is no default", and
     * a blank cell says the second.
     */
    defaultDeclared: boolean;
    deprecated: string | null;
    signal?: boolean;
}

export interface ApiSlot {
    name: string;
    description?: string;
}

export interface ApiDeclaration {
    name: string;
    kind: string;
    selector: string;
    /** The base class whose inputs, outputs and slots this one also has. */
    extends: string | null;
    description: string;
    inputs: ApiMember[];
    outputs: ApiMember[];
    slots: ApiSlot[];
}

export interface ApiModule {
    name: string;
    entrypoint: string;
    description: string;
    /** What a reader imports. Empty when the module's exports are standalone, as `icons` is. */
    ngModules: string[];
    /** That import written out and coloured — composed by `build-api.mjs`, not by the page. */
    importLine: CodeLine[];
    /** The colours `importLine` indexes into. */
    palette: [string, string][];
    declarations: ApiDeclaration[];
}

export interface ApiIndexEntry {
    name: string;
    entrypoint: string;
    description: string;
    declarationCount: number;
    /** The classes this module declares — the lookup an `extends` name is resolved through. */
    declares: string[];
}

/**
 * One run of same-coloured characters. `c` indexes the payload's palette, or is -1 for text
 * in the default foreground — which is about half of it, and which renders with no element
 * around it at all.
 */
export interface CodeToken {
    t: string;
    c: number;
}

export type CodeLine = CodeToken[];

export interface Demo {
    module: string;
    /** The markup inside the demo's card, already tokenised. */
    template: CodeLine[];
    /** The whole demo file, already tokenised. */
    source: CodeLine[];
}

/**
 * A module's demos and the colours they use.
 *
 * Colouring happens at build time (`scripts/highlight.mjs` says why), so nothing here is a
 * highlighter — it is the output of one. Each entry is `[light, dark]`; which of the two is
 * used is decided in CSS, not here, so a prerendered page is already the right colour before
 * any JavaScript runs.
 */
export interface DemoPayload {
    palette: [string, string][];
    demos: Record<string, Demo>;
}

/** How a payload is fetched. One implementation per environment — see `useJsonReader`. */
export type JsonReader = (path: string) => Promise<unknown>;

const viaFetch: JsonReader = (path) =>
    fetch(path).then((response) => {
        if (!response.ok) {
            throw new Error(`${path}: ${response.status}`);
        }

        return response.json();
    });

let read: JsonReader = viaFetch;

/**
 * Replace how payloads are read. Prerendering is the only caller.
 *
 * `fetch('api/button.json')` resolves against the document's base URL, which exists in a
 * browser and does not exist while prerendering in Node: there is no origin, no server, and
 * nothing listening. Rather than teach the app about two worlds, the server entry hands it a
 * reader that goes to the generated files on disk — the same bytes the browser would have
 * downloaded, obtained the only way available where there is no network.
 */
export function useJsonReader(reader: JsonReader): void {
    read = reader;
    cache.clear();
}

// Cached per path: the nav and the page both want the index, and a reader clicking through
// modules should not re-download what has not changed between routes. During prerendering the
// same cache spans all 113 routes, so each payload is read from disk once.
const cache = new Map<string, Promise<unknown>>();

function loadJson<T>(path: string): Promise<T> {
    if (!cache.has(path)) {
        cache.set(path, read(path));
    }

    return cache.get(path) as Promise<T>;
}

export interface LibraryVersion {
    /** The last released version, from the git tag. Null when tags were unavailable at build time. */
    released: string | null;
    /** Commits since that tag touching the published package — work documented here but not yet installable. */
    unreleased: number;
}

export const loadVersion = () => loadJson<LibraryVersion>('version.json');

export const loadApiIndex = () => loadJson<ApiIndexEntry[]>('api/index.json');

export const loadApiModule = (name: string) => loadJson<ApiModule>(`api/${name}.json`);

/**
 * One file per module, for the reason the API payloads are split the same way: a reader who
 * opens `/button` should not download the demos of fifty other modules to see it.
 */
export const loadDemos = (module: string) => loadJson<DemoPayload>(`demos/${module}.json`);

/**
 * The guide pages' snippets, coloured at build time like everything else.
 *
 * ⚠️ Unlike a demo, these are written by hand rather than cut out of a component that ran, so
 * nothing guarantees they still compile. The guide says so where it matters and sends readers
 * to the module pages for code that is checked.
 */
export interface GuidePayload {
    palette: [string, string][];
    snippets: Record<string, CodeLine[]>;
}

export const loadGuide = () => loadJson<GuidePayload>('guide.json');

/**
 * What search reads, written by `build-search.mjs`: names only, by position (that script says
 * why). Fetched when search first opens, never by a page.
 */
export interface SearchIndex {
    /** [name, declares] */
    modules: [string, string[]][];
    /** [moduleIndex, name, 'c' for a component or 'd' for a directive, selector] */
    declarations: [number, string, 'c' | 'd', string][];
    /** [declarationIndex, 'i' for an input, 'o' for an output, 's' for a slot, name] */
    members: [number, 'i' | 'o' | 's', string][];
}

export const loadSearchIndex = () => loadJson<SearchIndex>('search.json');
