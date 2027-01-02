import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, PendingTasks, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ApiIndexEntry, LibraryVersion, loadApiIndex, loadVersion } from './data';
import { DEMO_SECTIONS } from './doc/registry';
import { GUIDE_PAGES, moduleTitle, navSections } from './nav';
import { SearchDialog } from './search/search-dialog';
import { ColorSchemeToggle } from './theme';

/**
 * The shell: a header, a filterable module list, and the routed page.
 *
 * Its nav is built from the corpus index, not from a hand-kept list — so a module cannot be
 * in the library and missing from the site, which is the failure a hand-kept nav produces
 * every time and never announces.
 *
 * The filter is not decoration. Sixty-four entries is past the point where a reader scans a
 * list, and the site has no search index; narrowing by name is the honest version of the
 * feature, and the placeholder says so rather than implying full-text search.
 */
@Component({
    selector: 'agl-showcase-root',
    imports: [RouterLink, RouterLinkActive, RouterOutlet, SearchDialog],
    host: {
        '(document:keydown)': 'onKeydown($event)'
    },
    template: `
        <!-- FIRST focusable element in the document, and it has to stay first. The nav lists 66
             links; without this a keyboard user pressed Tab about seventy times before reaching
             the page they had just navigated to. Hidden until focused, then it is a real button
             sitting over the header. -->
        <a
            href="#content"
            (click)="skipToContent($event)"
            class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
        >
            Skip to content
        </a>

        <header class="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
            <div class="mx-auto flex h-14 max-w-[100rem] items-center gap-3 px-4 lg:px-6">
                <button
                    type="button"
                    class="-ml-1 grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink lg:hidden"
                    [attr.aria-expanded]="navOpen()"
                    aria-controls="agl-nav"
                    aria-label="Toggle navigation"
                    (click)="navOpen.set(!navOpen())"
                >
                    <i class="pi" [class.pi-bars]="!navOpen()" [class.pi-times]="navOpen()" aria-hidden="true"></i>
                </button>

                <a routerLink="/" class="flex items-center gap-2.5 text-ink no-underline">
                    <svg viewBox="0 0 24 24" class="size-6 shrink-0" aria-hidden="true">
                        <path d="M12 2 3 6v8c0 4 3.6 6.9 9 8 5.4-1.1 9-4 9-8V6Z" fill="none" stroke="currentColor" stroke-width="1.6" class="text-brand" />
                        <path d="m8.4 15.5 3.6-8 3.6 8M9.9 13h4.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                    <span class="text-[15px] font-semibold tracking-tight">angulux</span>
                </a>

                @if (version(); as version) {
                    @if (version.released) {
                        <span class="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-muted sm:inline" title="The release this site documents">
                            v{{ version.released }}
                        </span>
                        @if (version.unreleased) {
                            <span class="hidden rounded-full bg-brand-soft px-2 py-0.5 text-[11px] text-brand md:inline" title="Commits on main touching the published package since that tag">
                                +{{ version.unreleased }} unreleased
                            </span>
                        }
                    }
                }

                <div class="ml-auto flex items-center gap-1">
                    <!-- Opens search. The dialog and its index load on the first open, not with the
                         page (the defer block below). The shortcut is printed as the Mac key; the
                         handler takes Ctrl+K as well. -->
                    <button
                        type="button"
                        class="mr-1 flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-sm text-muted hover:text-ink"
                        aria-haspopup="dialog"
                        aria-keyshortcuts="Meta+K Control+K"
                        (click)="openSearch()"
                    >
                        <i class="pi pi-search text-xs" aria-hidden="true"></i>
                        <span class="sr-only sm:not-sr-only">Search</span>
                        <kbd class="hidden rounded border border-line px-1 font-mono text-[11px] text-faint sm:inline" aria-hidden="true">⌘K</kbd>
                    </button>
                    <a href="llms.txt" class="hidden rounded-lg px-2.5 py-1.5 text-sm text-muted no-underline hover:bg-surface hover:text-ink md:block">llms.txt</a>
                    <a
                        href="https://www.npmjs.com/package/&#64;anguless/angulux"
                        class="hidden rounded-lg px-2.5 py-1.5 text-sm text-muted no-underline hover:bg-surface hover:text-ink sm:block"
                    >
                        npm
                    </a>
                    <a
                        href="https://github.com/anguless-com/angulux"
                        aria-label="GitHub repository"
                        class="grid size-9 place-items-center rounded-lg text-muted no-underline hover:bg-surface hover:text-ink"
                    >
                        <i class="pi pi-github" aria-hidden="true"></i>
                    </a>
                    <button
                        type="button"
                        class="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"
                        [attr.aria-label]="theme.scheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
                        (click)="theme.toggle()"
                    >
                        <i class="pi" [class.pi-moon]="theme.scheme() === 'light'" [class.pi-sun]="theme.scheme() === 'dark'" aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        </header>

        <div class="mx-auto flex max-w-[100rem]">
            <!-- Backdrop for the slide-over. Only reachable below lg, where the sidebar covers
                 the page rather than sitting beside it. It is a pointer convenience and is
                 hidden from assistive technology: the keyboard closes the slide-over with
                 Escape or with the toggle button, which carries aria-expanded. -->
            @if (navOpen()) {
                <div class="fixed inset-0 top-14 z-30 bg-ink/20 lg:hidden" aria-hidden="true" (click)="navOpen.set(false)"></div>
            }

            <!-- The filter sits above the scrolling list rather than stuck over it. Stuck over it,
                 a link scrolled halfway under the filter stayed half-clickable, which axe reports
                 as a touch target under 24px, and once the list is scrolled to the current page
                 (below) that is the state many pages load in. -->
            <aside
                id="agl-nav"
                class="fixed bottom-0 left-0 top-14 z-30 w-72 shrink-0 flex-col border-r border-line bg-canvas lg:sticky lg:bottom-auto lg:flex lg:h-[calc(100dvh-3.5rem)]"
                [class.hidden]="!navOpen()"
                [class.flex]="navOpen()"
            >
                <div class="px-3 pb-3 pt-4">
                    <!-- The input carries a focus RING, not just a border tint. With outline-none and
                         only a border-colour change on focus, this was the one focusable element on
                         the site without a visible ring — 13 of 14 had one, and the exception was the
                         single input, which is also the one a keyboard user reaches for first.
                         (No backticks in template comments: they end the TypeScript template literal.) -->
                    <div class="relative">
                        <i class="pi pi-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-faint" aria-hidden="true"></i>
                        <input
                            #filterBox
                            type="search"
                            class="w-full rounded-lg border border-line bg-surface py-2 pl-8 pr-9 text-sm text-ink outline-none placeholder:text-faint focus:border-brand focus:bg-canvas focus:ring-2 focus:ring-brand/40"
                            [attr.placeholder]="'Filter ' + modules().length + ' modules'"
                            [value]="query()"
                            (input)="query.set($any($event.target).value)"
                        />
                        <kbd class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[11px] text-faint">/</kbd>
                    </div>
                </div>

                <div #nav class="thin-scroll relative min-h-0 flex-1 overflow-y-auto px-3 pb-16">
                    <!-- Always visible, and deliberately not filtered: the filter narrows the 64
                         modules, and hiding "Getting started" because someone typed a component
                         name would take the guide away at the moment a newcomer most needs it. -->
                    <div class="px-2 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-faint">Guide</div>
                    @for (page of GUIDE; track page.path) {
                        <a
                            class="block truncate rounded-lg px-2 py-1.5 text-sm text-ink no-underline hover:bg-surface"
                            [routerLink]="page.path"
                            routerLinkActive="bg-brand-soft! text-brand! font-medium"
                            ariaCurrentWhenActive="page"
                            (click)="navOpen.set(false)"
                        >
                            {{ page.label }}
                        </a>
                    }

                    @if (matchCount() === 0) {
                        <p class="px-2 py-6 text-sm text-muted">No module matches “{{ query() }}”.</p>
                    }

                    <!-- Grouped by what a module is for (nav.ts), each link named after the class it
                         exports. A module with demos carries their count; one without is muted, so the
                         pages that only have an API reference still read as such. -->
                    @for (section of sections(); track section.label) {
                        <div class="px-2 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-faint">{{ section.label }}</div>
                        @for (item of section.items; track item.entry.name) {
                            <a
                                class="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm no-underline hover:bg-surface hover:text-ink"
                                [class.text-ink]="demoCount(item.entry.name)"
                                [class.text-muted]="!demoCount(item.entry.name)"
                                [routerLink]="['/', item.entry.name]"
                                routerLinkActive="bg-brand-soft! text-brand! font-medium"
                                ariaCurrentWhenActive="page"
                                (click)="navOpen.set(false)"
                            >
                                <span [class]="item.code ? 'truncate font-mono text-[13px]' : 'truncate'">{{ item.label }}</span>
                                @if (demoCount(item.entry.name); as count) {
                                    <span class="shrink-0 rounded-full border border-line px-1.5 text-[11px] text-muted">{{ count }}</span>
                                }
                            </a>
                        }
                    }
                </div>
            </aside>

            <!-- Focusable only while the skip link has put focus here (skipToContent). A main that
                 is always tabindex="-1" takes focus on every click in the page, so the next Tab
                 starts again from the top of the content instead of from the clicked spot. -->
            <main #content id="content" class="min-w-0 flex-1 outline-none">
                <router-outlet />
            </main>
        </div>

        <!-- Search loads on first use and then stays, so opening it again is instant. Nothing of
             it is in the prerendered page or the first download. -->
        @defer (when searchRequested()) {
            <agl-search-dialog [open]="searchOpen()" (closed)="searchOpen.set(false)" />
        }
    `
})
export class AppComponent {
    /** Hand-kept, unlike the module list (nav.ts says why). */
    readonly GUIDE = GUIDE_PAGES;

    private readonly modulesAll = signal<ApiIndexEntry[]>([]);

    private readonly filterBox = viewChild<ElementRef<HTMLInputElement>>('filterBox');

    private readonly navElement = viewChild<ElementRef<HTMLElement>>('nav');

    private readonly content = viewChild<ElementRef<HTMLElement>>('content');

    /** The current URL, so the sidebar can bring the current page's link into sight once per navigation. */
    private readonly url = signal('');

    readonly theme = inject(ColorSchemeToggle);

    readonly version = signal<LibraryVersion | null>(null);

    readonly navOpen = signal(false);

    /** Set on the first open and never cleared: it is what loads the search dialog. */
    readonly searchRequested = signal(false);

    readonly searchOpen = signal(false);

    readonly query = signal('');

    readonly modules = computed(() => this.modulesAll());

    /** Matches the entry-point name and the class name, so "date" and "DatePicker" both find it. */
    private readonly matching = computed(() => {
        const query = this.query().trim().toLowerCase();

        return query ? this.modulesAll().filter((module) => module.name.includes(query) || (moduleTitle(module) ?? '').toLowerCase().includes(query)) : this.modulesAll();
    });

    readonly matchCount = computed(() => this.matching().length);

    readonly sections = computed(() => navSections(this.matching()));

    constructor() {
        // The router scrolls to a fragment too, after the browser has: a link to a heading in this
        // page ("On this page") is scrolled twice. Its scroller ignores the heading's scroll margin
        // and left the heading under the sticky header, so it keeps the same 80 px (scroll-mt-20) clear.
        inject(ViewportScroller).setOffset([0, 80]);

        // Declared to Angular, not merely started. Prerendering serialises as soon as the
        // application is stable, and a bare promise is invisible to that check — the nav would
        // be rendered empty into every one of the 117 pages.
        const pending = inject(PendingTasks);

        pending.run(async () => this.modulesAll.set(await loadApiIndex()));
        pending.run(async () => this.version.set(await loadVersion()));

        // A slide-over that survives navigation covers the page the reader just asked for.
        inject(Router)
            .events.pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe((event) => {
                this.navOpen.set(false);
                this.url.set(event.urlAfterRedirects);
            });

        // The current page's link is kept in sight. In groups, a page such as /utils sits at the
        // bottom of the list, and arriving there left its highlighted link below the fold, so
        // the sidebar said nothing about where the reader was. Runs after rendering, so only in
        // the browser, and only when the page, the list or the phone slide-over changes, not on
        // every keystroke in the filter. A link already in sight is left where it is.
        afterRenderEffect(() => {
            this.url();
            this.modulesAll();
            this.navOpen();

            const nav = this.navElement()?.nativeElement;
            const active = nav?.querySelector<HTMLElement>('a[aria-current="page"]');

            if (!nav || !active || !nav.clientHeight) return;

            // Measured against the list, which is positioned so that it is the link's offsetParent.
            const top = active.offsetTop;

            if (top < nav.scrollTop || top + active.offsetHeight > nav.scrollTop + nav.clientHeight) {
                nav.scrollTop = Math.max(0, top - nav.clientHeight / 2);
            }
        });
    }

    demoCount(name: string): number {
        return DEMO_SECTIONS[name]?.length ?? 0;
    }

    openSearch(): void {
        this.navOpen.set(false);
        this.searchRequested.set(true);
        this.searchOpen.set(true);
    }

    /**
     * The skip link moves focus to the content, so the next Tab goes to the page's first control
     * and not back into the nav. The content is focusable for that moment only: once focus leaves
     * it, a click in the page no longer focuses it, and Tab carries on from where the reader clicked.
     */
    skipToContent(event: Event): void {
        const main = this.content()?.nativeElement;

        if (!main) {
            return;
        }

        event.preventDefault();
        main.tabIndex = -1;
        main.focus();
        main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
    }

    /**
     * `/` focuses the filter — the convention on every documentation site that has one, and
     * the reason the key is printed in the box.
     *
     * Ignored while the reader is typing somewhere else, or `/` would be unusable in the
     * filter itself and in any text input a demo renders.
     */
    onKeydown(event: KeyboardEvent): void {
        // Escape closes the slide-over. The backdrop only answers a pointer, so without this
        // a keyboard user who opened the nav had one way out: tab back to the toggle.
        if (event.key === 'Escape' && this.navOpen()) {
            this.navOpen.set(false);

            return;
        }

        // ⌘K or Ctrl+K opens search from anywhere, a text field included: it types nothing there.
        if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            this.openSearch();

            return;
        }

        if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
            return;
        }

        const active = event.target as HTMLElement | null;

        if (active && (active.isContentEditable || /^(input|textarea|select)$/i.test(active.tagName))) {
            return;
        }

        const box = this.filterBox()?.nativeElement;

        if (box) {
            event.preventDefault();
            this.navOpen.set(true);
            box.focus();
        }
    }
}
