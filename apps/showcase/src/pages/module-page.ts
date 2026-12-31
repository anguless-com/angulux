import { Component, Injector, PendingTasks, Type, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiModule, Demo, loadApiIndex, loadApiModule, loadDemos } from '../data';
import { ApiGroup, ApiTable, declarationAnchor } from '../components/api-table';
import { CodeBlock } from '../components/code-block';
import { DemoCode } from '../components/demo-code';
import { DemoHost } from '../components/demo-host';
import { Pager } from '../components/pager';
import { Toc, TocEntry } from '../components/toc';
import { DEMO_SECTIONS, DemoSection } from '../doc/registry';
import { moduleTitle } from '../nav';

interface LoadedSection {
    section: DemoSection;
    component: Type<unknown>;
    demo: Demo | undefined;
}

/**
 * One page per module. The API half always renders — it comes from the corpus, which covers
 * all 113 modules. The demo half renders whatever has been written so far.
 *
 * Splitting it this way is what makes inheriting demos incremental instead of all-or-nothing:
 * the site is complete and correct on day one about what the API *is*, and grows a demo at a
 * time about how to use it. A page with no demos says so, rather than looking finished.
 */
@Component({
    selector: 'agl-module-page',
    imports: [ApiTable, CodeBlock, DemoCode, DemoHost, Pager, Toc],
    template: `
        <div class="mx-auto flex w-full max-w-6xl gap-10 px-5 py-10 sm:px-8 lg:px-10">
            <article class="min-w-0 max-w-3xl flex-1">
                @if (notFound()) {
                    <h1 class="text-3xl font-semibold tracking-tight">{{ module() }}</h1>
                    <p class="mt-4 rounded-xl border border-caution bg-caution-soft px-4 py-3 text-sm text-caution">No module by that name is in the corpus.</p>
                } @else if (api(); as api) {
                    <header>
                        <div class="font-mono text-xs text-faint">{{ api.entrypoint }}</div>
                        <h1 class="mt-1 text-3xl font-semibold tracking-tight">{{ title() ?? api.name }}</h1>
                        @if (api.description) {
                            <p class="mt-2 text-[15px] text-muted">{{ api.description }}</p>
                        }
                        <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                            <span class="rounded-full border border-line px-2 py-0.5">{{ counted(api.declarations.length, 'declaration') }}</span>
                            @if (sections().length) {
                                <span class="rounded-full bg-brand-soft px-2 py-0.5 text-brand">{{ counted(sections().length, 'demo') }}</span>
                            }

                            <!-- The module's Markdown page: the API reference as an assistant reads it,
                                 published beside llms.txt. Copy fetches it only when pressed, so it
                                 costs nothing on load; the link is the way to it when the clipboard
                                 is refused. -->
                            <!-- min-h-7, not h-7: at 320px with WCAG text spacing the button's label takes two lines. -->
                            <span class="ml-auto flex items-center gap-1">
                                <button
                                    type="button"
                                    class="flex min-h-7 items-center gap-1.5 rounded-md border border-line px-2 hover:bg-surface hover:text-ink"
                                    (click)="copyMarkdown(api.name)"
                                >
                                    <i class="pi text-[11px]" [class.pi-copy]="markdown() !== 'copied'" [class.pi-check]="markdown() === 'copied'" aria-hidden="true"></i>
                                    {{ markdown() === 'copied' ? 'Copied' : markdown() === 'failed' ? 'Copy failed: open the file' : 'Copy as Markdown' }}
                                </button>
                                <a class="flex min-h-7 items-center rounded-md px-2 font-mono text-muted no-underline hover:bg-surface hover:text-ink" [href]="api.name + '.md'">{{ api.name }}.md</a>
                            </span>
                            <span class="sr-only" role="status">{{ markdown() === 'copied' ? 'Markdown copied' : markdown() === 'failed' ? 'Copying failed' : '' }}</span>
                        </div>
                    </header>

                    <!-- The import, with the name in it. Everything else on this page is unusable
                         without it, and a reader should not have to open a demo's Component tab to
                         find out what to write. -->
                    <div class="mt-6">
                        <agl-code-block [lines]="api.importLine" [palette]="api.palette" label="import" />
                    </div>

                    @if (sections().length) {
                        @for (loaded of sections(); track loaded.section.id) {
                            <section class="mt-12 scroll-mt-20" [id]="loaded.section.id">
                                <h2 class="text-xl font-semibold tracking-tight">{{ loaded.section.label }}</h2>
                                <p class="mb-4 mt-1 text-sm text-muted">{{ loaded.section.description }}</p>

                                <agl-demo-host [component]="loaded.component" />

                                @if (loaded.demo) {
                                    <agl-demo-code [demo]="loaded.demo" [palette]="palette()" />
                                } @else {
                                    <p class="rounded-b-xl border border-t-0 border-caution bg-caution-soft px-4 py-3 text-sm text-caution">
                                        Demo "{{ loaded.section.id }}" is registered but was not extracted — run the generate step.
                                    </p>
                                }
                            </section>
                        }
                    } @else {
                        <p class="mt-8 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
                            No demos for this module yet. The API reference below is complete: it comes from the corpus, which covers every module the library ships.
                        </p>
                    }

                    <section class="mt-14 scroll-mt-20" id="api">
                        <h2 class="text-xl font-semibold tracking-tight">API</h2>
                        <p class="mt-1 text-sm text-muted">Generated from the committed corpus, which <code class="code-chip">check:corpus</code> holds to the built library.</p>
                    </section>
                    <agl-api-table [groups]="groups()" />

                    <agl-pager [path]="'/' + api.name" />
                }
            </article>

            <aside class="hidden w-52 shrink-0 xl:block">
                <agl-toc [entries]="toc()" />
            </aside>
        </div>
    `
})
export class ModulePage {
    readonly module = input.required<string>();

    readonly api = signal<ApiModule | null>(null);

    readonly sections = signal<LoadedSection[]>([]);

    /** The colours this module's demo tokens index into, shipped alongside them. */
    readonly palette = signal<[string, string][]>([]);

    readonly notFound = signal(false);

    /** The class the module is named after, as the sidebar and the browser tab say it (nav.ts). */
    readonly title = computed(() => {
        const api = this.api();

        return api && moduleTitle({ name: api.name, declares: api.declarations.map((declaration) => declaration.name) });
    });

    /** The module's own declarations, each followed by the ancestors it inherits from. */
    readonly groups = signal<ApiGroup[]>([]);

    /**
     * Built from the same two lists the page renders from, so it cannot list a heading the
     * page does not have.
     *
     * Inherited declarations are anchored on the page but left OUT of this list. Nearly every
     * declaration extends `BaseComponent`, so including them turned the contents of `/table`
     * into twenty-five identical "↳ BaseComponent" lines with the six names a reader was
     * looking for buried between them. A table of contents that is mostly one repeated word
     * is worse than a shorter one.
     */
    readonly toc = computed<TocEntry[]>(() => {
        if (!this.api()) return [];

        const entries: TocEntry[] = this.sections().map((loaded) => ({ id: loaded.section.id, label: loaded.section.label }));

        entries.push({ id: 'api', label: 'API' });

        for (const group of this.groups()) {
            if (!group.inherited) {
                entries.push({ id: declarationAnchor(group), label: group.declaration.name, nested: true });
            }
        }

        return entries;
    });

    /**
     * "1 declaration", "0 declarations", "5 demos". The two nouns this page counts take a plain
     * -s, and a count of one is common here: most modules declare a single component, and
     * several have a single demo.
     */
    counted(count: number, noun: 'declaration' | 'demo'): string {
        return `${count} ${noun}${count === 1 ? '' : 's'}`;
    }

    /** What the Copy as Markdown button last did, shown for two seconds. */
    readonly markdown = signal<'idle' | 'copied' | 'failed'>('idle');

    private markdownTimer: ReturnType<typeof setTimeout> | undefined;

    /**
     * Put `<module>.md` on the clipboard.
     *
     * The text is handed to the clipboard as a promise, inside the click. Safari refuses a write
     * that starts after an await, so fetching first and writing afterwards would work in
     * Chromium and fail there. Where a `ClipboardItem` cannot take a promise, the plain write
     * after the fetch is tried instead.
     */
    copyMarkdown(name: string): void {
        const text = fetch(`${name}.md`).then((response) => {
            if (!response.ok) throw new Error(`${name}.md: ${response.status}`);

            return response.text();
        });
        const plain = () => text.then((markdown) => navigator.clipboard.writeText(markdown));
        const written =
            typeof ClipboardItem === 'function' && navigator.clipboard?.write
                ? navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((markdown) => new Blob([markdown], { type: 'text/plain' })) })]).catch(plain)
                : plain();

        written.then(
            () => this.showMarkdown('copied'),
            () => this.showMarkdown('failed')
        );
    }

    private showMarkdown(state: 'copied' | 'failed'): void {
        clearTimeout(this.markdownTimer);
        this.markdown.set(state);
        this.markdownTimer = setTimeout(() => this.markdown.set('idle'), 2000);
    }

    /** Captured here: an effect body is not an injection context. */
    private readonly pending = inject(PendingTasks);

    private readonly route = inject(ActivatedRoute);

    private readonly injector = inject(Injector);

    constructor() {
        effect(() => {
            const name = this.module();

            this.api.set(null);
            this.sections.set([]);
            this.notFound.set(false);

            this.pending.run(() => this.load(name));
        });
    }

    /**
     * Everything the page shows is gathered first and published in one step.
     *
     * It used to arrive in two: the API as soon as its payload was read, the demos a moment
     * later. The demos sit ABOVE the API, so the second step pushed a table the reader had
     * already started on off the bottom of the screen — measured as a layout shift of about
     * 0.35 on 38 of the 68 pages, where 0.25 is already "poor". It also defeated hydration:
     * a first render without the demos does not match the prerendered page, so Angular threw
     * the prerendered demos away and built them again.
     */
    private async load(name: string): Promise<void> {
        let api: ApiModule;
        let groups: ApiGroup[];

        try {
            api = await loadApiModule(name);
            groups = await this.resolveInheritance(api);
        } catch {
            if (this.module() === name) {
                this.notFound.set(true);
            }

            return;
        }

        const defined = DEMO_SECTIONS[name] ?? [];
        let palette: [string, string][] = [];
        let sections: LoadedSection[] = [];

        if (defined.length) {
            const [payload, components] = await Promise.all([loadDemos(name), Promise.all(defined.map((section) => section.load()))]);

            palette = payload.palette;
            sections = defined.map((section, index) => ({ section, component: components[index], demo: payload.demos[section.id] }));
        }

        // `name` was captured so a slow response for a module the reader has already navigated
        // away from cannot overwrite the page they are now looking at.
        if (this.module() !== name) {
            return;
        }

        this.palette.set(palette);
        this.groups.set(groups);
        this.sections.set(sections);
        this.api.set(api);

        // A link to a heading on this page (#api-DatePicker, which is where search sends an
        // input) arrives before the heading exists: the router looks for it when navigation
        // ends, and the page is still loading then. So the page scrolls to it itself, once it
        // has rendered. scrollIntoView honours the heading's scroll margin under the header.
        afterNextRender(
            () => {
                const fragment = this.route.snapshot.fragment;

                if (fragment && this.module() === name) document.getElementById(fragment)?.scrollIntoView();
            },
            { injector: this.injector }
        );
    }

    /**
     * Walk each declaration's `extends` chain and pull in what it publishes.
     *
     * The chain is followed rather than flattened into the corpus on purpose: `BaseComponent`
     * has 93 subclasses, and copying its members into every one would triple the payload and
     * lose the one fact a reader wants, which is where a member came from.
     *
     * A base with nothing to publish is skipped — `BaseModelHolder` declares no inputs, and a
     * heading over three empty tables tells a reader nothing except that the page is padded.
     */
    private async resolveInheritance(api: ApiModule): Promise<ApiGroup[]> {
        const index = await loadApiIndex();
        const home = new Map<string, string>();

        for (const entry of index) {
            for (const declared of entry.declares ?? []) home.set(declared, entry.name);
        }

        const groups: ApiGroup[] = [];

        for (const declaration of api.declarations) {
            groups.push({ declaration, inherited: false });

            const seen = new Set<string>([declaration.name]);
            let parent = declaration.extends;

            while (parent && !seen.has(parent)) {
                seen.add(parent);

                const module = home.get(parent);

                if (!module) break;

                const ancestor = (await loadApiModule(module)).declarations.find((d) => d.name === parent);

                if (!ancestor) break;

                if (ancestor.inputs.length || ancestor.outputs.length || ancestor.slots.length) {
                    groups.push({ declaration: ancestor, inherited: true, owner: declaration.name });
                }

                parent = ancestor.extends;
            }
        }

        return groups;
    }
}
