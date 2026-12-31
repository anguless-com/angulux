import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataView } from './dataview';

interface Book {
    title: string;
    year?: number;
}

const books = (): Book[] => [{ title: 'Delta', year: 3 }, { title: 'Alpha', year: 2 }, { title: 'Echo' }, { title: 'Bravo', year: 5 }, { title: 'Charlie', year: 1 }];

@Component({
    imports: [DataView],
    template: `
        <agl-dataview
            [value]="value()"
            [layout]="layout()"
            [paginator]="paginator()"
            [rows]="2"
            [first]="first()"
            [lazy]="lazy()"
            [totalRecords]="total()"
            [sortField]="field()"
            [sortOrder]="order()"
            filterBy="title, year"
            [loading]="loading()"
            [loadingIcon]="icon()"
            paginatorPosition="both"
            (onLazyLoad)="log.push('load ' + $event.first)"
            (onPage)="log.push('page ' + $event.first)"
            (onSort)="log.push('sort ' + $event.sortField)"
            (onChangeLayout)="log.push($event.layout)"
        >
            <ng-template #header>Books</ng-template>
            <ng-template #list let-items>
                @for (item of items; track item) {
                    <p>{{ item.title }}</p>
                }
            </ng-template>
            <ng-template #grid let-items>
                @for (item of items; track item) {
                    <b>{{ item.title }}</b>
                }
            </ng-template>
        </agl-dataview>
    `
})
class Host {
    value = signal<Book[] | undefined>(books());
    layout = signal<'list' | 'grid'>('list');
    paginator = signal(false);
    first = signal(0);
    lazy = signal(false);
    total = signal<number | undefined>(undefined);
    field = signal<string | undefined>(undefined);
    order = signal<number | undefined>(undefined);
    loading = signal(false);
    icon = signal<string | undefined>(undefined);
    view = viewChild.required(DataView);
    log: string[] = [];
}

describe('DataView', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const view: HTMLElement = fixture.nativeElement.querySelector('agl-dataview');
        const shown = (selector = 'p') => [...view.querySelectorAll(selector)].map((item) => item.textContent).join(' ');
        const page = async (name: string) => {
            (view.querySelector(`button[aria-label="${name}"]`) as HTMLElement).click();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, view, shown, page };
    }

    it('draws the records as a list or as a grid', async () => {
        const { fixture, host, view, shown } = await setup();

        expect(shown()).toBe('Delta Alpha Echo Bravo Charlie');
        expect(view.textContent).toContain('Books');
        host.layout.set('grid');
        await fixture.whenStable();
        expect([shown(), shown('b')]).toEqual(['', 'Delta Alpha Echo Bravo Charlie']);
        expect(host.log).toEqual(['grid']);
    });

    it('turns the pages, and stays on the last one when there are fewer records', async () => {
        const { fixture, host, shown, page } = await setup((host) => host.paginator.set(true));

        await page('Last Page');
        expect(shown()).toBe('Charlie');
        expect(host.log).toEqual(['page 4']);
        host.value.update((value) => value?.slice(0, 4));
        await fixture.whenStable();
        expect(shown()).toBe('Echo Bravo');
    });

    it('sorts, with nothing first, and leaves the list of the application as it is', async () => {
        const { fixture, host, shown } = await setup((host) => host.field.set('title'));

        expect(shown()).toBe('Alpha Bravo Charlie Delta Echo');
        host.field.set('year');
        host.order.set(-1);
        await fixture.whenStable();
        expect(shown()).toBe('Bravo Delta Alpha Charlie Echo');
        expect(host.value()).toEqual(books());
        expect(host.log).toEqual(['sort title', 'sort year']);
    });

    it('finds records in the fields it is told, also after new ones have come', async () => {
        const { fixture, host, view, shown } = await setup((host) => host.paginator.set(true));

        host.view().filter('l');
        await fixture.whenStable();
        expect(shown()).toBe('Delta Alpha');
        host.value.set([{ title: 'Lima' }, { title: 'Oscar' }]);
        await fixture.whenStable();
        expect(shown()).toBe('Lima');
        host.view().filter('nobody');
        await fixture.whenStable();
        expect(view.querySelector('div.p-dataview-empty-message')?.textContent?.trim()).toBe('No results found');
        host.view().filter('');
        await fixture.whenStable();
        expect(shown()).toBe('Lima Oscar');
    });

    it('lets the application load each page', async () => {
        const { fixture, host, shown, page } = await setup((host) => {
            host.paginator.set(true);
            host.lazy.set(true);
            host.total.set(20);
            host.value.set(books().slice(0, 2));
        });

        expect(host.log).toEqual(['load 0']);
        await page('Next Page');
        expect(host.log).toEqual(['load 0', 'load 2', 'page 2']);
        host.value.set(books().slice(2, 4));
        await fixture.whenStable();
        expect(shown()).toBe('Echo Bravo');
        host.field.set('title');
        await fixture.whenStable();
        expect(host.log.slice(3)).toEqual(['load 0', 'sort title']);
    });

    it('says that records are on their way', async () => {
        const { fixture, host, view } = await setup((host) => {
            host.value.set(undefined);
            host.loading.set(true);
        });

        expect(view.querySelector('[aria-busy=true]')).not.toBeNull();
        expect(view.querySelector('svg[data-p-icon=spinner]')).not.toBeNull();
        expect(view.textContent).not.toContain('No results');
        host.icon.set('pi pi-cog');
        await fixture.whenStable();
        expect(view.querySelector('i.pi-cog.pi-spin')).not.toBeNull();
        expect(view.querySelector('svg[data-p-icon=spinner]')).toBeNull();
    });
});
