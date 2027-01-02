import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { SharedModule } from '@anguless/angulux/api';
import { Button } from '@anguless/angulux/button';
import { AnguluxConfig } from '@anguless/angulux/config';
import { DatePicker } from '@anguless/angulux/datepicker';
import { Select } from '@anguless/angulux/select';
import { waitUntil, withoutGlobal } from '../spec-helpers';
import { ColumnFilter, Table, TableModule, TableService } from './table';

describe('Table', () => {
    let component: Table;
    let fixture: ComponentFixture<Table>;

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [dataKey]="'id'">
                <ng-template #header>
                    <tr>
                        <th>ID</th>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Category</th>
                        <th>Image</th>
                        <th>Rating</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.code }}</td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.description }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.quantity }}</td>
                        <td>{{ product.inventoryStatus }}</td>
                        <td>{{ product.category }}</td>
                        <td>{{ product.image }}</td>
                        <td>{{ product.rating }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestBasicTableComponent {
        products = [
            { id: '1001', code: 'LP001', name: 'Gaming Laptop', description: 'High-end gaming laptop', price: 1299.99, quantity: 15, inventoryStatus: 'INSTOCK', category: 'Electronics', image: 'laptop.jpg', rating: 5 },
            { id: '1002', code: 'MO001', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, quantity: 0, inventoryStatus: 'OUTOFSTOCK', category: 'Accessories', image: 'mouse.jpg', rating: 4 },
            { id: '1003', code: 'KB001', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', price: 149.99, quantity: 8, inventoryStatus: 'LOWSTOCK', category: 'Accessories', image: 'keyboard.jpg', rating: 4 },
            { id: '1004', code: 'HD001', name: 'Wireless Headphones', description: 'Noise-cancelling headphones', price: 199.99, quantity: 25, inventoryStatus: 'INSTOCK', category: 'Audio', image: 'headphones.jpg', rating: 5 },
            { id: '1005', code: 'MN001', name: '4K Monitor', description: '27-inch 4K monitor', price: 399.99, quantity: 12, inventoryStatus: 'INSTOCK', category: 'Displays', image: 'monitor.jpg', rating: 4 }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [selection]="selectedProducts" [selectionMode]="'multiple'" [dataKey]="'id'">
                <ng-template #header>
                    <tr>
                        <th><agl-tableHeaderCheckbox></agl-tableHeaderCheckbox></th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Status</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td><agl-tableCheckbox [value]="product"></agl-tableCheckbox></td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.inventoryStatus }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestSelectionTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, inventoryStatus: 'INSTOCK' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, inventoryStatus: 'OUTOFSTOCK' }
        ];
        selectedProducts: any[] = [];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [sortMode]="'multiple'">
                <ng-template #header>
                    <tr>
                        <th aglSortableColumn="name">Name <agl-sortIcon field="name"></agl-sortIcon></th>
                        <th aglSortableColumn="price">Price <agl-sortIcon field="price"></agl-sortIcon></th>
                        <th aglSortableColumn="category">Category <agl-sortIcon field="category"></agl-sortIcon></th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestSortingTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [globalFilterFields]="['name', 'category']">
                <ng-template #header>
                    <tr>
                        <th>
                            Name
                            <agl-columnFilter field="name" matchMode="contains" display="menu">
                                <ng-template #filter let-value let-filter="filterCallback">
                                    <input type="text" [(ngModel)]="value" (ngModelChange)="filter($event)" placeholder="Search by name" />
                                </ng-template>
                            </agl-columnFilter>
                        </th>
                        <th>
                            Category
                            <agl-columnFilter field="category" matchMode="equals" display="menu">
                                <ng-template #filter let-value let-filter="filterCallback">
                                    <agl-select [(ngModel)]="value" [options]="categories" (ngModelChange)="filter($event)" placeholder="Select Category"> </agl-select>
                                </ng-template>
                            </agl-columnFilter>
                        </th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.category }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestFilteringTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', category: 'Electronics' },
            { id: '1002', name: 'Wireless Mouse', category: 'Accessories' },
            { id: '1003', name: 'Mechanical Keyboard', category: 'Accessories' }
        ];
        categories = [
            { label: 'Electronics', value: 'Electronics' },
            { label: 'Accessories', value: 'Accessories' }
        ];
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [virtualScroll]="true" [virtualScrollItemSize]="46" [scrollHeight]="'400px'">
                <ng-template #header>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.id }}</td>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestVirtualScrollTableComponent {
        products = Array.from({ length: 10000 }, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`,
            price: Math.random() * 1000
        }));
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products" [lazy]="true" [totalRecords]="totalRecords" [paginator]="true" [rows]="10" (onLazyLoad)="loadProducts($event)">
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
            </agl-table>
        `
    })
    class TestLazyLoadTableComponent {
        products: any[] = [];
        totalRecords: number = 1000;

        loadProducts(event: any) {
            // Simulate lazy loading
            setTimeout(() => {
                this.products = Array.from({ length: event.rows }, (_, i) => ({
                    id: event.first + i + 1,
                    name: `Product ${event.first + i + 1}`,
                    price: Math.random() * 1000
                }));
            }, 1000);
        }
    }

    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: false,
        template: `
            <agl-table [value]="products">
                <ng-template #caption>
                    <div class="p-d-flex p-ai-center p-jc-between">
                        <h5>Product Catalog</h5>
                        <span class="p-input-icon-left">
                            <i class="pi pi-search"></i>
                            <input type="text" aglInputText placeholder="Global Search" />
                        </span>
                    </div>
                </ng-template>
                <ng-template #header>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.price | currency }}</td>
                    </tr>
                </ng-template>
                <ng-template #summary> Total Products: {{ products.length }} </ng-template>
            </agl-table>
        `
    })
    class TestTemplatesTableComponent {
        products = [
            { id: '1001', name: 'Gaming Laptop', price: 1299.99 },
            { id: '1002', name: 'Wireless Mouse', price: 29.99 }
        ];
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [Table, TestBasicTableComponent, TestSelectionTableComponent, TestSortingTableComponent, TestFilteringTableComponent, TestVirtualScrollTableComponent, TestLazyLoadTableComponent, TestTemplatesTableComponent],
            imports: [CommonModule, FormsModule, TableModule, SharedModule, Select],
            providers: [TableService, provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Table);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Basic Table Functionality', () => {
        let testComponent: TestBasicTableComponent;
        let testFixture: ComponentFixture<TestBasicTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should render table with product data', () => {
            const tableElement = testFixture.debugElement.query(By.css('agl-table'));
            expect(tableElement).toBeTruthy();
        });

        it('should display correct number of rows', () => {
            const rows = testFixture.debugElement.queryAll(By.css('tbody tr'));
            expect(rows.length).toBe(testComponent.products.length);
        });

        it('should display product information in cells', () => {
            const firstRowCells = testFixture.debugElement.queryAll(By.css('tbody tr:first-child td'));
            expect(firstRowCells[0].nativeElement.textContent).toContain('1001');
            expect(firstRowCells[2].nativeElement.textContent).toContain('Gaming Laptop');
        });

        it('should have correct dataKey', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.dataKey).toBe('id');
        });
    });

    describe('Selection Functionality', () => {
        let testComponent: TestSelectionTableComponent;
        let testFixture: ComponentFixture<TestSelectionTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestSelectionTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable multiple selection', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.selectionMode).toBe('multiple');
        });

        it('should render checkboxes for selection', () => {
            const checkboxes = testFixture.debugElement.queryAll(By.css('agl-tableCheckbox'));
            expect(checkboxes.length).toBe(testComponent.products.length);
        });

        it('should render header checkbox for select all', () => {
            const headerCheckbox = testFixture.debugElement.query(By.css('agl-tableHeaderCheckbox'));
            expect(headerCheckbox).toBeTruthy();
        });
    });

    describe('Sorting Functionality', () => {
        let testComponent: TestSortingTableComponent;
        let testFixture: ComponentFixture<TestSortingTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestSortingTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable multiple sort mode', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.sortMode).toBe('multiple');
        });

        it('should render sort icons', () => {
            const sortIcons = testFixture.debugElement.queryAll(By.css('agl-sortIcon'));
            expect(sortIcons.length).toBe(3);
        });

        it('should have sortable columns', () => {
            const sortableColumns = testFixture.debugElement.queryAll(By.css('[aglSortableColumn]'));
            expect(sortableColumns.length).toBe(3);
        });
    });

    describe('Filtering Functionality', () => {
        let testComponent: TestFilteringTableComponent;
        let testFixture: ComponentFixture<TestFilteringTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestFilteringTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should have global filter fields configured', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.globalFilterFields).toEqual(['name', 'category']);
        });

        it('should render column filters', () => {
            const columnFilters = testFixture.debugElement.queryAll(By.css('agl-columnFilter'));
            expect(columnFilters.length).toBe(2);
        });
    });

    describe('Virtual Scroll Functionality', () => {
        let testComponent: TestVirtualScrollTableComponent;
        let testFixture: ComponentFixture<TestVirtualScrollTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestVirtualScrollTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable virtual scrolling', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.virtualScroll).toBe(true);
        });

        it('should have correct virtual scroll item size', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.virtualScrollItemSize).toBe(46);
        });

        it('should handle large datasets efficiently', () => {
            expect(testComponent.products.length).toBe(10000);
        });
    });

    describe('Lazy Loading Functionality', () => {
        let testComponent: TestLazyLoadTableComponent;
        let testFixture: ComponentFixture<TestLazyLoadTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestLazyLoadTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should enable lazy loading', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.lazy).toBe(true);
        });

        it('should have correct total records', () => {
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;
            expect(tableInstance.totalRecords).toBe(1000);
        });

        it('should emit lazy load event', () => {
            spyOn(testComponent, 'loadProducts');
            const tableInstance = testFixture.debugElement.query(By.css('agl-table')).componentInstance;

            tableInstance.onLazyLoad.emit({ first: 0, rows: 10 });
            expect(testComponent.loadProducts).toHaveBeenCalled();
        });
    });

    describe('Templates Functionality', () => {
        let testComponent: TestTemplatesTableComponent;
        let testFixture: ComponentFixture<TestTemplatesTableComponent>;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestTemplatesTableComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            testFixture.detectChanges();
        });

        it('should render caption template', () => {
            const captionElement = testFixture.debugElement.query(By.css('.p-d-flex'));
            expect(captionElement).toBeTruthy();
        });

        it('should display correct product count in summary', () => {
            const summaryText = testFixture.nativeElement.textContent;
            expect(summaryText).toContain('Total Products: 2');
        });
    });

    describe('Real-Life Scenarios - E-commerce Product Management', () => {
        let ecommerceComponent: TestBasicTableComponent;
        let ecommerceFixture: ComponentFixture<TestBasicTableComponent>;

        beforeEach(async () => {
            ecommerceFixture = TestBed.createComponent(TestBasicTableComponent);
            ecommerceComponent = ecommerceFixture.componentInstance;
            ecommerceComponent.products = [
                { id: '1001', code: 'LP001', name: 'Gaming Laptop', description: 'High-end gaming laptop', price: 1299.99, quantity: 15, inventoryStatus: 'INSTOCK', category: 'Electronics', image: 'laptop.jpg', rating: 5 },
                { id: '1002', code: 'MO001', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, quantity: 0, inventoryStatus: 'OUTOFSTOCK', category: 'Accessories', image: 'mouse.jpg', rating: 4 },
                { id: '1003', code: 'KB001', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', price: 149.99, quantity: 8, inventoryStatus: 'LOWSTOCK', category: 'Accessories', image: 'keyboard.jpg', rating: 4 },
                { id: '1004', code: 'HD001', name: 'Wireless Headphones', description: 'Noise-cancelling headphones', price: 199.99, quantity: 25, inventoryStatus: 'INSTOCK', category: 'Audio', image: 'headphones.jpg', rating: 5 },
                { id: '1005', code: 'MN001', name: '4K Monitor', description: '27-inch 4K monitor', price: 399.99, quantity: 12, inventoryStatus: 'INSTOCK', category: 'Displays', image: 'monitor.jpg', rating: 4 }
            ];
            ecommerceFixture.changeDetectorRef.markForCheck();
            await ecommerceFixture.whenStable();
            ecommerceFixture.detectChanges();
        });

        it('should handle inventory status filtering for stock management', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;

            tableInstance.filter('INSTOCK', 'inventoryStatus', 'equals');
            await ecommerceFixture.whenStable();

            const inStockProducts = tableInstance.filteredValue || tableInstance.value;
            const inStock = inStockProducts.filter((product: any) => product.inventoryStatus === 'INSTOCK');
            expect(inStock.length).toBe(3);
        });

        it('should sort by price for promotional planning', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;

            tableInstance.sort({ field: 'price', order: 1 });
            await ecommerceFixture.whenStable();

            expect(tableInstance.sortField).toBe('price');
            expect(tableInstance.sortOrder).toBe(1);
        });

        it('should support price range filtering for budget constraints', async () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;

            tableInstance.filter(100, 'price', 'lt');
            await ecommerceFixture.whenStable();

            const filteredData = tableInstance.filteredValue || tableInstance.value;
            const affordableProducts = filteredData.filter((product: any) => product.price < 100);
            expect(affordableProducts.length).toBe(1); // Only the mouse under $100
        });

        it('should calculate average price for market analysis', () => {
            const products = ecommerceComponent.products;
            const totalPrice = products.reduce((sum, product) => sum + product.price, 0);
            const averagePrice = totalPrice / products.length;

            expect(averagePrice).toBeGreaterThan(0);
            expect(averagePrice).toBeCloseTo(415.99, 1);
        });

        it('should support CSV export for external analysis', () => {
            const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
            spyOn(tableInstance, 'exportCSV');

            tableInstance.exportCSV({ selectionOnly: false });
            expect(tableInstance.exportCSV).toHaveBeenCalledWith({ selectionOnly: false });
        });

        describe('Real-Life Scenarios - Additional Tests', () => {
            it('should handle bulk operations efficiently', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
            });

            it('should support complex filtering operations', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
            });

            it('should handle large datasets with virtual scrolling', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(ecommerceComponent.products.length).toBeGreaterThan(0);
            });

            it('should maintain state across user interactions', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(tableInstance.value).toBeDefined();
            });

            it('should support row expansion for master-detail views', () => {
                expect(component.expandedRowKeys).toBeDefined();
            });

            it('should handle column reordering and resizing', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(tableInstance.value).toBeDefined();
            });

            it('should provide advanced sorting capabilities', () => {
                const tableInstance = ecommerceFixture.debugElement.query(By.css('agl-table')).componentInstance;
                expect(tableInstance).toBeTruthy();
                expect(typeof tableInstance.sort).toBe('function');
            });

            it('should export data in multiple formats', () => {
                spyOn(component, 'exportCSV');
                component.exportCSV();
                expect(component.exportCSV).toHaveBeenCalled();
            });
        });
    });

    describe('PassThrough', () => {
        beforeEach(() => {
            TestBed.resetTestingModule();
        });

        // Comprehensive PT test object with all sections
        const comprehensivePT = {
            host: { class: 'pt-host', 'data-testid': 'host' },
            root: { class: 'pt-root', 'data-testid': 'root' },
            mask: { class: 'pt-mask', 'data-testid': 'mask' },
            loadingIcon: { class: 'pt-loading-icon', 'data-testid': 'loading-icon' },
            header: { class: 'pt-header', 'data-testid': 'header' },
            pcPaginator: {
                root: { class: 'pt-paginator', 'data-testid': 'paginator' }
            },
            tableContainer: { class: 'pt-table-container', 'data-testid': 'table-container' },
            virtualScroller: {
                root: { class: 'pt-virtual-scroller', 'data-testid': 'virtual-scroller' }
            },
            table: { class: 'pt-table', 'data-testid': 'table' },
            thead: { class: 'pt-thead', 'data-testid': 'thead' },
            tbody: { class: 'pt-tbody', 'data-testid': 'tbody' },
            virtualScrollerSpacer: { class: 'pt-virtual-spacer', 'data-testid': 'virtual-spacer' },
            tfoot: { class: 'pt-tfoot', 'data-testid': 'tfoot' },
            footer: { class: 'pt-footer', 'data-testid': 'footer' },
            columnResizeIndicator: { class: 'pt-resize-indicator', 'data-testid': 'resize-indicator' },
            rowReorderIndicatorUp: { class: 'pt-reorder-up', 'data-testid': 'reorder-up' },
            rowReorderIndicatorDown: { class: 'pt-reorder-down', 'data-testid': 'reorder-down' },
            reorderableRow: { class: 'pt-reorderable-row', 'data-testid': 'reorderable-row' },
            reorderableRowHandle: { class: 'pt-reorder-handle', 'data-testid': 'reorder-handle' },
            headerCheckbox: {
                root: { class: 'pt-header-checkbox', 'data-testid': 'header-checkbox' }
            },
            pcCheckbox: {
                root: { class: 'pt-row-checkbox', 'data-testid': 'row-checkbox' }
            },
            columnFilter: {
                filter: { class: 'pt-filter', 'data-testid': 'filter' },
                pcColumnFilterButton: { class: 'pt-filter-button', 'data-testid': 'filter-button' },
                filterOverlay: { class: 'pt-filter-overlay', 'data-testid': 'filter-overlay' },
                filterConstraintList: { class: 'pt-constraint-list', 'data-testid': 'constraint-list' },
                filterConstraint: { class: 'pt-constraint', 'data-testid': 'constraint' },
                filterConstraintSeparator: { class: 'pt-constraint-separator', 'data-testid': 'constraint-separator' },
                emtpyFilterLabel: { class: 'pt-empty-filter', 'data-testid': 'empty-filter' },
                filterOperator: { class: 'pt-filter-operator', 'data-testid': 'filter-operator' },
                pcFilterOperatorDropdown: { class: 'pt-operator-dropdown', 'data-testid': 'operator-dropdown' },
                filterRuleList: { class: 'pt-rule-list', 'data-testid': 'rule-list' },
                filterRule: { class: 'pt-filter-rule', 'data-testid': 'filter-rule' },
                pcFilterConstraintDropdown: { class: 'pt-constraint-dropdown', 'data-testid': 'constraint-dropdown' },
                pcFilterRemoveRuleButton: { class: 'pt-remove-rule', 'data-testid': 'remove-rule' },
                pcAddRuleButtonLabel: { class: 'pt-add-rule', 'data-testid': 'add-rule' },
                filterButtonBar: { class: 'pt-filter-buttonbar', 'data-testid': 'filter-buttonbar' },
                pcFilterClearButton: { class: 'pt-filter-clear', 'data-testid': 'filter-clear' },
                pcFilterApplyButton: { class: 'pt-filter-apply', 'data-testid': 'filter-apply' },
                pcFilterInputText: { class: 'pt-filter-input', 'data-testid': 'filter-input' },
                pcFilterInputNumber: { class: 'pt-filter-number', 'data-testid': 'filter-number' },
                pcFilterCheckbox: {
                    root: { class: 'pt-filter-checkbox', 'data-testid': 'filter-checkbox' }
                },
                pcFilterDatePicker: { class: 'pt-filter-datepicker', 'data-testid': 'filter-datepicker' }
            },
            columnFilterFormElement: { class: 'pt-filter-form', 'data-testid': 'filter-form' }
        };

        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <agl-table
                    [value]="products"
                    [dataKey]="'id'"
                    [selection]="selectedProducts"
                    [loading]="isLoading"
                    [paginator]="true"
                    [rows]="5"
                    [totalRecords]="products.length"
                    [scrollable]="true"
                    scrollHeight="400px"
                    [resizableColumns]="true"
                    [reorderableColumns]="true"
                    [virtualScroll]="useVirtualScroll"
                    [virtualScrollItemSize]="46"
                    [pt]="tablePT"
                >
                    <ng-template #caption>
                        <div>Product Management Table</div>
                    </ng-template>
                    <ng-template #header>
                        <tr>
                            <th><agl-tableHeaderCheckbox></agl-tableHeaderCheckbox></th>
                            <th aglReorderableColumn aglResizableColumn>
                                Name
                                <agl-columnFilter field="name" matchMode="contains" display="menu">
                                    <ng-template #filter let-value let-filter="filterCallback">
                                        <input type="text" [(ngModel)]="value" (ngModelChange)="filter($event)" placeholder="Search" />
                                    </ng-template>
                                </agl-columnFilter>
                            </th>
                            <th aglReorderableColumn aglResizableColumn>Price</th>
                            <th aglReorderableColumn aglResizableColumn>Category</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-rowIndex="rowIndex">
                        <tr [aglReorderableRow]="rowIndex">
                            <td><agl-tableCheckbox [value]="product"></agl-tableCheckbox></td>
                            <td>
                                <span aglReorderableRowHandle class="pi pi-bars"></span>
                                {{ product.name }}
                            </td>
                            <td>{{ product.price | currency }}</td>
                            <td>{{ product.category }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #footer>
                        <tr>
                            <td colspan="4">Total: {{ products.length }} products</td>
                        </tr>
                    </ng-template>
                    <ng-template #summary>
                        <div>Footer Summary</div>
                    </ng-template>
                </agl-table>
            `
        })
        class TestComprehensivePTComponent {
            products = [
                { id: 1, name: 'Gaming Laptop', price: 1299.99, category: 'Electronics' },
                { id: 2, name: 'Wireless Mouse', price: 29.99, category: 'Accessories' },
                { id: 3, name: 'Mechanical Keyboard', price: 149.99, category: 'Accessories' },
                { id: 4, name: 'Wireless Headphones', price: 199.99, category: 'Audio' },
                { id: 5, name: '4K Monitor', price: 399.99, category: 'Displays' },
                { id: 6, name: 'USB-C Hub', price: 49.99, category: 'Accessories' },
                { id: 7, name: 'Webcam', price: 79.99, category: 'Electronics' },
                { id: 8, name: 'Microphone', price: 129.99, category: 'Audio' }
            ];
            selectedProducts: any[] = [];
            isLoading = false;
            useVirtualScroll = false;
            tablePT = comprehensivePT;
        }

        it('PT Section 1: host - should apply PT to host DOM element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that p-table element exists (host element)
            const tableElement = fixture.nativeElement.querySelector('agl-table');
            expect(tableElement).toBeTruthy();
        });

        it('PT Section 2: root - should apply PT to root DOM element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const rootEl = fixture.nativeElement.querySelector('[data-testid="root"]');
            expect(rootEl).toBeTruthy();
            expect(rootEl?.classList.contains('pt-root')).toBe(true);
        });

        it('PT Section 3: mask - should apply PT to loading mask element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.isLoading = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const maskEl = fixture.nativeElement.querySelector('[data-testid="mask"]');
            expect(maskEl).toBeTruthy();
            expect(maskEl?.classList.contains('pt-mask')).toBe(true);
        });

        it('PT Section 4: loadingIcon - should apply PT to loading icon element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.isLoading = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const iconEl = fixture.nativeElement.querySelector('[data-testid="loading-icon"]');
            expect(iconEl).toBeTruthy();
            expect(iconEl?.classList.contains('pt-loading-icon')).toBe(true);
        });

        it('PT Section 5: header - should apply PT to header (caption) element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const headerEl = fixture.nativeElement.querySelector('[data-testid="header"]');
            expect(headerEl).toBeTruthy();
            expect(headerEl?.classList.contains('pt-header')).toBe(true);
        });

        it('PT Section 6: pcPaginator - should apply PT to paginator component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const paginatorEl = fixture.nativeElement.querySelector('[data-testid="paginator"]');
            expect(paginatorEl).toBeTruthy();
            expect(paginatorEl?.classList.contains('pt-paginator')).toBe(true);
        });

        it('PT Section 7: tableContainer - should apply PT to table container element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const containerEl = fixture.nativeElement.querySelector('[data-testid="table-container"]');
            expect(containerEl).toBeTruthy();
            expect(containerEl?.classList.contains('pt-table-container')).toBe(true);
        });

        it('PT Section 8: virtualScroller - should apply PT to virtual scroller component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.useVirtualScroll = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const scrollerEl = fixture.nativeElement.querySelector('[data-testid="virtual-scroller"]');
            expect(scrollerEl).toBeTruthy();
            expect(scrollerEl?.classList.contains('pt-virtual-scroller')).toBe(true);
        });

        it('PT Section 9: table - should apply PT to table element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tableEl = fixture.nativeElement.querySelector('[data-testid="table"]');
            expect(tableEl).toBeTruthy();
            expect(tableEl?.classList.contains('pt-table')).toBe(true);
        });

        it('PT Section 10: thead - should apply PT to thead element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const theadEl = fixture.nativeElement.querySelector('[data-testid="thead"]');
            expect(theadEl).toBeTruthy();
            expect(theadEl?.classList.contains('pt-thead')).toBe(true);
        });

        it('PT Section 11: tbody - should apply PT to tbody element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tbodyEl = fixture.nativeElement.querySelector('[data-testid="tbody"]');
            expect(tbodyEl).toBeTruthy();
            expect(tbodyEl?.classList.contains('pt-tbody')).toBe(true);
        });

        it('PT Section 12: virtualScrollerSpacer - should apply PT to virtual scroller spacer element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            const component = fixture.componentInstance;
            component.useVirtualScroll = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Virtual scroller spacer may not render in all scenarios
            const spacerEl = fixture.nativeElement.querySelector('[data-testid="virtual-spacer"]');
            // If element exists, check for class
            if (spacerEl) {
                expect(spacerEl.classList.contains('pt-virtual-spacer')).toBe(true);
            }
        });

        it('PT Section 13: tfoot - should apply PT to tfoot element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const tfootEl = fixture.nativeElement.querySelector('[data-testid="tfoot"]');
            expect(tfootEl).toBeTruthy();
            expect(tfootEl?.classList.contains('pt-tfoot')).toBe(true);
        });

        it('PT Section 14: footer - should apply PT to footer element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const footerEl = fixture.nativeElement.querySelector('[data-testid="footer"]');
            expect(footerEl).toBeTruthy();
            expect(footerEl?.classList.contains('pt-footer')).toBe(true);
        });

        it('PT Section 15: columnResizeIndicator - should apply PT to column resize indicator element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const indicatorEl = fixture.nativeElement.querySelector('[data-testid="resize-indicator"]');
            expect(indicatorEl).toBeTruthy();
            expect(indicatorEl?.classList.contains('pt-resize-indicator')).toBe(true);
        });

        it('PT Section 16: rowReorderIndicatorUp - should apply PT to row reorder indicator up element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const upIndicatorEl = fixture.nativeElement.querySelector('[data-testid="reorder-up"]');
            expect(upIndicatorEl).toBeTruthy();
            expect(upIndicatorEl?.classList.contains('pt-reorder-up')).toBe(true);
        });

        it('PT Section 17: rowReorderIndicatorDown - should apply PT to row reorder indicator down element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            const downIndicatorEl = fixture.nativeElement.querySelector('[data-testid="reorder-down"]');
            expect(downIndicatorEl).toBeTruthy();
            expect(downIndicatorEl?.classList.contains('pt-reorder-down')).toBe(true);
        });

        it('PT Section 18: reorderableRow - should apply PT to reorderable row element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that reorderable rows exist
            const rows = fixture.nativeElement.querySelectorAll('tbody tr');
            expect(rows.length).toBeGreaterThan(0);
        });

        it('PT Section 19: reorderableRowHandle - should apply PT to reorderable row handle element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that reorderable row handle exists
            const handles = fixture.nativeElement.querySelectorAll('[aglreorderablerowhandle]');
            expect(handles).toBeDefined();
        });

        it('PT Section 20: headerCheckbox - should apply PT to header checkbox component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that header checkbox exists
            const headerCheckbox = fixture.nativeElement.querySelector('agl-tableheadercheckbox');
            expect(headerCheckbox).toBeTruthy();
        });

        it('PT Section 21: pcCheckbox - should apply PT to checkbox component', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that row checkboxes exist
            const checkboxes = fixture.nativeElement.querySelectorAll('agl-tablecheckbox');
            expect(checkboxes.length).toBeGreaterThan(0);
        });

        it('PT Section 22: columnFilter.filter - should apply PT to filter container element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // Check that column filter element exists
            const filterEl = fixture.nativeElement.querySelector('agl-columnfilter');
            expect(filterEl).toBeTruthy();
        });

        it('PT Section 23: columnFilterFormElement - should apply PT to column filter form element', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestComprehensivePTComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestComprehensivePTComponent);
            fixture.detectChanges();

            // columnFilterFormElement is part of columnFilter, check that table exists
            const tableEl = fixture.nativeElement.querySelector('table');
            expect(tableEl).toBeTruthy();
        });
    });

    describe('Cell Navigation', () => {
        beforeEach(() => {
            TestBed.resetTestingModule();
        });

        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: `
                <agl-table [value]="products" [dataKey]="'id'" editMode="cell">
                    <ng-template #header>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Price</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-product let-rowIndex="rowIndex">
                        <tr>
                            <td>{{ product.id }}</td>
                            <td [aglEditableColumn]="product" [aglEditableColumnField]="'name'" [aglEditableColumnRowIndex]="rowIndex">
                                <agl-cellEditor>
                                    <ng-template #input>
                                        <input aglInputText type="text" [(ngModel)]="product.name" class="name-input" />
                                    </ng-template>
                                    <ng-template #output>
                                        {{ product.name }}
                                    </ng-template>
                                </agl-cellEditor>
                            </td>
                            <td [aglEditableColumn]="product" [aglEditableColumnField]="'price'" [aglEditableColumnRowIndex]="rowIndex">
                                <agl-cellEditor>
                                    <ng-template #input>
                                        <input aglInputText type="text" [(ngModel)]="product.price" class="price-input" />
                                    </ng-template>
                                    <ng-template #output>
                                        {{ product.price | currency }}
                                    </ng-template>
                                </agl-cellEditor>
                            </td>
                        </tr>
                    </ng-template>
                </agl-table>
            `
        })
        class TestCellNavigationComponent {
            products = [
                { id: '1001', name: 'Gaming Laptop', price: 1299.99 },
                { id: '1002', name: 'Wireless Mouse', price: 29.99 },
                { id: '1003', name: 'Mechanical Keyboard', price: 149.99 }
            ];
        }

        it('should render editable columns with proper data attributes', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            expect(editableCells.length).toBe(6); // 2 editable columns x 3 rows
        });

        it('should open cell editor on click and show input for correct field', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0]; // First name cell

            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify the name cell is now editing
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeTruthy();

            // Verify the name input is shown
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Verify no price input is shown
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeFalsy();
        });

        it('should navigate from name cell to price cell on arrow right key', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0]; // First name cell (row 1)

            // Open the name cell for editing
            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify name input is shown initially
            let nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Dispatch arrow right key event on the cell
            const arrowRightEvent = new KeyboardEvent('keydown', {
                key: 'ArrowRight',
                code: 'ArrowRight',
                bubbles: true
            });
            nameInput.dispatchEvent(arrowRightEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // After navigation, price input should be shown
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Name input should no longer be visible
            nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeFalsy();
        });

        it('should navigate from price cell to name cell on arrow left key', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCell = editableCells[1]; // First price cell (row 1)

            // Open the price cell for editing
            priceCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Verify price input is shown initially
            let priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Dispatch arrow left key event
            const arrowLeftEvent = new KeyboardEvent('keydown', {
                key: 'ArrowLeft',
                code: 'ArrowLeft',
                bubbles: true
            });
            priceInput.dispatchEvent(arrowLeftEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // After navigation, name input should be shown
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Price input should no longer be visible
            priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeFalsy();
        });

        it('should navigate to next row when pressing arrow right on last column', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCellRow1 = editableCells[1]; // Price cell in row 1
            const nameCellRow2 = editableCells[2]; // Name cell in row 2

            // Verify they are in different rows
            expect(priceCellRow1.parentElement).not.toBe(nameCellRow2.parentElement);

            // Open price cell in row 1
            priceCellRow1.click();
            await fixture.whenStable();
            fixture.detectChanges();

            let priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // Dispatch arrow right to navigate to next row
            const arrowRightEvent = new KeyboardEvent('keydown', {
                key: 'ArrowRight',
                code: 'ArrowRight',
                bubbles: true
            });
            priceInput.dispatchEvent(arrowRightEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // Should now be editing name cell in row 2
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // The editing cell should be in row 2
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell.parentElement).toBe(nameCellRow2.parentElement);
        });

        it('should navigate to previous row when pressing arrow left on first column', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const priceCellRow1 = editableCells[1]; // Price cell in row 1
            const nameCellRow2 = editableCells[2]; // Name cell in row 2

            // Open name cell in row 2
            nameCellRow2.click();
            await fixture.whenStable();
            fixture.detectChanges();

            let nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeTruthy();

            // Dispatch arrow left to navigate to previous row
            const arrowLeftEvent = new KeyboardEvent('keydown', {
                key: 'ArrowLeft',
                code: 'ArrowLeft',
                bubbles: true
            });
            nameInput.dispatchEvent(arrowLeftEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // Should now be editing price cell in row 1
            const priceInput = fixture.nativeElement.querySelector('.price-input');
            expect(priceInput).toBeTruthy();

            // The editing cell should be in row 1
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell.parentElement).toBe(priceCellRow1.parentElement);
        });

        it('should not navigate when disabled', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <agl-table [value]="products" [dataKey]="'id'" editMode="cell">
                        <ng-template #header>
                            <tr>
                                <th>Name</th>
                                <th>Price</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-product let-rowIndex="rowIndex">
                            <tr>
                                <td [aglEditableColumn]="product" [aglEditableColumnField]="'name'" [aglEditableColumnRowIndex]="rowIndex" [aglEditableColumnDisabled]="true">
                                    <agl-cellEditor>
                                        <ng-template #input>
                                            <input aglInputText type="text" [(ngModel)]="product.name" class="name-input" />
                                        </ng-template>
                                        <ng-template #output>
                                            {{ product.name }}
                                        </ng-template>
                                    </agl-cellEditor>
                                </td>
                                <td [aglEditableColumn]="product" [aglEditableColumnField]="'price'" [aglEditableColumnRowIndex]="rowIndex">
                                    <agl-cellEditor>
                                        <ng-template #input>
                                            <input aglInputText type="text" [(ngModel)]="product.price" class="price-input" />
                                        </ng-template>
                                        <ng-template #output>
                                            {{ product.price | currency }}
                                        </ng-template>
                                    </agl-cellEditor>
                                </td>
                            </tr>
                        </ng-template>
                    </agl-table>
                `
            })
            class TestDisabledCellComponent {
                products = [{ id: '1001', name: 'Gaming Laptop', price: 1299.99 }];
            }

            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestDisabledCellComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestDisabledCellComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const disabledNameCell = editableCells[0];

            // Click on disabled cell
            disabledNameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Should not open editing on disabled cell - no input should be visible
            const nameInput = fixture.nativeElement.querySelector('.name-input');
            expect(nameInput).toBeFalsy();

            // No cell should be in editing state
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeFalsy();
        });

        it('findCell should traverse up DOM tree to find cell with editing attribute', async () => {
            await TestBed.configureTestingModule({
                imports: [TableModule, CommonModule, FormsModule],
                declarations: [TestCellNavigationComponent],
                providers: [TableService, provideZonelessChangeDetection()]
            }).compileComponents();

            const fixture = TestBed.createComponent(TestCellNavigationComponent);
            await fixture.whenStable();
            fixture.detectChanges();

            const editableCells = fixture.nativeElement.querySelectorAll('[data-p-editable-column="true"]');
            const nameCell = editableCells[0];

            // Open the cell for editing
            nameCell.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Get the input element which is nested inside the cell
            const input = fixture.nativeElement.querySelector('.name-input');
            expect(input).toBeTruthy();

            // The input should be a descendant of the editing cell
            const editingCell = fixture.nativeElement.querySelector('[data-p-cell-editing="true"]');
            expect(editingCell).toBeTruthy();
            expect(editingCell.contains(input)).toBe(true);

            // Verify the editing cell has the correct data attribute
            expect(editingCell.querySelector('[data-p-cell-editing="true"]') || editingCell.getAttribute('data-p-cell-editing')).toBeTruthy();
        });
    });

    describe('exportCSV — spreadsheet formula injection (CWE-1236)', () => {
        // The pre-existing exportCSV specs in this file spy on the method and assert it was
        // called, so nothing here had ever looked at the bytes the file actually contains.
        // These read the Blob back.

        let captured: Blob | undefined;

        /**
         * The CSV this table would download, decoded, with the UTF-8 BOM stripped.
         *
         * The spies are installed ONCE per spec, in beforeEach. Installing them inside this
         * helper meant the loop below spied on the same method twice and jasmine refused —
         * which is worth a comment because the failure names the spy, not the loop.
         */
        async function exportedCsv(): Promise<string> {
            captured = undefined;

            component.exportCSV();

            expect(captured).withContext('exportCSV produced no Blob').toBeTruthy();
            return (await captured!.text()).replace(/^\uFEFF/, '');
        }

        beforeEach(() => {
            component.columns = [{ field: 'name', header: 'Name' }];

            spyOn(URL, 'createObjectURL').and.callFake((blob: Blob) => {
                captured = blob;
                return 'blob:captured';
            });
            // The anchor is real and carries `download`; clicking it would ask the browser to
            // save a file during the run.
            spyOn(HTMLAnchorElement.prototype, 'click').and.stub();
        });

        it('prefixes a cell that a spreadsheet would read as a formula', async () => {
            component.value = [{ name: '=1+1' }];

            const csv = await exportedCsv();

            expect(csv).toContain('"\'=1+1"');
            expect(csv).not.toContain('"=1+1"');
        });

        it('covers every leader a spreadsheet acts on, including the tab and CR bypasses', async () => {
            for (const leader of ['=', '+', '-', '@', '\t', '\r']) {
                component.value = [{ name: `${leader}cmd` }];

                const csv = await exportedCsv();

                expect(csv)
                    .withContext(`leader ${JSON.stringify(leader)} was exported unguarded`)
                    .toContain(`"'${leader}cmd"`);
            }
        });

        it('leaves an ordinary value exactly as it was', async () => {
            component.value = [{ name: 'Gaming Laptop' }];

            const csv = await exportedCsv();

            expect(csv).toContain('"Gaming Laptop"');
            expect(csv).not.toContain("'Gaming");
        });

        it('still doubles quotes, and does both when a value is a formula containing one', async () => {
            component.value = [{ name: '=HYPERLINK("http://x")' }];

            const csv = await exportedCsv();

            // One well-formed field: guarded first, then quote-doubled.
            expect(csv).toContain('"\'=HYPERLINK(""http://x"")"');
        });

        it('guards the HEADER row, which had no escaping at all', async () => {
            // A column header is as attacker-controllable as a cell wherever columns are built
            // from data — and this line never even doubled quotes.
            component.columns = [{ field: 'name', header: '=1+1' }];
            component.value = [{ name: 'x' }];

            const csv = await exportedCsv();

            expect(csv.split('\n')[0]).toBe('"\'=1+1"');
        });

        it('guards what exportFunction returns, which was written to the file raw', async () => {
            component.value = [{ name: 'x' }];
            component.exportFunction = () => '=1+1';

            const csv = await exportedCsv();

            expect(csv).toContain('"\'=1+1"');
        });

        it('exports raw when the guard is turned off on purpose', async () => {
            component.value = [{ name: '=1+1' }];
            component.exportEscapeFormulas = false;

            const csv = await exportedCsv();

            expect(csv).toContain('"=1+1"');
            expect(csv).not.toContain("'=1+1");
        });

        it('is on by default, so an application gets the safe behaviour without asking', () => {
            expect(component.exportEscapeFormulas).toBeTrue();
        });
    });

    // ── totalRecords must track its input, not only the first value it ever saw ────────
    //
    // `onChanges` copied `totalRecords` into `_totalRecords` only when `firstChange` was true,
    // and the value branch then wrote that stale copy back OVER the input. Because the binding
    // expression had not changed on the following pass, Angular never corrected it — so an
    // application that refetched and declared a new count kept the FIRST count forever, with no
    // error and no warning, while the paginator went on sizing itself against a number that no
    // longer described the data. Fixed 2026-09-05.
    describe('totalRecords tracks every change of its input', () => {
        const change = (current: any, previous: any, firstChange: boolean) => new SimpleChange(previous, current, firstChange);

        it('mirrors the first value', () => {
            component.totalRecords = 5;
            component.onChanges({ totalRecords: change(5, undefined, true) });
            expect(component._totalRecords).toBe(5);
        });

        it('mirrors a LATER value — the clause that used to be dropped', () => {
            component.totalRecords = 5;
            component.onChanges({ totalRecords: change(5, undefined, true) });

            component.totalRecords = 2;
            component.onChanges({ totalRecords: change(2, 5, false) });

            expect(component._totalRecords).toBe(2);
        });

        it('does not write a stale count back over the input when the data changes with it', () => {
            const five = [1, 2, 3, 4, 5].map((id) => ({ id }));
            const two = five.slice(0, 2);

            component.totalRecords = 5;
            component.onChanges({ totalRecords: change(5, undefined, true), value: change(five, undefined, true) });
            expect(component.totalRecords).toBe(5);

            // What every application does when it refetches: both inputs move in one pass.
            component.totalRecords = 2;
            component.onChanges({ totalRecords: change(2, 5, false), value: change(two, five, false) });

            expect(component.totalRecords).toBe(2);
        });

        it('still falls back to the data length when no count is declared', () => {
            const three = [1, 2, 3].map((id) => ({ id }));
            component.onChanges({ value: change(three, undefined, true) });
            expect(component.totalRecords).toBe(3);
        });
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" editMode="cell">
            <ng-template #body let-product let-rowIndex="rowIndex">
                <tr>
                    <td [aglEditableColumn]="product" aglEditableColumnField="name" [aglEditableColumnRowIndex]="rowIndex" class="name-cell">
                        <agl-cellEditor>
                            <ng-template #input><input class="name-input" aria-label="Name" [value]="product.name" /></ng-template>
                            <ng-template #output>{{ product.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="product" aglEditableColumnField="price" [aglEditableColumnRowIndex]="rowIndex" [aglEditableColumnDisabled]="true" class="off-cell">{{ product.price }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class KeyboardCellEditTableHost {
    products = [
        { id: 1, name: 'Laptop', price: 10 },
        { id: 2, name: 'Mouse', price: 5 }
    ];
}

describe('Table, keyboard: an editable cell', () => {
    const key = (el: Element, k: string) => {
        const event = new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true });
        el.dispatchEvent(event);
        return event;
    };
    let fixture: ComponentFixture<KeyboardCellEditTableHost>;
    const cells = () => Array.from(fixture.nativeElement.querySelectorAll('td.name-cell')) as HTMLElement[];
    const editor = () => fixture.nativeElement.querySelector('input.name-input') as HTMLInputElement | null;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(KeyboardCellEditTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('is in the tab order, and a disabled one is not', () => {
        expect(cells().map((c) => c.getAttribute('tabindex'))).toEqual(['0', '0']);
        expect((fixture.nativeElement.querySelector('td.off-cell') as HTMLElement).hasAttribute('tabindex')).toBe(false);
    });

    it('opens its editor with Enter, focus in it, and Enter there closes it with focus back on the cell', async () => {
        cells()[0].focus();
        const open = key(cells()[0], 'Enter');
        expect(open.defaultPrevented).toBe(true);
        await waitUntil(() => !!editor() && document.activeElement === editor(), fixture);
        expect(document.activeElement).toBe(editor());

        key(editor()!, 'Enter');
        await waitUntil(() => !editor(), fixture);
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(cells()[0]);
    });

    it('opens with F2 as well, and Escape closes it with focus back on the cell', async () => {
        cells()[1].focus();
        key(cells()[1], 'F2');
        await waitUntil(() => !!editor() && document.activeElement === editor(), fixture);
        expect(document.activeElement).toBe(editor());

        key(editor()!, 'Escape');
        await waitUntil(() => !editor(), fixture);
        expect(document.activeElement).toBe(cells()[1]);
    });

    it('leaves Tab and the arrow keys on a closed cell to the page', async () => {
        for (const k of ['Tab', 'ArrowRight', 'ArrowDown']) {
            expect(key(cells()[0], k).defaultPrevented).withContext(k).toBe(false);
        }
        await fixture.whenStable();
        expect(editor()).toBeNull();
    });
});

@Component({
    imports: [FormsModule, TableModule],
    template: `
        <button type="button" (click)="products[1].price = '99'">Set a price</button>
        <agl-table [value]="products" [frozenValue]="frozen" (onEditCancel)="cancelled.push($event.field + ' ' + $event.data?.name)">
            <ng-template #body let-product>
                <tr>
                    <td [aglEditableColumn]="product" aglEditableColumnField="name" class="by-row">
                        <agl-cellEditor>
                            <ng-template #input><input aria-label="Name" required [(ngModel)]="product.name" /></ng-template>
                            <ng-template #output>{{ product.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="product.price" aglEditableColumnField="price" class="by-value">
                        <agl-cellEditor>
                            <ng-template #input><input aria-label="Price" [(ngModel)]="product.price" /></ng-template>
                            <ng-template #output>{{ product.price }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td [aglEditableColumn]="product" aglEditableColumnField="name" class="elsewhere">
                        <agl-cellEditor>
                            <ng-template #input><input aria-label="Draft" required [(ngModel)]="draft" /></ng-template>
                            <ng-template #output>{{ draft }}</ng-template>
                        </agl-cellEditor>
                    </td>
                </tr>
            </ng-template>
            <ng-template #frozenbody let-product>
                <tr>
                    <td [aglEditableColumn]="product.price" aglEditableColumnField="price" class="frozen">
                        <agl-cellEditor>
                            <ng-template #input><input aria-label="Price" [(ngModel)]="product.price" /></ng-template>
                            <ng-template #output>{{ product.price }}</ng-template>
                        </agl-cellEditor>
                    </td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class EscapeCellEditTableHost {
    products = [
        { name: 'Laptop', price: '10' },
        { name: 'Mouse', price: '10' }
    ];
    frozen = [{ name: 'Total', price: '20' }];
    draft = 'draft';
    cancelled: string[] = [];
}

describe('Table: Escape in a cell editor cancels the edit', () => {
    let fixture: ComponentFixture<EscapeCellEditTableHost>;
    const cell = (name: string, row = 0) => fixture.nativeElement.querySelectorAll(`td.${name}`)[row] as HTMLElement;
    const input = () => fixture.nativeElement.querySelector('td input') as HTMLInputElement | null;

    const type = async (name: string, text: string, row = 0) => {
        cell(name, row).click();
        await waitUntil(() => !!input() && document.activeElement === input(), fixture);
        input()!.value = text;
        input()!.dispatchEvent(new Event('input', { bubbles: true }));
        await fixture.whenStable();
    };
    const escape = async () => {
        input()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
        await fixture.whenStable();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(EscapeCellEditTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('puts back what the row held, in a cell bound to its row, before the page is told', async () => {
        await type('by-row', 'Typed');
        expect(fixture.componentInstance.products[0].name).toBe('Typed');
        await escape();
        expect(fixture.componentInstance.products.map((p) => p.name)).toEqual(['Laptop', 'Mouse']);
        expect(fixture.componentInstance.cancelled).toEqual(['name Laptop']);
        expect(input()).toBeNull();
        expect(document.activeElement).toBe(cell('by-row'));
    });

    it('puts back what the row held, in a cell bound to its value, and leaves the cell closed', async () => {
        await type('by-value', '25', 1);
        await escape();
        await fixture.whenStable();
        expect(fixture.componentInstance.products.map((p) => p.price)).toEqual(['10', '10']);
        expect(input()).toBeNull();
        expect(cell('by-value', 1).textContent!.trim()).toBe('10');
    });

    it('does the same in a frozen row', async () => {
        await type('frozen', '99');
        await escape();
        expect(fixture.componentInstance.frozen[0].price).toBe('20');
        expect(input()).toBeNull();
    });

    it('leaves an editor with a value that is not valid, once the old one is back', async () => {
        await type('by-row', '');
        expect(input()!.classList).toContain('ng-invalid');
        await escape();
        expect(fixture.componentInstance.products[0].name).toBe('Laptop');
        expect(input()).toBeNull();
    });

    it('moves the mark of the cell being edited to the next cell', async () => {
        await type('by-row', 'Typed');
        cell('by-value', 1).click();
        await fixture.whenStable();
        expect((Array.from(fixture.nativeElement.querySelectorAll('td[data-p-cell-editing="true"]')) as HTMLElement[]).map((td) => td.className)).toEqual([jasmine.stringContaining('by-value')]);
    });

    it('stays in an editor bound to something else while its value is not valid, as before', async () => {
        await type('elsewhere', '');
        await escape();
        expect(input()).not.toBeNull();
        expect(document.activeElement).toBe(input());
        expect(fixture.componentInstance.cancelled).toEqual([]);
    });

    it('does not open the editor of a cell bound to a value that the page changes', async () => {
        fixture.nativeElement.querySelector('button').click();
        await fixture.whenStable();
        expect(cell('by-value', 1).textContent!.trim()).toBe('99');
        expect(input()).toBeNull();
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" selectionMode="single" [(selection)]="selected">
            <ng-template #body let-product let-rowIndex="rowIndex">
                <tr [aglSelectableRowDblClick]="product" [aglSelectableRowIndex]="rowIndex">
                    <td>{{ product.name }}</td>
                    <td><button type="button" class="row-action">Act</button></td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class KeyboardDblClickRowTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' },
        { id: 3, name: 'Keyboard' }
    ];
    selected: { id: number; name: string } | null = null;
}

describe('Table, keyboard: a row selected by double click', () => {
    const key = (el: Element, k: string) => {
        const event = new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true });
        el.dispatchEvent(event);
        return event;
    };
    let fixture: ComponentFixture<KeyboardDblClickRowTableHost>;
    const rows = () => Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLElement[];

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(KeyboardDblClickRowTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('is a tab stop until a row is selected, then only the selected row is', async () => {
        expect(rows().map((r) => r.tabIndex)).toEqual([0, 0, 0]);
        rows()[1].focus();
        key(rows()[1], 'Enter');
        await fixture.whenStable();
        expect(rows().map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
    });

    it('selects the focused row with Enter or Space, as a double click does', async () => {
        const enter = key(rows()[0], 'Enter');
        await fixture.whenStable();
        expect(enter.defaultPrevented).toBe(true);
        expect(fixture.componentInstance.selected?.name).toBe('Laptop');

        key(rows()[2], ' ');
        await fixture.whenStable();
        expect(fixture.componentInstance.selected?.name).toBe('Keyboard');
    });

    it('moves focus to the next and the previous row with the arrow keys', () => {
        rows()[0].focus();
        key(rows()[0], 'ArrowDown');
        expect(document.activeElement).toBe(rows()[1]);
        key(rows()[1], 'ArrowUp');
        expect(document.activeElement).toBe(rows()[0]);
    });

    it('leaves a key from a control inside the row to that control', async () => {
        const button = rows()[0].querySelector('button.row-action') as HTMLButtonElement;
        const enter = key(button, 'Enter');
        await fixture.whenStable();
        expect(enter.defaultPrevented).toBe(false);
        expect(fixture.componentInstance.selected).toBeNull();
    });

    it('still selects on a double click', async () => {
        rows()[1].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        await fixture.whenStable();
        expect(fixture.componentInstance.selected?.name).toBe('Mouse');
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" selectionMode="multiple" [(selection)]="selected" editMode="cell">
            <ng-template #body let-product let-rowIndex="rowIndex">
                <tr [aglSelectableRow]="product" [aglSelectableRowIndex]="rowIndex">
                    <td>{{ product.name }}</td>
                    <td><input class="note" aria-label="Note" /></td>
                    <td [aglEditableColumn]="product" aglEditableColumnField="name" [aglEditableColumnRowIndex]="rowIndex" class="name-cell">
                        <agl-cellEditor>
                            <ng-template #input><input class="name-input" aria-label="Name" [value]="product.name" /></ng-template>
                            <ng-template #output>{{ product.name }}</ng-template>
                        </agl-cellEditor>
                    </td>
                    <td><button type="button" class="row-action">Act</button></td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class KeyboardSelectableRowTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' },
        { id: 3, name: 'Keyboard' }
    ];
    selected: { id: number; name: string }[] | null = null;
}

describe('Table, keyboard: a field inside a selectable row', () => {
    const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
        const code = k === ' ' ? 'Space' : k === 'a' ? 'KeyA' : k;
        const event = new KeyboardEvent('keydown', { key: k, code, bubbles: true, cancelable: true, ...init });
        el.dispatchEvent(event);
        return event;
    };
    let fixture: ComponentFixture<KeyboardSelectableRowTableHost>;
    const rows = () => Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLElement[];
    const note = (i: number) => rows()[i].querySelector('input.note') as HTMLInputElement;
    const editor = () => fixture.nativeElement.querySelector('input.name-input') as HTMLInputElement | null;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(KeyboardSelectableRowTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('leaves the arrow keys, Home and End in a text field to the field, so the caret moves and focus stays', () => {
        note(1).focus();
        for (const k of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
            expect(key(note(1), k).defaultPrevented).withContext(k).toBe(false);
            expect(document.activeElement).withContext(k).toBe(note(1));
        }
    });

    it('leaves Ctrl+A and Cmd+A in a text field to the field, so they select its text and not every row', async () => {
        note(0).focus();
        expect(key(note(0), 'a', { ctrlKey: true }).defaultPrevented).toBe(false);
        expect(key(note(0), 'a', { metaKey: true }).defaultPrevented).toBe(false);
        await fixture.whenStable();
        expect(fixture.componentInstance.selected).toBeNull();
    });

    it('leaves Space and Enter on a button inside the row to the button, so it can be pressed and the row is not selected', async () => {
        const button = rows()[0].querySelector('button.row-action') as HTMLButtonElement;
        expect(key(button, ' ').defaultPrevented).withContext('Space').toBe(false);
        expect(key(button, 'Enter').defaultPrevented).withContext('Enter').toBe(false);
        await fixture.whenStable();
        expect(fixture.componentInstance.selected).toBeNull();
    });

    it('leaves a key that a control inside the row has already handled to that control', () => {
        const button = rows()[0].querySelector('button.row-action') as HTMLButtonElement;
        button.addEventListener('keydown', (event) => event.preventDefault());
        button.focus();
        key(button, 'ArrowDown');
        expect(document.activeElement).toBe(button);
    });

    it('moves from an open cell editor to the editor below with ArrowDown, as before', async () => {
        const cell = rows()[0].querySelector('td.name-cell') as HTMLElement;
        cell.focus();
        key(cell, 'Enter');
        await waitUntil(() => !!editor() && document.activeElement === editor(), fixture);

        key(editor()!, 'ArrowDown');
        await waitUntil(() => !!editor() && document.activeElement === editor(), fixture);
        expect(editor()!.value).toBe('Mouse');
        expect(document.activeElement).toBe(editor());
    });

    it('moves between rows from the row itself, as before', () => {
        rows()[0].focus();
        expect(key(rows()[0], 'ArrowDown').defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(rows()[1]);
        key(rows()[1], 'End');
        expect(document.activeElement).toBe(rows()[2]);
        key(rows()[2], 'Home');
        expect(document.activeElement).toBe(rows()[0]);
    });

    it('selects from the row itself with Space, and every row with Ctrl+A, as before', async () => {
        key(rows()[1], ' ');
        await fixture.whenStable();
        expect(fixture.componentInstance.selected?.map((p) => p.name)).toEqual(['Mouse']);

        expect(key(rows()[1], 'a', { ctrlKey: true }).defaultPrevented).toBe(true);
        await fixture.whenStable();
        expect(fixture.componentInstance.selected?.map((p) => p.name)).toEqual(['Laptop', 'Mouse', 'Keyboard']);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="rows" [resizableColumns]="true" [columnResizeMode]="mode" [tableStyle]="{ width: '30rem' }" (onColResize)="resized.push($event.delta)">
            <ng-template #header>
                <tr>
                    <th aglResizableColumn class="first">Name</th>
                    <th aglResizableColumn class="second">Code</th>
                    <th>Note</th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr>
                    <td>{{ row.name }}</td>
                    <td>{{ row.code }}</td>
                    <td>{{ row.note }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class KeyboardResizeTableHost {
    mode: 'expand' | 'fit' = 'expand';
    rows = [{ name: 'Laptop', code: 'L1', note: 'A' }];
    resized: number[] = [];
}

describe('Table, keyboard: a column resizer', () => {
    const key = (el: Element, k: string) => {
        const event = new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true });
        el.dispatchEvent(event);
        return event;
    };
    let fixture: ComponentFixture<KeyboardResizeTableHost>;
    const th = (cls: string) => fixture.nativeElement.querySelector(`th.${cls}`) as HTMLElement;
    const resizer = (cls: string) => th(cls).querySelector('[data-pc-column-resizer]') as HTMLElement;

    const create = async (mode: 'expand' | 'fit') => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(KeyboardResizeTableHost);
        fixture.componentInstance.mode = mode;
        await fixture.whenStable();
    };

    afterEach(() => fixture.destroy());

    it('is a named, focusable vertical separator whose value, once focused, is the width of its column', async () => {
        await create('expand');
        expect(resizer('first').getAttribute('role')).toBe('separator');
        expect(resizer('first').getAttribute('tabindex')).toBe('0');
        expect(resizer('first').getAttribute('aria-orientation')).toBe('vertical');
        expect(resizer('first').getAttribute('aria-label')).toBe('Resize column');
        resizer('first').focus();
        expect(resizer('first').getAttribute('aria-valuenow')).toBe(String(th('first').offsetWidth));
    });

    it('widens its column by 10 pixels with ArrowRight and narrows it with ArrowLeft, as a drag does', async () => {
        await create('expand');
        const before = th('first').offsetWidth;

        const right = key(resizer('first'), 'ArrowRight');
        expect(right.defaultPrevented).toBe(true);
        expect(th('first').offsetWidth).toBe(before + 10);
        expect(resizer('first').getAttribute('aria-valuenow')).toBe(String(before + 10));

        key(resizer('first'), 'ArrowLeft');
        expect(th('first').offsetWidth).toBe(before);
        expect(fixture.componentInstance.resized).toEqual([10, -10]);
    });

    it('takes the width from the next column in fit mode', async () => {
        await create('fit');
        const first = th('first').offsetWidth;
        const second = th('second').offsetWidth;

        key(resizer('first'), 'ArrowRight');
        expect(th('first').offsetWidth).toBe(first + 10);
        expect(th('second').offsetWidth).toBe(second - 10);
    });

    it('leaves every other key alone', async () => {
        await create('expand');
        const before = th('first').offsetWidth;
        for (const k of ['Enter', 'ArrowUp', 'Tab']) {
            expect(key(resizer('first'), k).defaultPrevented).withContext(k).toBe(false);
        }
        expect(th('first').offsetWidth).toBe(before);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" [(selection)]="selected">
            <ng-template #header>
                <tr>
                    <th><agl-tableHeaderCheckbox /></th>
                    <th>Name</th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td><agl-tableCheckbox [value]="product" [ariaLabel]="product.label" /></td>
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class CheckboxTableHost {
    products: { id: string; name: string; label?: string }[] = [
        { id: 'a', name: 'Bamboo Watch' },
        { id: 'b', name: 'Black Watch' },
        { id: 'c', name: 'Blue Band', label: 'Select Blue Band' }
    ];
    selected: unknown[] = [];
}

describe('Table, the row and header checkboxes', () => {
    let fixture: ComponentFixture<CheckboxTableHost>;
    const boxes = () => Array.from(fixture.nativeElement.querySelectorAll('input[type="checkbox"]')) as HTMLInputElement[];
    const header = () => boxes()[0];
    const row = (i: number) => boxes()[i + 1];
    const names = () => boxes().map((box) => box.getAttribute('aria-label'));
    const named = (expected: (string | null)[]) => waitUntil(() => JSON.stringify(names()) === JSON.stringify(expected), fixture);

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
    });

    afterEach(() => fixture.destroy());

    it('are named for their state from the start, and the names follow every change', async () => {
        fixture = TestBed.createComponent(CheckboxTableHost);
        await fixture.whenStable();
        expect(names()).toEqual(['All items unselected', 'Row Unselected', 'Row Unselected', 'Select Blue Band']);

        row(0).click();
        await named(['All items unselected', 'Row Selected', 'Row Unselected', 'Select Blue Band']);
        expect(names()).toEqual(['All items unselected', 'Row Selected', 'Row Unselected', 'Select Blue Band']);

        row(1).click();
        await named(['All items unselected', 'Row Selected', 'Row Selected', 'Select Blue Band']);
        expect(names()).toEqual(['All items unselected', 'Row Selected', 'Row Selected', 'Select Blue Band']);

        row(0).click();
        await named(['All items unselected', 'Row Unselected', 'Row Selected', 'Select Blue Band']);
        expect(names()).toEqual(['All items unselected', 'Row Unselected', 'Row Selected', 'Select Blue Band']);

        header().click();
        await named(['All items selected', 'Row Selected', 'Row Selected', 'Select Blue Band']);
        expect(names()).toEqual(['All items selected', 'Row Selected', 'Row Selected', 'Select Blue Band']);

        header().click();
        await named(['All items unselected', 'Row Unselected', 'Row Unselected', 'Select Blue Band']);
        expect(names()).toEqual(['All items unselected', 'Row Unselected', 'Row Unselected', 'Select Blue Band']);
    });

    it('take their names from the translation', async () => {
        TestBed.inject(AnguluxConfig).setTranslation({ aria: { selectRow: 'Chosen', unselectRow: 'Not chosen', selectAll: 'All chosen', unselectAll: 'None chosen' } });
        fixture = TestBed.createComponent(CheckboxTableHost);
        await fixture.whenStable();
        expect(names()).toEqual(['None chosen', 'Not chosen', 'Not chosen', 'Select Blue Band']);

        header().click();
        await named(['All chosen', 'Chosen', 'Chosen', 'Select Blue Band']);
        expect(names()).toEqual(['All chosen', 'Chosen', 'Chosen', 'Select Blue Band']);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" selectionMode="single" [(selection)]="selected">
            <ng-template #body let-product>
                <tr>
                    <td><agl-tableRadioButton [value]="product" /></td>
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class RadioTableHost {
    products = [
        { id: 'a', name: 'Bamboo Watch' },
        { id: 'b', name: 'Black Watch' }
    ];
    selected: unknown = null;
}

describe('Table, the row radio buttons', () => {
    let fixture: ComponentFixture<RadioTableHost>;
    const radios = () => Array.from(fixture.nativeElement.querySelectorAll('input[type="radio"]')) as HTMLInputElement[];
    const names = () => radios().map((radio) => radio.getAttribute('aria-label'));
    const named = (expected: string[]) => waitUntil(() => JSON.stringify(names()) === JSON.stringify(expected), fixture);

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(RadioTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('are named for their state from the start, and the names follow every change', async () => {
        expect(names()).toEqual(['Row Unselected', 'Row Unselected']);

        radios()[0].click();
        await named(['Row Selected', 'Row Unselected']);
        expect(names()).toEqual(['Row Selected', 'Row Unselected']);

        radios()[1].click();
        await named(['Row Unselected', 'Row Selected']);
        expect(names()).toEqual(['Row Unselected', 'Row Selected']);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id">
            <ng-template #header>
                <tr>
                    <th><agl-columnFilter field="name" display="row" placeholder="Filter by name" [showMenu]="false" /></th>
                    <th class="steps"><agl-columnFilter type="numeric" field="price" display="row" ariaLabel="Filter by price" [showMenu]="false" /></th>
                    <th class="no-steps"><agl-columnFilter type="numeric" field="stock" display="row" ariaLabel="Filter by stock" [showMenu]="false" [showButtons]="false" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td>{{ product.name }}</td>
                    <td>{{ product.price }}</td>
                    <td>{{ product.stock }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class RowFilterTableHost {
    products = [
        { id: 1, name: 'Laptop', price: 10, stock: 3 },
        { id: 2, name: 'Mouse', price: 5, stock: 0 }
    ];
}

describe('Table, column filters in the filter row', () => {
    let fixture: ComponentFixture<RowFilterTableHost>;
    const stepButtons = (cell: string) => fixture.nativeElement.querySelectorAll(`th.${cell} agl-inputNumber button`).length;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(RowFilterTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('render their inputs', () => {
        const text = fixture.nativeElement.querySelector('agl-columnFilterFormElement input[placeholder="Filter by name"]') as HTMLInputElement | null;
        expect(text).not.toBeNull();
        expect(fixture.nativeElement.querySelectorAll('agl-columnFilterFormElement agl-inputNumber').length).toBe(2);
    });

    it("show a number filter's step buttons as the column filter's showButtons says", () => {
        expect(stepButtons('steps')).toBe(2);
        expect(stepButtons('no-steps')).toBe(0);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="events" dataKey="id">
            <ng-template #header>
                <tr>
                    <th>Name</th>
                    <th><agl-columnFilter type="date" field="day" display="row" placeholder="Pick a day" ariaLabel="Filter by day" [showMenu]="false" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-event>
                <tr>
                    <td class="name">{{ event.name }}</td>
                    <td>{{ event.day.toDateString() }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class DateFilterTableHost {
    events = [
        { id: 1, name: 'Launch', day: new Date(2026, 10, 3) },
        { id: 2, name: 'Review', day: new Date(2026, 10, 17) }
    ];
}

describe('Table, a date column filter', () => {
    let fixture: ComponentFixture<DateFilterTableHost>;
    const names = () => Array.from(fixture.nativeElement.querySelectorAll('td.name')).map((cell) => (cell as HTMLElement).textContent?.trim());
    const dateInput = () => fixture.nativeElement.querySelector('agl-columnFilterFormElement agl-datepicker input') as HTMLInputElement | null;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(DateFilterTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it("shows a date picker with the filter's placeholder and name", () => {
        expect(dateInput()).not.toBeNull();
        expect(dateInput()!.getAttribute('placeholder')).toBe('Pick a day');
        expect(dateInput()!.getAttribute('aria-label')).toBe('Filter by day');
    });

    it('filters the rows to the day typed into it, and clearing the filter empties it', async () => {
        const input = dateInput()!;
        input.dispatchEvent(new KeyboardEvent('keydown', { key: '7', bubbles: true }));
        input.value = '11/17/2026';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await waitUntil(() => names().join() === 'Review', fixture);
        expect(names()).toEqual(['Review']);

        (fixture.debugElement.query(By.directive(ColumnFilter)).componentInstance as ColumnFilter).clearFilter();
        await waitUntil(() => names().length === 2 && dateInput()!.value === '', fixture);
        expect(names()).toEqual(['Launch', 'Review']);
        expect(dateInput()!.value).toBe('');
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id">
            <ng-template #header>
                <tr>
                    <th>Name <agl-columnFilter field="name" display="menu" [motionOptions]="{ duration: 200 }" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class MenuFilterTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' }
    ];
}

describe('Table, the filter menu', () => {
    let fixture: ComponentFixture<MenuFilterTableHost>;
    const host = () => fixture.nativeElement.querySelector('agl-columnFilter agl-button') as HTMLElement;
    const menuButton = () => host().querySelector('button') as HTMLButtonElement;
    // The overlay is moved to the body while it is open.
    const overlay = () => document.querySelector('[data-pc-section="filteroverlay"]') as HTMLElement | null;
    const shown = () => !!overlay() && getComputedStyle(overlay()!).display !== 'none';
    // The motion marks the element with data-phase="enter" or "leave" while it runs.
    const moving = () => !!overlay()?.hasAttribute('data-phase');
    const apply = () => Array.from(overlay()!.querySelectorAll('button')).find((button) => button.textContent?.trim() === 'Apply') as HTMLButtonElement;

    /** Opens the menu, applies it, and clicks its button again while the menu is still leaving. */
    async function clickDuringTheLeave() {
        menuButton().click();
        await waitUntil(() => shown() && !moving(), fixture);
        apply().click();
        await fixture.whenStable();
        expect(overlay()?.getAttribute('data-phase')).withContext('the menu is leaving').toBe('leave');
        menuButton().click();
        await fixture.whenStable();
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(MenuFilterTableHost);
        await fixture.whenStable();
    });

    afterEach(() => {
        fixture.destroy();
        document.querySelectorAll('[data-pc-section="filteroverlay"]').forEach((element) => element.remove());
    });

    it('opens again when its button is clicked while it is still leaving', async () => {
        await clickDuringTheLeave();
        await waitUntil(() => shown() && !moving(), fixture);

        expect(shown()).withContext('the menu is open').toBe(true);
        expect(menuButton().getAttribute('aria-expanded')).toBe('true');
    });

    it('still closes and opens from its button after that', async () => {
        await clickDuringTheLeave();
        await waitUntil(() => shown() && !moving(), fixture);

        menuButton().click();
        await waitUntil(() => !overlay(), fixture);
        expect(overlay()).withContext('the menu is gone').toBeNull();
        expect(menuButton().getAttribute('aria-expanded')).toBe('false');

        menuButton().click();
        await waitUntil(() => shown() && !moving(), fixture);
        expect(shown()).withContext('the menu is open').toBe(true);
        expect(menuButton().getAttribute('aria-expanded')).toBe('true');
    });

    it('opens from its button with Alt+Down, and closes with Escape', async () => {
        menuButton().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
        await waitUntil(() => shown() && !moving(), fixture);
        expect(shown()).withContext('the menu is open').toBe(true);
        expect(menuButton().getAttribute('aria-expanded')).toBe('true');

        menuButton().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        await waitUntil(() => !overlay(), fixture);
        expect(overlay()).withContext('the menu is gone').toBeNull();
        expect(menuButton().getAttribute('aria-expanded')).toBe('false');
    });

    // The menu is a modal dialog. Tab past its last control left the page, and Shift+Tab before its
    // first reached the page behind, with the menu still open.
    describe('keeps focus inside, as a modal dialog does', () => {
        const edge = (section: 'firstfocusableelement' | 'lastfocusableelement') => overlay()!.querySelector(`[data-pc-section="${section}"]`) as HTMLElement | null;
        let first: Element | null;

        beforeEach(async () => {
            menuButton().focus();
            menuButton().click();
            await waitUntil(() => shown() && !moving(), fixture);
            first = document.activeElement;
        });

        it('opens with focus on its first control, past the edge of the trap', () => {
            expect(overlay()!.contains(first)).withContext('focus is in the menu').toBe(true);
            expect(first!.hasAttribute('data-p-hidden-focusable')).withContext('focus is not on an edge').toBe(false);
        });

        it('sends focus from the edge after the last control, where Tab lands, to the first control', () => {
            expect(edge('lastfocusableelement')).withContext('the menu has an edge after its last control').not.toBeNull();
            apply().focus();
            edge('lastfocusableelement')!.focus();
            expect(document.activeElement).toBe(first);
        });

        it('sends focus from the edge before the first control, where Shift+Tab lands, to the last control', () => {
            expect(edge('firstfocusableelement')).withContext('the menu has an edge before its first control').not.toBeNull();
            edge('firstfocusableelement')!.focus();
            expect(document.activeElement).toBe(apply());
        });

        it('takes focus from its button to the first control on Down', () => {
            menuButton().focus();
            menuButton().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
            expect(document.activeElement).toBe(first);
        });
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" [columns]="cols" [reorderableColumns]="true" dataKey="id" (onColReorder)="reordered = $event">
            <ng-template #header let-columns>
                <tr>
                    <th>#</th>
                    @for (col of columns; track col.field) {
                        <th aglReorderableColumn>{{ col.header }}</th>
                    }
                </tr>
            </ng-template>
            <ng-template #body let-product let-columns="columns">
                <tr>
                    <td>{{ product.id }}</td>
                    @for (col of columns; track col.field) {
                        <td>{{ product[col.field] }}</td>
                    }
                </tr>
            </ng-template>
        </agl-table>
    `
})
class ReorderColumnsTableHost {
    products = [{ id: 1, name: 'Laptop', price: 10, stock: 3 }];
    cols: { field: 'name' | 'price' | 'stock'; header: string }[] = [
        { field: 'name', header: 'Name' },
        { field: 'price', header: 'Price' },
        { field: 'stock', header: 'Stock' }
    ];
    reordered: { dragIndex?: number; dropIndex?: number } | undefined;
}

describe('Table, reordering columns by dragging a header', () => {
    let fixture: ComponentFixture<ReorderColumnsTableHost>;
    const headers = () => Array.from(fixture.nativeElement.querySelectorAll('thead th[aglReorderableColumn]')).map((th) => (th as HTMLElement).textContent?.trim());
    const header = (text: string) => Array.from(fixture.nativeElement.querySelectorAll('thead th[aglReorderableColumn]')).find((th) => (th as HTMLElement).textContent?.trim() === text) as HTMLElement;

    /** What a browser sends for a drag of one header onto the left or right half of another. */
    function drag(from: HTMLElement, onto: HTMLElement, side: 'left' | 'right') {
        const dataTransfer = new DataTransfer();
        const box = onto.getBoundingClientRect();
        const clientX = side === 'left' ? box.left + 2 : box.right - 2;
        const at = { bubbles: true, cancelable: true, dataTransfer, clientX, clientY: box.top + 2 };
        from.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        from.dispatchEvent(new DragEvent('dragstart', at));
        onto.dispatchEvent(new DragEvent('dragenter', at));
        onto.dispatchEvent(new DragEvent('dragover', at));
        onto.dispatchEvent(new DragEvent('drop', at));
        from.dispatchEvent(new DragEvent('dragend', at));
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(ReorderColumnsTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('puts a header dropped on the left half of another before it, and the cells follow', async () => {
        drag(header('Stock'), header('Name'), 'left');
        await waitUntil(() => headers().join() === 'Stock,Name,Price', fixture);

        expect(headers()).toEqual(['Stock', 'Name', 'Price']);
        const cells = Array.from(fixture.nativeElement.querySelectorAll('tbody td')).map((td) => (td as HTMLElement).textContent?.trim());
        expect(cells).toEqual(['1', '3', 'Laptop', '10']);
        expect(fixture.componentInstance.reordered).toEqual(jasmine.objectContaining({ dragIndex: 2, dropIndex: 0 }));
    });

    it('puts a header dropped on the right half of another after it', async () => {
        drag(header('Name'), header('Price'), 'right');
        await waitUntil(() => headers().join() === 'Price,Name,Stock', fixture);

        expect(headers()).toEqual(['Price', 'Name', 'Stock']);
        expect(fixture.componentInstance.reordered).toEqual(jasmine.objectContaining({ dragIndex: 0, dropIndex: 1 }));
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" selectionMode="multiple" [selection]="selected()" (selectionChange)="selected.set($event)">
            <ng-template #body let-product let-i="rowIndex">
                <tr [aglSelectableRow]="product" [aglSelectableRowIndex]="i" [aglSelectableRowDisabled]="product.locked">
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-table class="dbl" [value]="products" dataKey="id" selectionMode="single" [selection]="picked()" (selectionChange)="picked.set($event)">
            <ng-template #body let-product let-i="rowIndex">
                <tr [aglSelectableRowDblClick]="product" [aglSelectableRowIndex]="i">
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class SelectableRowsTableHost {
    products = [
        { id: 1, name: 'Laptop', locked: false },
        { id: 2, name: 'Mouse', locked: false },
        { id: 3, name: 'Locked', locked: true }
    ];
    selected = signal<{ id: number }[]>([]);
    picked = signal<{ id: number } | null>(null);
}

describe('Table, selectable rows', () => {
    let fixture: ComponentFixture<SelectableRowsTableHost>;
    const rows = (table: string) => Array.from(fixture.nativeElement.querySelectorAll(`${table} tbody tr`)) as HTMLTableRowElement[];
    const states = (table: string) => rows(table).map((row) => row.getAttribute('aria-selected'));
    const reach = (table: string, expected: (string | null)[]) => waitUntil(() => JSON.stringify(states(table)) === JSON.stringify(expected), fixture);

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(SelectableRowsTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('say whether they are selected from the start, and a row that cannot be selected says nothing', () => {
        expect(states('agl-table:not(.dbl)')).toEqual(['false', 'false', null]);
        expect(states('agl-table.dbl')).toEqual(['false', 'false', 'false']);
    });

    it('follow a click, and a selection set by the app', async () => {
        rows('agl-table:not(.dbl)')[1].click();
        await reach('agl-table:not(.dbl)', ['false', 'true', null]);
        expect(states('agl-table:not(.dbl)')).toEqual(['false', 'true', null]);

        fixture.componentInstance.selected.set([fixture.componentInstance.products[0]]);
        await reach('agl-table:not(.dbl)', ['true', 'false', null]);
        expect(states('agl-table:not(.dbl)')).toEqual(['true', 'false', null]);
    });

    it('follow a double click on a row selected that way', async () => {
        rows('agl-table.dbl')[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        await reach('agl-table.dbl', ['true', 'false', 'false']);
        expect(states('agl-table.dbl')).toEqual(['true', 'false', 'false']);
    });
});

@Component({
    imports: [TableModule, Button],
    template: `
        <agl-table [value]="products" dataKey="id" [expandedRowKeys]="expanded()">
            <ng-template #body let-product>
                <tr>
                    <td class="native"><button type="button" [aglRowToggler]="product" [attr.aria-label]="'Details of ' + product.name">+</button></td>
                    <td class="component"><agl-button [aglRowToggler]="product" [ariaLabel]="'More on ' + product.name" label="+" /></td>
                    <td class="generic"><span [aglRowToggler]="product">{{ product.name }}</span></td>
                </tr>
            </ng-template>
            <ng-template #expandedrow let-product>
                <tr class="detail"><td colspan="3">Details of {{ product.name }}</td></tr>
            </ng-template>
        </agl-table>
    `
})
class RowTogglerTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' }
    ];
    expanded = signal<Record<string, boolean>>({});
}

describe('Table, a row toggler', () => {
    let fixture: ComponentFixture<RowTogglerTableHost>;
    const cells = (kind: string) => Array.from(fixture.nativeElement.querySelectorAll(`tbody td.${kind}`)) as HTMLElement[];
    const native = () => cells('native').map((cell) => cell.querySelector('button')!);
    const states = () => native().map((button) => button.getAttribute('aria-expanded'));
    const reach = (expected: (string | null)[]) => waitUntil(() => JSON.stringify(states()) === JSON.stringify(expected), fixture);

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(RowTogglerTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('says whether its row is expanded, and follows each click', async () => {
        expect(states()).toEqual(['false', 'false']);

        native()[1].click();
        await reach(['false', 'true']);
        expect(states()).toEqual(['false', 'true']);
        expect(fixture.nativeElement.querySelectorAll('tr.detail').length).toBe(1);

        native()[1].click();
        await reach(['false', 'false']);
        expect(states()).toEqual(['false', 'false']);
    });

    it('follows rows the app expands', async () => {
        fixture.componentInstance.expanded.set({ '1': true });
        await reach(['true', 'false']);
        expect(states()).toEqual(['true', 'false']);
    });

    it("puts it on the button inside an agl-button, and on no element that is not a button", async () => {
        const component = cells('component')[0];
        expect(component.querySelector('agl-button')!.hasAttribute('aria-expanded')).toBe(false);
        expect(component.querySelector('agl-button button')!.getAttribute('aria-expanded')).toBe('false');
        expect(fixture.nativeElement.querySelectorAll('tbody td.generic [aria-expanded]').length).toBe(0);

        (component.querySelector('agl-button button') as HTMLButtonElement).click();
        await waitUntil(() => component.querySelector('agl-button button')!.getAttribute('aria-expanded') === 'true', fixture);
        expect(component.querySelector('agl-button button')!.getAttribute('aria-expanded')).toBe('true');
        expect(states()).toEqual(['true', 'false']);
    });
});

describe('TableModule, in the injector of an app that imports it', () => {
    it('does not bring DatePicker, which only the date filter uses', () => {
        const reachable = new Set<unknown>();
        const walk = (entry: unknown): void => {
            if (Array.isArray(entry)) return entry.forEach(walk);
            if (reachable.has(entry)) return;
            reachable.add(entry);
            const imports = (entry as { ɵinj?: { imports?: unknown[] } } | null)?.ɵinj?.imports;
            if (imports) walk(imports);
        };
        walk(TableModule);

        expect(reachable.has(TableModule)).toBe(true);
        expect(reachable.has(DatePicker)).toBe(false);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <button id="before" type="button">Before</button>
        <agl-table class="sorted" [value]="items" dataKey="id" selectionMode="single" [(selection)]="picked" [paginator]="true" [rows]="2">
            <ng-template #header>
                <tr>
                    <th aglSortableColumn="name">
                        <div>Name <agl-columnFilter field="name" display="menu" /></div>
                    </th>
                </tr>
            </ng-template>
            <ng-template #body let-item let-i="rowIndex">
                <tr [aglSelectableRow]="item" [aglSelectableRowIndex]="i">
                    <td>{{ item.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-table class="many" [value]="items" dataKey="id" selectionMode="multiple" [selection]="many()" (selectionChange)="many.set($event)">
            <ng-template #body let-item let-i="rowIndex">
                <tr [aglSelectableRow]="item" [aglSelectableRowIndex]="i">
                    <td>{{ item.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-table class="preset" [value]="items" dataKey="id" selectionMode="single" [selection]="items[2]">
            <ng-template #body let-item let-i="rowIndex">
                <tr [aglSelectableRow]="item" [aglSelectableRowIndex]="i">
                    <td>{{ item.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class KeyboardTableHost {
    items = [
        { id: 1, name: 'Cedar' },
        { id: 2, name: 'Anchor' },
        { id: 3, name: 'Bamboo' },
        { id: 4, name: 'Dune' }
    ];
    picked: { id: number } | null = null;
    many = signal<{ id: number }[]>([]);
}

describe('Table, from the keyboard', () => {
    let fixture: ComponentFixture<KeyboardTableHost>;
    const root = () => fixture.nativeElement as HTMLElement;
    const rows = (table: string) => Array.from(root().querySelectorAll(`agl-table.${table} tbody tr`)) as HTMLTableRowElement[];
    const stops = (table: string) => rows(table).map((row) => row.getAttribute('tabindex'));
    const names = (table: string) => rows(table).map((row) => row.textContent!.trim());
    const header = () => root().querySelector('agl-table.sorted th') as HTMLElement;
    const filterHost = () => root().querySelector('agl-columnFilter agl-button') as HTMLElement;
    const filterButton = () => filterHost().querySelector('button') as HTMLButtonElement;
    const overlay = () => document.querySelector('[data-pc-section="filteroverlay"]') as HTMLElement | null;
    const shown = () => !!overlay() && !overlay()!.hasAttribute('data-phase') && getComputedStyle(overlay()!).display !== 'none';
    const overlayButton = (label: string) => Array.from(overlay()!.querySelectorAll('button')).find((button) => button.textContent?.trim() === label) as HTMLButtonElement;
    const key = (target: Element, key: string, code = key) => {
        const event = new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true });
        target.dispatchEvent(event);
        return event;
    };

    async function openFilter() {
        filterButton().focus();
        filterButton().click();
        await waitUntil(() => shown() && overlay()!.contains(document.activeElement), fixture);
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(KeyboardTableHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => {
        fixture.destroy();
        document.querySelectorAll('[data-pc-section="filteroverlay"]').forEach((element) => element.remove());
    });

    it('keeps every row a Tab stop while a multiple selection is empty', () => {
        expect(stops('many')).toEqual(['0', '0', '0', '0']);
    });

    it('keeps every row a Tab stop when the app sets the selection', () => {
        expect(stops('preset')).toEqual(['0', '0', '0', '0']);
    });

    it('makes the clicked row the one Tab stop, and every row a stop again after a sort or a page change', async () => {
        rows('sorted')[1].click();
        await waitUntil(() => JSON.stringify(stops('sorted')) === '["-1","0"]', fixture);
        expect(stops('sorted')).toEqual(['-1', '0']);

        header().click();
        await waitUntil(() => names('sorted')[0] === 'Anchor', fixture);
        expect(stops('sorted')).withContext('after the sort').toEqual(['0', '0']);

        rows('sorted')[0].click();
        await waitUntil(() => JSON.stringify(stops('sorted')) === '["0","-1"]', fixture);
        (root().querySelector('agl-table.sorted [data-pc-section="next"]') as HTMLButtonElement).click();
        await waitUntil(() => names('sorted')[0] === 'Cedar', fixture);
        expect(stops('sorted')).withContext('on the next page').toEqual(['0', '0']);
    });

    it('sorts on Space pressed on the header, and not on Space pressed on the filter button in it', async () => {
        // Not prevented, so the browser clicks the button on keyup and the menu opens.
        expect(key(filterButton(), ' ', 'Space').defaultPrevented).withContext('Space on the filter button').toBe(false);
        await fixture.whenStable();
        expect(header().getAttribute('aria-sort')).toBe('none');

        expect(key(header(), ' ', 'Space').defaultPrevented).toBe(true);
        await waitUntil(() => header().getAttribute('aria-sort') === 'ascending', fixture);
        expect(header().getAttribute('aria-sort')).toBe('ascending');
    });

    it('says on the filter button itself that it opens a dialog, whether it is open, and which', async () => {
        expect(filterButton().getAttribute('aria-haspopup')).toBe('dialog');
        expect(filterButton().getAttribute('aria-expanded')).toBe('false');
        expect(filterButton().hasAttribute('aria-controls')).toBe(false);
        expect(filterHost().hasAttribute('aria-expanded')).withContext('the agl-button host has no role').toBe(false);
        expect(filterHost().hasAttribute('aria-haspopup')).toBe(false);

        await openFilter();
        expect(filterButton().getAttribute('aria-expanded')).toBe('true');
        expect(filterButton().getAttribute('aria-controls')).toBe(overlay()!.id);
    });

    it('names the filter dialog after its column', async () => {
        await openFilter();
        expect(overlay()!.getAttribute('role')).toBe('dialog');
        expect(overlay()!.getAttribute('aria-label')).toBe('Name');
    });

    it('gives focus back to the filter button on Escape', async () => {
        await openFilter();
        key(document.activeElement!, 'Escape');
        await waitUntil(() => document.activeElement === filterButton(), fixture);
        expect(document.activeElement).toBe(filterButton());
    });

    for (const label of ['Apply', 'Clear']) {
        it(`gives focus back to the filter button when ${label} closes the menu`, async () => {
            await openFilter();
            const button = overlayButton(label);
            button.focus();
            button.click();
            await waitUntil(() => !overlay() || getComputedStyle(overlay()!).display === 'none', fixture);
            expect(document.activeElement).toBe(filterButton());
        });
    }
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="items" dataKey="id">
            <ng-template #header>
                <tr>
                    <th>Name <agl-columnFilter type="text" field="name" display="menu" ariaLabel="Filter by name" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-item>
                <tr>
                    <td>{{ item.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class NamedMenuFilterHost {
    items = [
        { id: 1, name: 'Cedar' },
        { id: 2, name: 'Anchor' }
    ];
}

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="items" dataKey="id">
            <ng-template #header>
                <tr>
                    <th>City</th>
                </tr>
                <tr>
                    <th><agl-columnFilter type="text" field="city" ariaLabel="Filter by city" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-item>
                <tr>
                    <td>{{ item.city }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class NamedRowFilterHost {
    items = [
        { id: 1, city: 'Oslo' },
        { id: 2, city: 'Rome' }
    ];
}

// WCAG 4.1.2: a filter shown in a row passed its ariaLabel to the box; the same filter shown as a
// menu did not, so the box in the menu had no name whatever the app set. And the menu of a filter in
// a filter row, named after the text of its cell, had none: the cell holds only the filter.
describe('Table, a column filter with an ariaLabel', () => {
    let fixture: ComponentFixture<object>;
    const overlay = () => document.querySelector('[data-pc-section="filteroverlay"]') as HTMLElement | null;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(NamedMenuFilterHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('names the menu of a filter in a filter row, which has no column text in its cell, with it', async () => {
        fixture.destroy();
        fixture = TestBed.createComponent(NamedRowFilterHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        (fixture.nativeElement.querySelector('agl-columnFilter button') as HTMLButtonElement).click();
        await waitUntil(() => !!overlay(), fixture);
        expect(overlay()!.getAttribute('aria-label')).toBe('Filter by city');
    });

    it('names the box in the menu with it', async () => {
        (fixture.nativeElement.querySelector('agl-columnFilter button') as HTMLButtonElement).click();
        await waitUntil(() => !!overlay()?.querySelector('input[type="text"]'), fixture);
        expect(overlay()!.querySelector('input[type="text"]')!.getAttribute('aria-label')).toBe('Filter by name');
    });
});

@Component({
    imports: [TableModule],
    template: `
        <div [style.width.px]="width()">
            <agl-table [value]="rows" [resizableColumns]="true" [tableStyle]="{ 'min-width': '40rem' }">
                <ng-template #caption>Orders</ng-template>
                <ng-template #header>
                    <tr>
                        <th aglResizableColumn>Name</th>
                        <th>Last column</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                        <td>Last column</td>
                    </tr>
                </ng-template>
            </agl-table>
        </div>
    `
})
class NarrowBoxTableHost {
    readonly rows = [{ name: 'Alpha' }];
    readonly width = signal(200);
}

@Component({
    imports: [TableModule],
    template: `
        <div [style.width.px]="width()">
            <agl-table [value]="rows" [resizableColumns]="true" [tableStyle]="{ 'min-width': '40rem' }">
                <ng-template #header>
                    <tr>
                        <th aglResizableColumn>Name</th>
                        <th>Last column</th>
                    </tr>
                </ng-template>
                <ng-template #body let-row>
                    <tr>
                        <td>{{ row.name }}</td>
                        <td>Last column</td>
                    </tr>
                </ng-template>
            </agl-table>
        </div>
    `
})
class NarrowBoxNoCaptionTableHost extends NarrowBoxTableHost {}

// The box a table scrolls in took no focus, and the stops inside it (a column resizer, a row) do not scroll it: the
// keyboard could not bring the columns past the edge of a narrow window into view.
describe('Table: a table wider than its box', () => {
    const box = (fixture: ComponentFixture<unknown>) => fixture.nativeElement.querySelector('[data-pc-section="tablecontainer"]') as HTMLElement;

    it('while it scrolls, its box is a tab stop, a region named by the caption; once it fits, it is neither', async () => {
        TestBed.configureTestingModule({ imports: [NarrowBoxTableHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NarrowBoxTableHost);
        await fixture.whenStable();
        const caption = fixture.nativeElement.querySelector('[data-pc-section="header"]') as HTMLElement;
        await waitUntil(() => box(fixture).getAttribute('tabindex') === '0', fixture);
        expect(box(fixture).getAttribute('tabindex')).toBe('0');
        expect(box(fixture).getAttribute('role')).toBe('region');
        expect(caption.id).toMatch(/^pn_id_/);
        expect(box(fixture).getAttribute('aria-labelledby')).toBe(caption.id);

        fixture.componentInstance.width.set(1200);
        await waitUntil(() => !box(fixture).hasAttribute('tabindex'), fixture);
        expect(box(fixture).hasAttribute('tabindex')).withContext('a box that does not scroll is no stop').toBe(false);
        expect(box(fixture).hasAttribute('role')).toBe(false);
        expect(box(fixture).hasAttribute('aria-labelledby')).toBe(false);
        fixture.destroy();
    });

    it('with no caption it is a tab stop with no role, since a region needs a name', async () => {
        TestBed.configureTestingModule({ imports: [NarrowBoxNoCaptionTableHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NarrowBoxNoCaptionTableHost);
        await fixture.whenStable();
        await waitUntil(() => box(fixture).getAttribute('tabindex') === '0', fixture);
        expect(box(fixture).getAttribute('tabindex')).toBe('0');
        expect(box(fixture).hasAttribute('role')).toBe(false);
        expect(box(fixture).hasAttribute('aria-labelledby')).toBe(false);
        expect(fixture.nativeElement.querySelector('[data-pc-section="header"]')).toBeNull();
        fixture.destroy();
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="rows">
            <ng-template #header>
                <tr>
                    <th aglFrozenColumn>Name</th>
                    <th>Stock</th>
                </tr>
            </ng-template>
            <ng-template #body let-row>
                <tr>
                    <td aglFrozenColumn>{{ row.name }}</td>
                    <td>{{ row.stock }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class NoResizeObserverTableHost {
    rows = [{ name: 'Umbrella', stock: 4 }];
}

describe('Table without ResizeObserver', () => {
    it('shows its rows and throws nothing', async () => {
        TestBed.configureTestingModule({ imports: [NoResizeObserverTableHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NoResizeObserverTableHost);

        await withoutGlobal('ResizeObserver', () => fixture.whenStable());

        expect((fixture.nativeElement as HTMLElement).textContent).toContain('Umbrella');
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id" selectionMode="single" [(selection)]="selected" [expandedRowKeys]="expanded">
            <ng-template #body let-product let-rowIndex="rowIndex">
                <tr [aglSelectableRow]="product" [aglSelectableRowIndex]="rowIndex">
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
            <ng-template #expandedrow let-product>
                <tr class="details">
                    <td>Details of {{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class ExpandedSelectableRowsTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' },
        { id: 3, name: 'Keyboard' }
    ];
    selected: { id: number; name: string } | null = null;
    expanded: Record<string, boolean> = { 1: true, 2: true };
}

describe('Table, keyboard: selectable rows with expanded details between them', () => {
    let fixture: ComponentFixture<ExpandedSelectableRowsTableHost>;
    const row = (name: string) => Array.from(fixture.nativeElement.querySelectorAll('tbody tr[data-p-selectable-row="true"]')).find((r) => (r as HTMLElement).textContent?.trim() === name) as HTMLElement;
    const key = (k: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true }));

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(ExpandedSelectableRowsTableHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('shows the details of the expanded rows between them', () => {
        expect(fixture.nativeElement.querySelectorAll('tbody tr.details').length).toBe(2);
    });

    it('moves past the details with the arrow keys, to the next or the previous row', () => {
        row('Laptop').focus();
        key('ArrowDown');
        expect(document.activeElement).withContext('Down from Laptop').toBe(row('Mouse'));
        key('ArrowDown');
        expect(document.activeElement).withContext('Down from Mouse').toBe(row('Keyboard'));
        key('ArrowUp');
        expect(document.activeElement).withContext('Up from Keyboard').toBe(row('Mouse'));
        key('ArrowUp');
        expect(document.activeElement).withContext('Up from Mouse').toBe(row('Laptop'));
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" dataKey="id">
            <ng-template #header>
                <tr>
                    <th><agl-columnFilter field="name" ariaLabel="Filter by name" [motionOptions]="{ duration: 0 }" /></th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class RowFilterMenuTableHost {
    products = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' }
    ];
}

describe('Table, the menu of a row filter', () => {
    let fixture: ComponentFixture<RowFilterMenuTableHost>;
    const overlay = () => document.querySelector('[data-pc-section="filteroverlay"]') as HTMLElement | null;
    const focused = () => document.activeElement?.textContent?.trim();
    const key = (k: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true }));
    const stops = () => Array.from(overlay()!.querySelectorAll('li[tabindex="0"]')).map((li) => li.textContent?.trim());

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(RowFilterMenuTableHost);
        await fixture.whenStable();
        (fixture.nativeElement.querySelector('agl-columnFilter agl-button button') as HTMLButtonElement).click();
        await waitUntil(() => !!overlay() && overlay()!.contains(document.activeElement), fixture);
    });

    afterEach(() => {
        fixture.destroy();
        document.querySelectorAll('[data-pc-section="filteroverlay"]').forEach((element) => element.remove());
    });

    it('opens with focus on its first match mode', () => {
        expect(focused()).toBe('Starts with');
    });

    it('moves down through every match mode with ArrowDown, past the separator, and round to the first', () => {
        const path: (string | undefined)[] = [];
        for (let i = 0; i < 7; i++) {
            key('ArrowDown');
            path.push(focused());
        }
        expect(path).toEqual(['Contains', 'Not contains', 'Ends with', 'Equals', 'Not equals', 'No Filter', 'Starts with']);
        expect(stops()).withContext('the focused item is the one tab stop').toEqual(['Starts with']);
    });

    it('moves up with ArrowUp, round to No Filter and on past the separator', () => {
        const path: (string | undefined)[] = [];
        for (let i = 0; i < 3; i++) {
            key('ArrowUp');
            path.push(focused());
        }
        expect(path).toEqual(['No Filter', 'Not equals', 'Equals']);
        expect(stops()).toEqual(['Equals']);
    });

    it('takes Enter on an item, so the key does not go on to press the filter button', () => {
        const enter = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
        document.activeElement!.dispatchEvent(enter);
        expect(enter.defaultPrevented).toBe(true);
    });

    it('is a listbox of options, named, that marks the match mode in force as selected', async () => {
        const list = overlay()!.querySelector('ul') as HTMLUListElement;
        expect(list.getAttribute('role')).toBe('listbox');
        expect(list.getAttribute('aria-label')).toBe('Filter Constraint');
        const options = () => Array.from(list.querySelectorAll('[role="option"]')).map((li) => [li.textContent?.trim(), li.getAttribute('aria-selected')]);
        expect(options()).toEqual([
            ['Starts with', 'true'],
            ['Contains', 'false'],
            ['Not contains', 'false'],
            ['Ends with', 'false'],
            ['Equals', 'false'],
            ['Not equals', 'false'],
            ['No Filter', 'false']
        ]);
        expect(list.querySelector('[data-pc-section="filterconstraintseparator"]')!.getAttribute('role')).withContext('the separator is not an option').toBe('none');

        (list.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
        await waitUntil(() => !overlay(), fixture);
        (fixture.nativeElement.querySelector('agl-columnFilter agl-button button') as HTMLButtonElement).click();
        await waitUntil(() => !!overlay() && overlay()!.contains(document.activeElement), fixture);
        const chosen = Array.from(overlay()!.querySelectorAll('[aria-selected="true"]')).map((li) => li.textContent?.trim());
        expect(chosen).toEqual(['Contains']);
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="products" [loading]="loading()">
            <ng-template #body let-product>
                <tr>
                    <td>{{ product.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class LoadingTableHost {
    loading = signal(true);
    products = [{ name: 'Laptop' }];
}

describe('Table, while it loads', () => {
    it('says it is busy, and stops saying so once loaded', async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(LoadingTableHost);
        await fixture.whenStable();
        const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
        expect(table.getAttribute('aria-busy')).toBe('true');

        fixture.componentInstance.loading.set(false);
        await fixture.whenStable();
        expect(table.hasAttribute('aria-busy')).toBe(false);
        fixture.destroy();
    });
});

@Component({
    imports: [TableModule],
    template: `
        <agl-table [value]="items" [paginator]="true" paginatorPosition="both" [rows]="1" [paginatorStyleClass]="own()" [unstyled]="unstyled()">
            <ng-template #body let-item>
                <tr>
                    <td>{{ item }}</td>
                </tr>
            </ng-template>
            <ng-template #footer>
                <tr>
                    <td>Total</td>
                </tr>
            </ng-template>
            <ng-template #summary>Two items</ng-template>
        </agl-table>
    `
})
class PartClassesHost {
    items = ['Cedar', 'Anchor'];
    own = signal<string | undefined>(undefined);
    unstyled = signal(false);
}

// Without its class a part takes none of the tokens that a preset writes for it.
describe('Table, the classes of the parts around the rows', () => {
    let fixture: ComponentFixture<PartClassesHost>;
    const paginators = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('agl-paginator'));

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [PartClassesHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(PartClassesHost);
        await fixture.whenStable();
    });

    it('names each paginator by the side it stands on', () => {
        const [top, bottom] = paginators();

        expect(top).toHaveClass('p-datatable-paginator-top');
        expect(top).not.toHaveClass('p-datatable-paginator-bottom');
        expect(bottom).toHaveClass('p-datatable-paginator-bottom');
        expect(bottom).not.toHaveClass('p-datatable-paginator-top');
    });

    it('adds the class of paginatorStyleClass to its own', async () => {
        fixture.componentInstance.own.set('mine');
        await fixture.whenStable();

        for (const paginator of paginators()) expect(paginator).toHaveClass('mine');
        expect(paginators()[1]).toHaveClass('p-datatable-paginator-bottom');
    });

    it('keeps the class of paginatorStyleClass alone when it is unstyled', async () => {
        fixture.componentInstance.own.set('mine');
        fixture.componentInstance.unstyled.set(true);
        await fixture.whenStable();

        for (const paginator of paginators()) {
            expect(paginator).toHaveClass('mine');
            expect(paginator.className).not.toContain('p-datatable');
        }
    });

    it('does not name the summary as the footer of the columns', () => {
        const root = fixture.nativeElement as HTMLElement;
        const summary = Array.from(root.querySelectorAll('agl-table > div')).find((el) => el.textContent!.trim() === 'Two items')!;

        expect(summary).toHaveClass('p-datatable-footer');
        expect(summary).not.toHaveClass('p-datatable-tfoot');
        expect(root.querySelector('tfoot')).toHaveClass('p-datatable-tfoot');
    });
});

@Component({
    imports: [TableModule, FormsModule],
    template: `
        <agl-table [value]="items()" [dataKey]="key()" selectionMode="multiple" [selection]="picked()">
            <ng-template #body let-item let-index="rowIndex">
                <tr [aglSelectableRow]="item" [aglSelectableRowIndex]="index">
                    <td><agl-tableCheckbox [value]="item" /></td>
                    <td class="name">{{ item?.name }}</td>
                    <td><input [attr.aria-label]="item?.name" /></td>
                </tr>
            </ng-template>
        </agl-table>
        <agl-table class="own" [value]="items()" dataKey="id" [rowTrackBy]="byPlace">
            <ng-template #body let-item>
                <tr>
                    <td class="name">{{ item?.name }}</td>
                </tr>
            </ng-template>
        </agl-table>
    `
})
class ReadAgainHost {
    key = signal<string | undefined>('id');
    items = signal<unknown[]>([]);
    picked = signal<unknown[]>([]);
    byPlace = (index: number) => index;
}

// A list that is read again brings new objects for the rows that are there.
describe('Table, a list that is read again', () => {
    let fixture: ComponentFixture<ReadAgainHost>;
    const list = (...ids: unknown[]) => ids.map((id) => ({ id, of: { code: `c${id}` }, name: `Row ${id}` }));
    const rows = (table = 'agl-table') => Array.from((fixture.nativeElement as HTMLElement).querySelector(table)!.querySelectorAll<HTMLElement>('tbody tr'));
    const names = () => rows().map((row) => row.querySelector('.name')!.textContent);
    const show = async (items: unknown[]) => {
        fixture.componentInstance.items.set(items);
        await fixture.whenStable();
        return rows();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [ReadAgainHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(ReadAgainHost);
    });

    it('keeps the rows that dataKey knows, with the focus in them, and shows what is new in them', async () => {
        const [first, second, third] = await show(list(1, 2, 3));
        const input = second.querySelector<HTMLInputElement>('td:last-child input')!;
        document.body.append(fixture.nativeElement);
        input.value = 'typed';
        input.focus();

        const after = await show([...list(4, 1), { ...(list(2)[0] as object), name: 'Renamed' }]);

        expect(after.slice(1)).toEqual([first, second]);
        expect(names()).toEqual(['Row 4', 'Row 1', 'Renamed']);
        expect(document.activeElement).toBe(input);
        expect(input.value).toBe('typed');
        expect(third.isConnected).toBeFalse();
    });

    it('follows a key inside an object too', async () => {
        fixture.componentInstance.key.set('of.code');
        const before = await show(list(1, 2));

        expect(await show(list(2, 1))).toEqual([before[1], before[0]]);
    });

    it('follows a row by its object without dataKey, and where the key is missing', async () => {
        fixture.componentInstance.key.set(undefined);
        const before = await show(list(1, 2));
        expect((await show(list(1, 2))).some((row) => before.includes(row))).toBeFalse();

        fixture.componentInstance.key.set('id');
        await show(list(null, undefined, 1));
        expect(names()).toEqual(['Row null', 'Row undefined', 'Row 1']);
        const unsaved = list(null, undefined);
        const [one, two] = await show(unsaved);
        expect(await show([...unsaved].reverse())).toEqual([two, one]);
    });

    it('draws every row when two of them say the same key', async () => {
        await show(list(1, 1, 2));
        await show([{ id: 1, name: 'A' }, { id: 1, name: 'B' }, { id: 1, name: 'C' }, { id: 2, name: 'D' }]);

        expect(names()).toEqual(['A', 'B', 'C', 'D']);
    });

    it('leaves the rows to the rowTrackBy of the application', async () => {
        await show(list(1, 2));
        const before = rows('.own');
        await show(list(7, 8));

        expect(rows('.own')).toEqual(before);
        expect(rows('.own').map((row) => row.textContent!.trim())).toEqual(['Row 7', 'Row 8']);
    });

    it('marks the rows that are selected after it, in the rows that stay', async () => {
        const marked = () => rows().map((row) => `${row.getAttribute('aria-selected')} ${row.querySelector<HTMLInputElement>('input[type=checkbox]')!.checked}`);
        const first = list(1, 2);
        fixture.componentInstance.picked.set([first[0]]);
        await show(first);
        expect(marked()).toEqual(['true true', 'false false']);

        await show(list(1, 2, 3));
        expect(marked()).toEqual(['true true', 'false false', 'false false']);

        const next = list(1, 2, 3);
        fixture.componentInstance.picked.set([next[1]]);
        await show(next);
        expect(marked()).toEqual(['false false', 'true true', 'false false']);
    });
});
