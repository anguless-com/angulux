import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, ElementRef, EventEmitter, inject, Input, NgModule, numberAttribute, Output, SimpleChanges, TemplateRef, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { resolveFieldData } from '@anguless/angulux-utils';
import { BlockableUI, FilterService, SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { SpinnerIcon } from '@anguless/angulux/icons/spinner';
import { PaginatorModule } from '@anguless/angulux/paginator';
import type {
    DataViewGridTemplateContext,
    DataViewLayoutChangeEvent,
    DataViewLazyLoadEvent,
    DataViewListTemplateContext,
    DataViewPageEvent,
    DataViewPaginatorDropdownItemTemplateContext,
    DataViewPaginatorLeftTemplateContext,
    DataViewPaginatorRightTemplateContext,
    DataViewPaginatorState,
    DataViewPassThrough,
    DataViewSortEvent
} from '@anguless/angulux/types/dataview';
import { DataViewStyle } from './style/dataviewstyle';

/**
 * DataView draws a list of records the way the application writes it, as a list or as a grid, and
 * pages, sorts and filters them.
 * @group Components
 */
@Component({
    selector: 'agl-dataView, agl-dataview, agl-data-view',
    imports: [NgTemplateOutlet, PaginatorModule, SpinnerIcon, Bind],
    template: `
        <ng-template #pages let-position>
            <agl-paginator
                [rows]="rows ?? 0"
                [first]="first ?? 0"
                [totalRecords]="total"
                [pageLinkSize]="pageLinks"
                [alwaysShow]="alwaysShowPaginator"
                (onPageChange)="paginate($event)"
                [rowsPerPageOptions]="rowsPerPageOptions"
                [appendTo]="paginatorDropdownAppendTo"
                [dropdownScrollHeight]="paginatorDropdownScrollHeight"
                [templateLeft]="paginatorLeftTemplate()"
                [templateRight]="paginatorRightTemplate()"
                [currentPageReportTemplate]="currentPageReportTemplate"
                [showFirstLastIcon]="showFirstLastIcon"
                [dropdownItemTemplate]="paginatorDropdownItemTemplate()"
                [showCurrentPageReport]="showCurrentPageReport"
                [showJumpToPageDropdown]="showJumpToPageDropdown"
                [showPageLinks]="showPageLinks"
                [styleClass]="cn(cx('pcPaginator', { position }), paginatorStyleClass)"
                [pt]="ptm('pcPaginator')"
                [unstyled]="unstyled()"
            />
        </ng-template>

        @if (loading) {
            <div [aglBind]="ptm('loading')" [class]="cx('loading')">
                <div [aglBind]="ptm('loadingOverlay')" [class]="cx('loadingOverlay')">
                    @if (loadingIconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template" />
                    } @else if (loadingIcon) {
                        <i [class]="cn(cx('loadingIcon'), 'pi-spin', loadingIcon)" aria-hidden="true"></i>
                    } @else {
                        <svg [aglBind]="ptm('loadingIcon')" data-p-icon="spinner" [spin]="true" [class]="cx('loadingIcon')" />
                    }
                </div>
            </div>
        }
        @if (headerTemplate(); as template) {
            <div [aglBind]="ptm('header')" [class]="cx('header')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
        @if (paginator && paginatorPosition !== 'bottom') {
            <ng-container *ngTemplateOutlet="pages; context: { $implicit: 'top' }" />
        }
        <div [aglBind]="ptm('content')" [class]="cx('content')" [attr.aria-busy]="loading || null">
            <ng-container *ngTemplateOutlet="(layout === 'grid' ? gridTemplate() : listTemplate()) ?? null; context: { $implicit: shown }" />
            @if (!records.length && !loading) {
                <div [aglBind]="ptm('emptyMessage')" [class]="cx('emptyMessage')">
                    @if (emptyMessageTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template" />
                    } @else {
                        {{ emptyMessageLabel }}
                    }
                </div>
            }
        </div>
        @if (paginator && paginatorPosition !== 'top') {
            <ng-container *ngTemplateOutlet="pages; context: { $implicit: 'bottom' }" />
        }
        @if (footerTemplate(); as template) {
            <div [aglBind]="ptm('footer')" [class]="cx('footer')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [DataViewStyle, { provide: PARENT_INSTANCE, useExisting: DataView }],
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class DataView extends BaseComponent<DataViewPassThrough> implements BlockableUI {
    componentName = 'DataView';

    _componentStyle = inject(DataViewStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    private readonly filterService = inject(FilterService);

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Whether the records come in pages.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) paginator: boolean | undefined;
    /**
     * Number of records on a page.
     * @group Props
     */
    @Input({ transform: numberAttribute }) rows: number | undefined;
    /**
     * Number of all records, where `lazy` loads only some of them.
     * @group Props
     */
    @Input({ transform: numberAttribute }) totalRecords: number | undefined;
    /**
     * Number of pages that the paginator shows links to.
     * @defaultValue 5
     * @group Props
     */
    @Input({ transform: numberAttribute }) pageLinks: number = 5;
    /**
     * Numbers of records on a page that a user can choose from.
     * @group Props
     */
    @Input() rowsPerPageOptions: unknown[] | undefined;
    /**
     * Whether the paginator comes before the records, after them or both.
     * @defaultValue bottom
     * @group Props
     */
    @Input() paginatorPosition: 'top' | 'bottom' | 'both' = 'bottom';
    /**
     * Style class of the paginator.
     * @group Props
     */
    @Input() paginatorStyleClass: string | undefined;
    /**
     * Whether the paginator is there also when all records are on one page.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) alwaysShowPaginator: boolean = true;
    /**
     * Element that the lists of the paginator are appended to.
     * @group Props
     */
    @Input() paginatorDropdownAppendTo: HTMLElement | ElementRef | TemplateRef<unknown> | string | null | undefined;
    /**
     * Greatest height of the lists of the paginator.
     * @defaultValue 200px
     * @group Props
     */
    @Input() paginatorDropdownScrollHeight: string = '200px';
    /**
     * Text about the page, with `{currentPage}`, `{totalPages}`, `{rows}`, `{first}`, `{last}` and `{totalRecords}`.
     * @defaultValue {currentPage} of {totalPages}
     * @group Props
     */
    @Input() currentPageReportTemplate: string = '{currentPage} of {totalPages}';
    /**
     * Whether the paginator has that text.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showCurrentPageReport: boolean | undefined;
    /**
     * Whether the paginator has a list of all pages.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showJumpToPageDropdown: boolean | undefined;
    /**
     * Whether the paginator has buttons for the first and the last page.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showFirstLastIcon: boolean = true;
    /**
     * Whether the paginator has links to pages.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showPageLinks: boolean = true;
    /**
     * Whether the application loads each page, on `onLazyLoad`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) lazy: boolean | undefined;
    /**
     * Whether `onLazyLoad` asks for the first page too.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) lazyLoadOnInit: boolean = true;
    /**
     * Text when there are no records.
     * @group Props
     */
    @Input() emptyMessage: string = '';
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Fields that `filter` looks in, with commas between them.
     * @group Props
     */
    @Input() filterBy: string | undefined;
    /**
     * Language that `filter` compares in.
     * @group Props
     */
    @Input() filterLocale: string | undefined;
    /**
     * Whether a spinner says that the records are on their way.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) loading: boolean | undefined;
    /**
     * Class of the icon that turns in place of the spinner.
     * @group Props
     */
    @Input() loadingIcon: string | undefined;
    /**
     * Index of the first record on the page.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) first: number | undefined = 0;
    /**
     * Field that the records are sorted by.
     * @group Props
     */
    @Input() sortField: string | undefined;
    /**
     * 1 for from the smallest up, -1 for from the greatest down.
     * @group Props
     */
    @Input({ transform: numberAttribute }) sortOrder: number | undefined;
    /**
     * The records.
     * @group Props
     */
    @Input() value: unknown[] | undefined;
    /**
     * Whether the `list` template draws the records or the `grid` one.
     * @defaultValue list
     * @group Props
     */
    @Input() layout: 'list' | 'grid' = 'list';
    /**
     * Emits when `lazy` needs other records.
     * @param {DataViewLazyLoadEvent} event - Custom lazy load event.
     * @group Emits
     */
    @Output() onLazyLoad: EventEmitter<DataViewLazyLoadEvent> = new EventEmitter<DataViewLazyLoadEvent>();
    /**
     * Emits when another page is shown.
     * @param {DataViewPageEvent} event - Custom page event.
     * @group Emits
     */
    @Output() onPage: EventEmitter<DataViewPageEvent> = new EventEmitter<DataViewPageEvent>();
    /**
     * Emits when the records are sorted.
     * @param {DataViewSortEvent} event - Custom sort event.
     * @group Emits
     */
    @Output() onSort: EventEmitter<DataViewSortEvent> = new EventEmitter<DataViewSortEvent>();
    /**
     * Emits when `layout` changes.
     * @param {DataViewLayoutChangeEvent} event - Custom layout change event.
     * @group Emits
     */
    @Output() onChangeLayout: EventEmitter<DataViewLayoutChangeEvent> = new EventEmitter<DataViewLayoutChangeEvent>();
    /**
     * Draws the records of the page as a list.
     * @group Templates
     */
    listTemplate = contentChild<TemplateRef<DataViewListTemplateContext>>('list', { descendants: false });
    /**
     * Draws the records of the page as a grid.
     * @group Templates
     */
    gridTemplate = contentChild<TemplateRef<DataViewGridTemplateContext>>('grid', { descendants: false });
    /**
     * Content over the records.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content when there are no records.
     * @group Templates
     */
    emptyMessageTemplate = contentChild<TemplateRef<void>>('emptymessage', { descendants: false });
    /**
     * Content under the records.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Content at the start of the paginator.
     * @group Templates
     */
    paginatorLeftTemplate = contentChild<TemplateRef<DataViewPaginatorLeftTemplateContext>>('paginatorleft', { descendants: false });
    /**
     * Content at the end of the paginator.
     * @group Templates
     */
    paginatorRightTemplate = contentChild<TemplateRef<DataViewPaginatorRightTemplateContext>>('paginatorright', { descendants: false });
    /**
     * An item of the lists of the paginator.
     * @group Templates
     */
    paginatorDropdownItemTemplate = contentChild<TemplateRef<DataViewPaginatorDropdownItemTemplateContext>>('paginatordropdownitem', { descendants: false });
    /**
     * Icon in place of the spinner.
     * @group Templates
     */
    loadingIconTemplate = contentChild<TemplateRef<void>>('loadingicon', { descendants: false });

    /** All records there are, sorted and filtered. */
    protected records: unknown[] = [];

    /** The ones on the page. */
    protected shown: unknown[] = [];

    private query = '';

    private matchMode = 'contains';

    constructor() {
        super();
        this.config.translationObserver.pipe(takeUntilDestroyed()).subscribe(() => this.cd.markForCheck());
    }

    protected get emptyMessageLabel(): string {
        return this.emptyMessage || this.config.getTranslation(TranslationKeys.EMPTY_MESSAGE);
    }

    protected get total(): number {
        return this.lazy ? (this.totalRecords ?? 0) : this.records.length;
    }

    onInit(): void {
        if (this.lazy && this.lazyLoadOnInit) this.onLazyLoad.emit(this.createLazyLoadMetadata());
    }

    onChanges(changes: SimpleChanges): void {
        const { layout, sortField, sortOrder, value } = changes;
        const sorted = !!(sortField || sortOrder);

        if (layout && !layout.firstChange) this.onChangeLayout.emit({ layout: this.layout });
        // Sorted anew, the records are read from the beginning; the first time the application says where.
        if (sorted && !(sortField ?? sortOrder).firstChange) this.first = 0;
        if (value || sorted || changes['lazy'] || changes['filterBy'] || changes['filterLocale']) this.arrange();
        else this.turn();
        if (sorted) {
            if (this.lazy && !(sortField ?? sortOrder).firstChange) this.onLazyLoad.emit(this.createLazyLoadMetadata());
            if (this.sortField) this.onSort.emit({ sortField: this.sortField, sortOrder: this.sortOrder ?? 1 });
        }
    }

    /** Sorts and filters the records, and shows the page. The list of the application stays as it is. */
    private arrange(): void {
        const { sortField } = this;
        const order = this.sortOrder || 1;
        let records = this.value ?? [];

        if (!this.lazy) {
            if (sortField) records = [...records].sort((a, b) => order * this.compare(resolveFieldData(a, sortField), resolveFieldData(b, sortField)));
            if (this.query.trim() && this.filterBy) {
                const fields = this.filterBy.split(',').map((field) => field.trim());

                records = this.filterService.filter(records, fields, this.query, this.matchMode, this.filterLocale);
            }
        }
        this.records = records;
        this.turn();
    }

    private compare(a: unknown, b: unknown): number {
        if (a == null || b == null) return a == b ? 0 : a == null ? -1 : 1;
        if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b, this.filterLocale);

        return a < b ? -1 : a > b ? 1 : 0;
    }

    /** Takes the records of the page, or of the last one when there are not so many any more. */
    private turn(): void {
        const { records, rows } = this;

        if (!this.paginator || !rows) {
            this.shown = records;
        } else if (this.lazy) {
            this.shown = records.slice(0, rows);
        } else {
            this.first = Math.min(this.first || 0, Math.max(0, Math.ceil(records.length / rows) - 1) * rows);
            this.shown = records.slice(this.first, this.first + rows);
        }
    }

    protected paginate(event: DataViewPaginatorState): void {
        this.first = event.first ?? 0;
        this.rows = event.rows;
        this.turn();
        if (this.lazy) this.onLazyLoad.emit(this.createLazyLoadMetadata());
        this.onPage.emit({ first: this.first, rows: this.rows ?? 0 });
    }

    /**
     * Shows only the records with this text in one of the `filterBy` fields.
     * @param {string} filter - The text.
     * @param {string} filterMatchMode - How they are compared, `contains` by default.
     * @group Method
     */
    filter(filter: string, filterMatchMode: string = 'contains'): void {
        this.query = filter;
        this.matchMode = filterMatchMode;
        this.first = 0;
        this.arrange();
        this.cd.markForCheck();
    }

    private createLazyLoadMetadata(): DataViewLazyLoadEvent {
        return { first: this.first ?? 0, rows: this.rows as number, sortField: this.sortField as string, sortOrder: this.sortOrder as number };
    }

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement;
    }
}

@NgModule({
    imports: [DataView, SharedModule],
    exports: [DataView, SharedModule]
})
export class DataViewModule {}
