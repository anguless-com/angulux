import { ChangeDetectionStrategy, Component, DebugElement, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideRouter, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MenuItem } from '@anguless/angulux/api';
import { AnguluxConfig } from '@anguless/angulux/config';
import { BreadcrumbItemClickEvent } from '@anguless/angulux/types/breadcrumb';
import { Breadcrumb, BreadcrumbModule } from './breadcrumb';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    template: ` <agl-breadcrumb [model]="model" [home]="home" [style]="style" [styleClass]="styleClass" [homeAriaLabel]="homeAriaLabel" (onItemClick)="onItemClick($event)"> </agl-breadcrumb> `
})
class TestBasicBreadcrumbComponent {
    model: MenuItem[] | undefined = [
        { label: 'Electronics', url: '/electronics' },
        { label: 'Laptops', url: '/laptops' },
        { label: 'Accessories', url: '/accessories' }
    ];
    home: MenuItem | undefined = { icon: 'pi pi-home', routerLink: '/' };
    style: { [key: string]: string } | undefined;
    styleClass: string | undefined;
    homeAriaLabel: string | undefined = 'Home';
    clickedItem: BreadcrumbItemClickEvent | undefined;

    onItemClick(event: BreadcrumbItemClickEvent) {
        this.clickedItem = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    selector: 'test-static-breadcrumb',
    template: ` <agl-breadcrumb [model]="model" [home]="home"> </agl-breadcrumb> `
})
class TestStaticBreadcrumbComponent {
    model: MenuItem[] = [
        { label: 'Category', url: '/category' },
        { label: 'Subcategory', url: '/subcategory' }
    ];
    home: MenuItem = { icon: 'pi pi-home', url: '/' };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    template: `
        <agl-breadcrumb [model]="model" [home]="home">
            <ng-template #item let-item>
                <div class="custom-item">
                    @if (item.icon) {
                        <i [class]="item.icon"></i>
                    }
                    <span class="custom-label">{{ item.label }}</span>
                </div>
            </ng-template>
        </agl-breadcrumb>
    `
})
class TestItemTemplateBreadcrumbComponent {
    model: MenuItem[] = [
        { label: 'Template Category', icon: 'pi pi-folder' },
        { label: 'Template Item', icon: 'pi pi-file' }
    ];
    home: MenuItem = { label: 'Custom Home', icon: 'pi pi-home' };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    template: `
        <agl-breadcrumb [model]="model" [home]="home">
            <ng-template #separator>
                <span class="custom-separator"> > </span>
            </ng-template>
        </agl-breadcrumb>
    `
})
class TestSeparatorTemplateBreadcrumbComponent {
    model: MenuItem[] = [{ label: 'First' }, { label: 'Second' }];
    home: MenuItem = { label: 'Home' };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    selector: 'test-router-breadcrumb',
    template: ` <agl-breadcrumb [model]="routerModel" [home]="routerHome"> </agl-breadcrumb> `
})
class TestRouterBreadcrumbComponent {
    routerModel: MenuItem[] = [
        { label: 'Products', routerLink: '/products' },
        { label: 'Category', routerLink: ['/products', 'category'] }
    ];
    routerHome: MenuItem = { icon: 'pi pi-home', routerLink: '/' };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    selector: 'test-styled-breadcrumb',
    template: ` <agl-breadcrumb [style]="customStyle" styleClass="custom-breadcrumb"> </agl-breadcrumb> `
})
class TestStyledBreadcrumbComponent {
    customStyle = {
        border: '1px solid #ccc',
        padding: '10px',
        backgroundColor: '#f5f5f5'
    };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    selector: 'test-minimal-breadcrumb',
    template: ` <agl-breadcrumb></agl-breadcrumb> `
})
class TestMinimalBreadcrumbComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Breadcrumb],
    selector: 'test-dynamic-breadcrumb',
    template: ` <agl-breadcrumb [model]="dynamicModel" [home]="dynamicHome"> </agl-breadcrumb> `
})
class TestDynamicBreadcrumbComponent {
    dynamicModel: MenuItem[] = [];
    dynamicHome: MenuItem = { label: 'Dynamic Home' };

    addItem(item: MenuItem) {
        this.dynamicModel.push(item);
    }

    clearItems() {
        this.dynamicModel = [];
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'test-target-component',
    template: '<div>Target Page</div>'
})
class TestTargetComponent {}

describe('Breadcrumb', () => {
    let component: TestBasicBreadcrumbComponent;
    let fixture: ComponentFixture<TestBasicBreadcrumbComponent>;
    let breadcrumbElement: DebugElement;
    let breadcrumbInstance: Breadcrumb;
    let router: Router;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TestBasicBreadcrumbComponent,
                TestStaticBreadcrumbComponent,
                TestItemTemplateBreadcrumbComponent,
                TestSeparatorTemplateBreadcrumbComponent,
                TestRouterBreadcrumbComponent,
                TestStyledBreadcrumbComponent,
                TestMinimalBreadcrumbComponent,
                TestDynamicBreadcrumbComponent,
                TestTargetComponent,
                RouterTestingModule.withRoutes([
                    { path: '', component: TestTargetComponent },
                    { path: 'products', component: TestTargetComponent },
                    { path: 'products/category', component: TestTargetComponent }
                ])
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicBreadcrumbComponent);
        component = fixture.componentInstance;
        breadcrumbElement = fixture.debugElement.query(By.directive(Breadcrumb));
        breadcrumbInstance = breadcrumbElement.componentInstance;
        router = TestBed.inject(Router);
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(breadcrumbInstance).toBeTruthy();
        });

        it('should have required dependencies injected', () => {
            expect(breadcrumbInstance._componentStyle).toBeTruthy();
        });

        it('should have default values', () => {
            const freshFixture = TestBed.createComponent(TestMinimalBreadcrumbComponent);
            freshFixture.detectChanges();

            const freshBreadcrumb = freshFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(freshBreadcrumb.model).toBeUndefined();
            expect(freshBreadcrumb.home).toBeUndefined();
            expect(freshBreadcrumb.style).toBeUndefined();
            expect(freshBreadcrumb.styleClass).toBeUndefined();
            expect(freshBreadcrumb.homeAriaLabel).toBeUndefined();
        });

        it('should accept custom values', async () => {
            const testModel: MenuItem[] = [{ label: 'Test', url: '/test' }];
            const testHome: MenuItem = { icon: 'pi pi-home', url: '/' };

            component.model = testModel;
            component.home = testHome;
            component.styleClass = 'custom-class';
            component.homeAriaLabel = 'Custom Home';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(breadcrumbInstance.model).toBe(testModel);
            expect(breadcrumbInstance.home).toBe(testHome);
            expect(breadcrumbInstance.styleClass).toBe('custom-class');
            expect(breadcrumbInstance.homeAriaLabel).toBe('Custom Home');
        });

        it('should have onItemClick output emitter', () => {
            expect(breadcrumbInstance.onItemClick).toBeTruthy();
            expect(typeof breadcrumbInstance.onItemClick.emit).toBe('function');
        });
    });

    describe('Input Properties', () => {
        it('should update model input', async () => {
            const newModel: MenuItem[] = [{ label: 'New Item', url: '/new' }];
            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(breadcrumbInstance.model).toBe(newModel);
        });

        it('should update home input', async () => {
            const newHome: MenuItem = { label: 'Custom Home', icon: 'pi pi-star' };
            component.home = newHome;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(breadcrumbInstance.home).toBe(newHome);
        });

        it('should update style input', async () => {
            const newStyle = { color: 'red', fontSize: '14px' };
            component.style = newStyle;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(breadcrumbInstance.style).toBe(newStyle);
        });

        it('should update styleClass input', async () => {
            component.styleClass = 'test-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(breadcrumbInstance.styleClass).toBe('test-class');
        });

        it('should update homeAriaLabel input', async () => {
            component.homeAriaLabel = 'Go to home page';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(breadcrumbInstance.homeAriaLabel).toBe('Go to home page');
        });

        it('should handle undefined inputs', async () => {
            component.model = undefined;
            component.home = undefined;
            component.style = undefined;
            component.styleClass = undefined;
            component.homeAriaLabel = undefined;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(breadcrumbInstance.model).toBeUndefined();
            expect(breadcrumbInstance.home).toBeUndefined();
            expect(breadcrumbInstance.style).toBeUndefined();
            expect(breadcrumbInstance.styleClass).toBeUndefined();
            expect(breadcrumbInstance.homeAriaLabel).toBeUndefined();
        });
    });

    describe('Home Item Tests', () => {
        it('should display home item when provided', async () => {
            component.home = { label: 'Home', icon: 'pi pi-home' };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeElement = fixture.debugElement.query(By.css('[data-pc-section="homeitem"]'));
            expect(homeElement).toBeTruthy();
        });

        it('should not display home item when not provided', async () => {
            component.home = undefined;
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeElement = fixture.debugElement.query(By.css('[data-pc-section="homeitem"]'));
            expect(homeElement).toBeFalsy();
        });

        it('should display home icon when specified', async () => {
            component.home = { icon: 'pi pi-home' };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeIcon = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item .pi-home'));
            expect(homeIcon).toBeTruthy();
        });

        it('should display default home icon when no icon specified', async () => {
            component.home = { label: 'Home' };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const defaultHomeIcon = fixture.debugElement.query(By.css('[data-p-icon="home"]'));
            expect(defaultHomeIcon).toBeTruthy();
        });

        it('should handle home item with routerLink', async () => {
            component.home = { label: 'Home', routerLink: '/' };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeLink = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item a'));
            expect(homeLink.nativeElement.getAttribute('href')).toBe('/');
        });

        it('should handle home item with url', async () => {
            component.home = { label: 'Home', url: '/home' };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeLink = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item a'));
            expect(homeLink.nativeElement.getAttribute('href')).toBe('/home');
        });

        it('should handle home aria label', async () => {
            component.home = { label: 'Home' };
            component.homeAriaLabel = 'Navigate to home';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeLink = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item a'));
            expect(homeLink.nativeElement.getAttribute('aria-label')).toBe('Navigate to home');
        });

        it('should handle disabled home item', async () => {
            component.home = { label: 'Home', disabled: true };
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeLink = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item a'));
            expect(homeLink.nativeElement.tabIndex).toBe(-1);
        });
    });

    describe('Breadcrumb Items Display', () => {
        it('should display breadcrumb items', async () => {
            component.model = [
                { label: 'First', url: '/first' },
                { label: 'Second', url: '/second' }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const menuItems = fixture.debugElement.queryAll(By.css('[data-pc-section="item"]'));
            expect(menuItems.length).toBe(2);
        });

        it('should display item labels', async () => {
            component.model = [{ label: 'Test Item', url: '/test' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Check if label exists in the component model
            expect(breadcrumbInstance.model?.[0]?.label).toBe('Test Item');
        });

        it('should display item icons', async () => {
            component.model = [{ label: 'Test Item', icon: 'pi pi-file' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const itemIcon = fixture.debugElement.query(By.css('.pi-file'));
            expect(itemIcon).toBeTruthy();
        });

        it('should handle items with routerLink', async () => {
            component.model = [{ label: 'Router Item', routerLink: '/router' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('li.p-breadcrumb-item a').getAttribute('href')).toBe('/router');
        });

        it('should handle invisible items', async () => {
            component.model = [
                { label: 'Visible', url: '/visible' },
                { label: 'Hidden', url: '/hidden', visible: false }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const visibleItems = fixture.debugElement.queryAll(By.css('[data-pc-section="item"]'));
            expect(visibleItems.map((item) => item.nativeElement.textContent.trim())).toEqual(['Visible']);
        });

        it('should display separators between items', async () => {
            component.model = [{ label: 'First' }, { label: 'Second' }];
            component.home = { label: 'Home' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const separators = fixture.debugElement.queryAll(By.css('[data-pc-section="separator"]'));
            expect(separators.length).withContext('between home and First, and First and Second').toBe(2);
        });

        it('should handle HTML labels with escape=false', async () => {
            component.model = [{ label: '<b>Bold Item</b>', escape: false }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(fixture.nativeElement.querySelector('li.p-breadcrumb-item b').textContent).toBe('Bold Item');
        });
    });

    describe('Navigation Tests', () => {
        it('should handle item click', async () => {
            spyOn(breadcrumbInstance, 'onClick').and.callThrough();
            component.model = [{ label: 'Clickable', url: '/click' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const testItem = component.model[0];
            const clickEvent = new MouseEvent('click');
            breadcrumbInstance.onClick(clickEvent, testItem);

            expect(breadcrumbInstance.onClick).toHaveBeenCalledWith(clickEvent, testItem);
        });

        it('should emit onItemClick event', () => {
            spyOn(breadcrumbInstance.onItemClick, 'emit');
            const testItem: MenuItem = { label: 'Test', url: '/test' };
            const clickEvent = new MouseEvent('click');

            breadcrumbInstance.onClick(clickEvent, testItem);

            expect(breadcrumbInstance.onItemClick.emit).toHaveBeenCalledWith({
                originalEvent: clickEvent,
                item: testItem
            });
        });

        it('should execute item command when clicked', () => {
            const commandSpy = jasmine.createSpy('command');
            const testItem: MenuItem = { label: 'Command Item', command: commandSpy };
            const clickEvent = new MouseEvent('click');

            breadcrumbInstance.onClick(clickEvent, testItem);

            expect(commandSpy).toHaveBeenCalledWith({
                originalEvent: clickEvent,
                item: testItem
            });
        });

        it('should prevent default for disabled items', () => {
            const clickEvent = new MouseEvent('click');
            spyOn(clickEvent, 'preventDefault');
            const disabledItem: MenuItem = { label: 'Disabled', disabled: true };

            breadcrumbInstance.onClick(clickEvent, disabledItem);

            expect(clickEvent.preventDefault).toHaveBeenCalled();
        });

        it('should prevent default for items without url or routerLink', () => {
            const clickEvent = new MouseEvent('click');
            spyOn(clickEvent, 'preventDefault');
            const noLinkItem: MenuItem = { label: 'No Link' };

            breadcrumbInstance.onClick(clickEvent, noLinkItem);

            expect(clickEvent.preventDefault).toHaveBeenCalled();
        });

        it('should not prevent default for items with url', () => {
            const clickEvent = new MouseEvent('click');
            spyOn(clickEvent, 'preventDefault');
            const urlItem: MenuItem = { label: 'URL Item', url: '/url' };

            breadcrumbInstance.onClick(clickEvent, urlItem);

            expect(clickEvent.preventDefault).not.toHaveBeenCalled();
        });

        it('should handle click on home item', async () => {
            const homeItem: MenuItem = { label: 'Home', url: '/' };
            const clickEvent = new MouseEvent('click');

            component.home = homeItem;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            breadcrumbInstance.onClick(clickEvent, homeItem);

            expect(component.clickedItem?.item).toBe(homeItem);
        });
    });

    describe('Template Tests', () => {
        it('should handle #item template processing', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestItemTemplateBreadcrumbComponent);
            itemTemplateFixture.detectChanges();
            await itemTemplateFixture.whenStable();

            const itemTemplateBreadcrumb = itemTemplateFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(itemTemplateBreadcrumb.itemTemplate()).toBeDefined();
        });

        it('should render custom item template', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestItemTemplateBreadcrumbComponent);
            itemTemplateFixture.detectChanges();
            await itemTemplateFixture.whenStable();

            const customItem = itemTemplateFixture.debugElement.query(By.css('.custom-item'));
            expect(customItem).toBeTruthy();
            const customLabel = customItem.query(By.css('.custom-label'));
            expect(customLabel).toBeTruthy();
        });

        it('should handle #separator template processing', async () => {
            const separatorTemplateFixture = TestBed.createComponent(TestSeparatorTemplateBreadcrumbComponent);
            separatorTemplateFixture.detectChanges();
            await separatorTemplateFixture.whenStable();

            const separatorBreadcrumb = separatorTemplateFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(separatorBreadcrumb.separatorTemplate()).toBeDefined();
        });

        it('should render custom separator template', async () => {
            const separatorTemplateFixture = TestBed.createComponent(TestSeparatorTemplateBreadcrumbComponent);
            separatorTemplateFixture.detectChanges();
            await separatorTemplateFixture.whenStable();

            const customSeparator = separatorTemplateFixture.debugElement.query(By.css('.custom-separator'));
            expect(customSeparator).toBeTruthy();
            expect(customSeparator.nativeElement.textContent.trim()).toBe('>');
        });

    });

    describe('CSS Classes and Styling', () => {
        it('should apply styleClass to root element', async () => {
            component.styleClass = 'custom-breadcrumb-class';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            // StyleClass is applied to the nav element inside the breadcrumb
            const navElement = fixture.debugElement.query(By.css('nav'));
            expect(navElement.nativeElement.classList.contains('custom-breadcrumb-class')).toBe(true);
        });

        it('should apply custom styles', () => {
            const styleFixture = TestBed.createComponent(TestStyledBreadcrumbComponent);
            styleFixture.detectChanges();

            const { style } = styleFixture.debugElement.query(By.css('nav')).nativeElement as HTMLElement;

            expect([style.border, style.padding, style.backgroundColor]).toEqual(['1px solid rgb(204, 204, 204)', '10px', 'rgb(245, 245, 245)']);
        });

        it('should combine multiple CSS classes correctly', async () => {
            component.styleClass = 'class1 class2';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const navElement = fixture.debugElement.query(By.css('nav'));
            expect(navElement.nativeElement.classList.contains('class1')).toBe(true);
            expect(navElement.nativeElement.classList.contains('class2')).toBe(true);
        });

        it('should have nav element with proper data attributes', () => {
            const navElement = fixture.debugElement.query(By.css('nav'));

            expect(navElement).toBeTruthy();
            expect(navElement.nativeElement.getAttribute('data-pc-name')).toBe('breadcrumb');
            expect(navElement.nativeElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should have ol element with proper data attributes', () => {
            const olElement = fixture.debugElement.query(By.css('ol'));

            expect(olElement).toBeTruthy();
            expect(olElement.nativeElement.getAttribute('data-pc-section')).toBe('list');
        });

        it('should apply individual item styles', async () => {
            component.model = [
                {
                    label: 'Styled Item',
                    style: { color: 'red', fontWeight: 'bold' },
                    styleClass: 'item-class'
                }
            ];
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const item = fixture.nativeElement.querySelector('li.p-breadcrumb-item') as HTMLElement;
            expect([item.style.color, item.style.fontWeight]).toEqual(['red', 'bold']);
            expect(item.classList).toContain('item-class');
        });
    });

    describe('Accessibility Tests', () => {
        it('should have proper ARIA attributes on home link', async () => {
            component.home = { label: 'Home' };
            component.homeAriaLabel = 'Go to homepage';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            const homeLink = fixture.debugElement.query(By.css('li.p-breadcrumb-home-item a'));
            expect(homeLink.nativeElement.getAttribute('aria-label')).toBe('Go to homepage');
        });

        it('should support title attributes', async () => {
            component.home = { label: 'Home', title: 'Home Page' };
            component.model = [{ label: 'Item', title: 'Item Page' }];
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('a')).map((a) => a.title)).toEqual(['Home Page', 'Item Page']);
        });

        it('should support tooltip options', async () => {
            component.home = { label: 'Home', tooltipOptions: { tooltipLabel: 'Home tooltip' } };
            component.model = [{ label: 'Item', tooltipOptions: { tooltipLabel: 'Item tooltip' } }];
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(breadcrumbInstance.home?.tooltipOptions?.tooltipLabel).toBe('Home tooltip');
            expect(breadcrumbInstance.model?.[0]?.tooltipOptions?.tooltipLabel).toBe('Item tooltip');
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined model', async () => {
            component.model = undefined;
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(breadcrumbInstance.model).toBeUndefined();
        });

        it('should handle empty model array', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(breadcrumbInstance.model).toEqual([]);
        });

        it('should handle items without labels', async () => {
            component.model = [{ url: '/no-label' }];
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(breadcrumbInstance.model?.[0]?.url).toBe('/no-label');
        });

        it('should handle items with special characters in labels', async () => {
            const specialItems: MenuItem[] = [
                { label: 'Item with spaces' },
                { label: 'Item-with-dashes' },
                { label: 'Item_with_underscores' },
                { label: 'Item with émojis 🍞' },
                { label: 'Item with @#$%^&*() symbols' },
                { label: 'Item with "quotes" and \'apostrophes\'' },
                { label: 'Item with <html> tags' }
            ];

            for (const item of specialItems) {
                component.model = [item];
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                fixture.detectChanges();

                expect(breadcrumbInstance.model?.[0]?.label).toBe(item.label);
                expect(() => fixture.detectChanges()).not.toThrow();
            }
        });

        it('should handle very long breadcrumb chains', async () => {
            const longModel: MenuItem[] = [];
            for (let i = 0; i < 50; i++) {
                longModel.push({ label: `Item ${i}`, url: `/item${i}` });
            }

            component.model = longModel;
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(breadcrumbInstance.model?.length).toBe(50);
            expect(() => fixture.detectChanges()).not.toThrow();
        });

        it('should handle rapid property changes', async () => {
            const models = [[{ label: 'First' }], [{ label: 'Second' }], [{ label: 'Third' }], [{ label: 'Fourth' }], [{ label: 'Fifth' }]];

            for (let index = 0; index < models.length; index++) {
                const model = models[index];
                component.model = model;
                component.styleClass = `class-${index}`;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                fixture.detectChanges();

                expect(breadcrumbInstance.model).toBe(model);
                expect(breadcrumbInstance.styleClass).toBe(`class-${index}`);
            }
        });

        it('should handle component creation and destruction gracefully', () => {
            expect(() => {
                const tempFixture = TestBed.createComponent(TestBasicBreadcrumbComponent);
                tempFixture.detectChanges();
                const tempInstance = tempFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;
                expect(tempInstance).toBeTruthy();
                tempFixture.destroy();
            }).not.toThrow();
        });

        it('should handle multiple instances independently', async () => {
            const fixture1 = TestBed.createComponent(TestBasicBreadcrumbComponent);
            const fixture2 = TestBed.createComponent(TestBasicBreadcrumbComponent);

            fixture1.componentInstance.model = [{ label: 'Breadcrumb 1' }];
            fixture1.componentInstance.styleClass = 'breadcrumb-1';
            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();
            fixture1.detectChanges();

            fixture2.componentInstance.model = [{ label: 'Breadcrumb 2' }];
            fixture2.componentInstance.styleClass = 'breadcrumb-2';
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();
            fixture2.detectChanges();

            const instance1 = fixture1.debugElement.query(By.directive(Breadcrumb)).componentInstance;
            const instance2 = fixture2.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(instance1.model?.[0]?.label).toBe('Breadcrumb 1');
            expect(instance1.styleClass).toBe('breadcrumb-1');
            expect(instance2.model?.[0]?.label).toBe('Breadcrumb 2');
            expect(instance2.styleClass).toBe('breadcrumb-2');
            expect(instance1).not.toBe(instance2);
        });
    });

    describe('Integration Tests', () => {
        it('should work with static properties', () => {
            const staticFixture = TestBed.createComponent(TestStaticBreadcrumbComponent);
            staticFixture.detectChanges();

            const staticBreadcrumb = staticFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(staticBreadcrumb.model.length).toBe(2);
            expect(staticBreadcrumb.model[0].label).toBe('Category');
            expect(staticBreadcrumb.home.icon).toBe('pi pi-home');
        });

        it('should work with styled component', () => {
            const styleFixture = TestBed.createComponent(TestStyledBreadcrumbComponent);
            styleFixture.detectChanges();

            const navElement = styleFixture.debugElement.query(By.css('nav'));
            expect(navElement.nativeElement.classList.contains('custom-breadcrumb')).toBe(true);
        });

        it('should work with router navigation', () => {
            const routerFixture = TestBed.createComponent(TestRouterBreadcrumbComponent);
            routerFixture.detectChanges();

            const routerBreadcrumb = routerFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(routerBreadcrumb.model[0].routerLink).toBe('/products');
            expect(routerBreadcrumb.home.routerLink).toBe('/');
        });

        it('should maintain state across property changes', async () => {
            component.model = [{ label: 'Initial' }];
            component.styleClass = 'initial-class';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(breadcrumbInstance.model?.[0]?.label).toBe('Initial');
            expect(breadcrumbInstance.styleClass).toBe('initial-class');

            component.model = [{ label: 'Updated' }];
            component.styleClass = 'updated-class';
            fixture.changeDetectorRef.markForCheck();

            await fixture.whenStable();

            fixture.detectChanges();

            expect(breadcrumbInstance.model?.[0]?.label).toBe('Updated');
            expect(breadcrumbInstance.styleClass).toBe('updated-class');
        });

        it('should work with dynamic content changes', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicBreadcrumbComponent);
            const dynamicComponent = dynamicFixture.componentInstance;
            dynamicFixture.detectChanges();

            const dynamicBreadcrumb = dynamicFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(dynamicBreadcrumb.model.length).toBe(0);

            // Add items dynamically
            dynamicComponent.addItem({ label: 'Dynamic 1', url: '/d1' });
            dynamicComponent.addItem({ label: 'Dynamic 2', url: '/d2' });
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();
            dynamicFixture.detectChanges();

            expect(dynamicBreadcrumb.model.length).toBe(2);
            expect(dynamicBreadcrumb.model[0].label).toBe('Dynamic 1');

            // Clear items
            dynamicComponent.clearItems();
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();
            dynamicFixture.detectChanges();

            expect(dynamicBreadcrumb.model.length).toBe(0);
        });

        it('should handle complete workflow with templates', async () => {
            const templateFixture = TestBed.createComponent(TestItemTemplateBreadcrumbComponent);
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            const templateBreadcrumb = templateFixture.debugElement.query(By.directive(Breadcrumb)).componentInstance;

            expect(templateBreadcrumb.model.length).toBe(2);
            expect(templateBreadcrumb.home.label).toBe('Custom Home');
            expect(templateBreadcrumb.itemTemplate()).toBeDefined();
        });
    });

    describe('Public Methods', () => {
        it('should have onClick method', () => {
            expect(typeof breadcrumbInstance.onClick).toBe('function');
        });

        it('should call onClick programmatically', () => {
            spyOn(breadcrumbInstance.onItemClick, 'emit');

            const testItem: MenuItem = { label: 'Test', url: '/test' };
            const mockEvent = new MouseEvent('click');
            breadcrumbInstance.onClick(mockEvent, testItem);

            expect(breadcrumbInstance.onItemClick.emit).toHaveBeenCalledWith({
                originalEvent: mockEvent,
                item: testItem
            });
        });

        it('should handle onClick with item command', () => {
            const commandSpy = jasmine.createSpy('commandSpy');
            const testItem: MenuItem = { label: 'Command Item', command: commandSpy };
            const mockEvent = new MouseEvent('click');

            breadcrumbInstance.onClick(mockEvent, testItem);

            expect(commandSpy).toHaveBeenCalledWith({
                originalEvent: mockEvent,
                item: testItem
            });
        });

        it('should handle preventDefault in onClick for disabled items', () => {
            const mockEvent = new MouseEvent('click');
            spyOn(mockEvent, 'preventDefault');
            const disabledItem: MenuItem = { label: 'Disabled', disabled: true };

            breadcrumbInstance.onClick(mockEvent, disabledItem);

            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should return early for disabled items in onClick', () => {
            spyOn(breadcrumbInstance.onItemClick, 'emit');
            const mockEvent = new MouseEvent('click');
            const disabledItem: MenuItem = { label: 'Disabled', disabled: true };

            breadcrumbInstance.onClick(mockEvent, disabledItem);

            expect(breadcrumbInstance.onItemClick.emit).not.toHaveBeenCalled();
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<Breadcrumb>;
        let ptBreadcrumb: Breadcrumb;

        beforeEach(() => {
            ptFixture = TestBed.createComponent(Breadcrumb);
            ptBreadcrumb = ptFixture.componentInstance;
            ptFixture.componentRef.setInput('model', [
                { label: 'Item 1', url: '/item1' },
                { label: 'Item 2', url: '/item2' }
            ]);
            ptFixture.componentRef.setInput('home', { icon: 'pi pi-home', url: '/' });
        });

        it('Case 1: should apply simple string classes to PT sections', () => {
            ptFixture.componentRef.setInput('pt', {
                list: 'LIST_CLASS',
                homeItem: 'HOME_ITEM_CLASS',
                item: 'ITEM_CLASS',
                separator: 'SEPARATOR_CLASS'
            });
            ptFixture.detectChanges();

            const listEl = ptFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            expect(listEl.classList.contains('LIST_CLASS')).toBe(true);
        });

        it('Case 2: should apply PT as objects with class, style, and data attributes', () => {
            ptFixture.componentRef.setInput('pt', {
                list: {
                    class: 'LIST_OBJECT_CLASS',
                    style: 'background-color: red',
                    'data-p-test': true,
                    'aria-label': 'Test List'
                }
            });
            ptFixture.detectChanges();

            const listEl = ptFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            expect(listEl.classList.contains('LIST_OBJECT_CLASS')).toBe(true);
            expect(listEl.getAttribute('data-p-test')).toBe('true');
            expect(listEl.getAttribute('aria-label')).toBe('Test List');
        });

        it('Case 3: should apply mixed object and string PT values', () => {
            ptFixture.componentRef.setInput('pt', {
                list: {
                    class: 'LIST_MIXED_CLASS'
                },
                homeItem: 'HOME_ITEM_STRING_CLASS'
            });
            ptFixture.detectChanges();

            const listEl = ptFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            expect(listEl.classList.contains('LIST_MIXED_CLASS')).toBe(true);
        });

        it('Case 4: should use instance variables in PT functions', () => {
            ptFixture.componentRef.setInput('pt', {
                list: ({ instance }) => {
                    return {
                        class: {
                            HAS_MODEL: instance?.model?.length > 0
                        }
                    };
                },
                homeItem: ({ instance }) => {
                    return {
                        style: {
                            'background-color': instance?.home ? 'yellow' : 'red'
                        }
                    };
                }
            });
            ptFixture.detectChanges();

            const listEl = ptFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            expect(listEl.classList.contains('HAS_MODEL')).toBe(true);
        });

        it('Case 5: should handle event binding in PT', () => {
            let clicked = false;
            ptFixture.componentRef.setInput('pt', {
                list: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            });
            ptFixture.detectChanges();

            const listEl = ptFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            listEl.click();
            expect(clicked).toBe(true);
        });

        it('Case 6: should apply inline PT object', () => {
            const inlineFixture = TestBed.createComponent(Breadcrumb);
            inlineFixture.componentRef.setInput('pt', {
                list: 'INLINE_CLASS'
            });
            inlineFixture.componentRef.setInput('model', [{ label: 'Item 1' }]);
            inlineFixture.detectChanges();

            const listEl = inlineFixture.nativeElement.querySelector('[data-pc-section="list"]');
            expect(listEl).toBeTruthy();
            expect(listEl.classList.contains('INLINE_CLASS')).toBe(true);
        });

        it('Case 8: should execute PT hooks', () => {
            let hookCalled = false;
            ptFixture.componentRef.setInput('pt', {
                list: 'HOOK_CLASS',
                hooks: {
                    onInit: () => {
                        hookCalled = true;
                    }
                }
            });
            ptFixture.detectChanges();

            expect(hookCalled).toBe(true);
        });

        it('should call getPTOptions with correct context for items', () => {
            const testModel: MenuItem[] = [
                { label: 'Item 1', url: '/item1' },
                { label: 'Item 2', url: '/item2' }
            ];

            spyOn(ptBreadcrumb, 'getPTOptions').and.callThrough();
            ptFixture.detectChanges();

            // Verify getPTOptions is called with correct parameters
            expect(ptBreadcrumb.getPTOptions(testModel[0], 0, 'item')).toBeDefined();
        });

        it('should pass item and index context to getPTOptions', () => {
            const testModel: MenuItem[] = [{ label: 'Test', url: '/test' }];

            const result = ptBreadcrumb.getPTOptions(testModel[0], 0, 'item');
            expect(result).toBeDefined();
        });

        it('should apply PT with context for breadcrumb items', () => {
            ptFixture.componentRef.setInput('pt', {
                item: ({ context }) => {
                    return {
                        class: {
                            HAS_ITEM: !!context?.item,
                            INDEX_ZERO: context?.index === 0
                        }
                    };
                }
            });
            ptFixture.detectChanges();

            const itemEl = ptFixture.nativeElement.querySelector('[data-pc-section="item"]');
            expect(itemEl.classList.contains('HAS_ITEM')).toBe(true);
            expect(itemEl.classList.contains('INDEX_ZERO')).toBe(true);
        });
    });
});

/** What a person does with it. Each of these fails on the component as it came from upstream, but for the ones marked (control). */
describe('Breadcrumb in the hands of a user', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        imports: [BreadcrumbModule],
        template: `
            <agl-breadcrumb [home]="home()" [model]="model()" [homeAriaLabel]="homeName()" [ariaLabel]="name()" />
            <agl-breadcrumb id="picked" [model]="model()" (onItemClick)="picked.push($event.item.label!)" />
        `
    })
    class Host {
        home = signal<MenuItem | undefined>(undefined);
        model = signal<MenuItem[] | undefined>(undefined);
        homeName = signal<string | undefined>(undefined);
        name = signal<string | undefined>(undefined);
        picked: string[] = [];
    }

    @Component({
    changeDetection: ChangeDetectionStrategy.Eager, template: '' })
    class Page {}

    let fixture: ComponentFixture<Host>;
    let host: Host;
    let router: Router;
    let done: string[];

    const command = (event: { item?: { label?: string } }) => done.push(event.item!.label ?? 'home');
    const first = () => fixture.nativeElement.querySelector('agl-breadcrumb') as HTMLElement;
    const link = (words: string, within = first()) => Array.from(within.querySelectorAll('a')).find((a) => a.textContent!.trim() === words)!;
    const drawn = () => Array.from(first().querySelectorAll('li')).map((li) => (li.classList.contains('p-breadcrumb-separator') ? '>' : li.textContent!.trim() || 'home'));

    async function show(model: MenuItem[] | undefined, home?: MenuItem) {
        host.model.set(model);
        host.home.set(home);
        await fixture.whenStable();
    }

    async function press(target: HTMLElement, key: string, init: KeyboardEventInit = {}) {
        const event = new KeyboardEvent('keydown', { key, code: key === ' ' ? 'Space' : key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await fixture.whenStable();
        return event;
    }

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [Host], providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', component: Page }])] });
        fixture = TestBed.createComponent(Host);
        host = fixture.componentInstance;
        router = TestBed.inject(Router);
        done = [];
        await router.navigateByUrl('/orders/july?page=2#top');
        await fixture.whenStable();
    });

    it('has a name, of its own or of the translation', async () => {
        const name = () => first().querySelector('nav')!.getAttribute('aria-label');

        expect(name()).toBe('Breadcrumb');
        TestBed.inject(AnguluxConfig).setTranslation({ aria: { breadcrumb: 'Fil d’Ariane', home: 'Accueil' } });
        await show([{ label: 'Orders' }], { url: '/' });
        host.name.set('Where the order is');
        await fixture.whenStable();
        expect(name()).toBe('Where the order is');
        expect(first().querySelector('a')!.getAttribute('aria-label')).toBe('Accueil');
    });

    it('says which item is the page: words at the end, or a link whose address it is', async () => {
        const current = () => Array.from(first().querySelectorAll('[aria-current="page"]')).map((a) => a.textContent!.trim());

        await show([{ label: 'Orders', routerLink: '/orders' }, { label: 'July' }], { routerLink: '/' });
        expect(current()).toEqual(['July']);
        await show([
            { label: 'Orders', routerLink: '/orders' },
            { label: 'July', routerLink: '/orders/july' }
        ]);
        await fixture.whenStable();
        expect(current()).withContext('whatever follows the ? and the #').toEqual(['July']);
        await show([{ label: 'All', routerLink: '/' }, { label: 'Orders', routerLink: '/orders' }]);
        expect(current()).withContext('a trail that ends at the page above').toEqual([]);
        await show([{ label: 'July' }, { label: 'Orders', url: '/orders' }]);
        expect(current()).withContext('words that are not at the end').toEqual([]);
    });

    it('draws a separator between two items that show, for the eye only', async () => {
        const hidden = { label: 'Hidden', visible: false };

        await show([hidden, { label: 'Orders' }, hidden, { label: 'July' }, hidden], { label: 'Start' });
        expect(drawn()).toEqual(['Start', '>', 'Orders', '>', 'July']);
        await show([{ label: 'Orders' }], { label: 'Start', visible: false });
        expect(drawn()).withContext('the first one hidden').toEqual(['Orders']);
        await show([], {});
        expect(drawn()).withContext('nothing after the first one').toEqual(['home']);
        await show(undefined, { label: 'Start' });
        expect(drawn()).withContext('no model').toEqual(['Start']);
        await show([{ label: 'Orders' }, { label: 'July' }]);
        const separator = first().querySelector('li.p-breadcrumb-separator')!;
        expect(separator.getAttribute('aria-hidden')).toBe('true');
        expect(separator.querySelector('svg')!.classList).toContain('p-breadcrumb-separator-icon');
    });

    it('presses an item that has a command and no address, once for a key held down', async () => {
        await show([{ label: 'Files', command }, { label: 'Photos' }]);
        const files = link('Files');

        expect(files.getAttribute('role')).toBe('button');
        expect(files.tabIndex).toBe(0);
        expect((await press(files, 'Enter')).defaultPrevented).toBeTrue();
        expect((await press(files, ' ')).defaultPrevented)
            .withContext('Space would scroll the page')
            .toBeTrue();
        await press(files, 'Enter', { repeat: true });
        await press(files, 'ArrowRight');
        expect(done).toEqual(['Files', 'Files']);
    });

    it('presses an item where only the trail listens, and leaves the last one words', async () => {
        await show([{ label: 'Orders' }, { label: 'July' }]);
        const picked = fixture.nativeElement.querySelector('#picked') as HTMLElement;

        await press(link('Orders', picked), 'Enter');
        expect(host.picked).toEqual(['Orders']);
        expect(link('July', picked).getAttribute('role')).toBeNull();
        expect(link('July', picked).tabIndex).toBe(-1);
        expect(link('Orders').tabIndex).withContext('nobody listens to this one').toBe(-1);
    });

    it('keeps the focus on an item that its own command makes the last', async () => {
        await show([{ label: 'Files', command: () => host.model.set([{ label: 'Files' }]) }, { label: 'Photos' }]);
        link('Files').focus();
        await press(link('Files'), 'Enter');
        expect(drawn()).toEqual(['Files']);
        expect(document.activeElement).toBe(link('Files'));
    });

    it('goes nowhere from a disabled item, and says that it is disabled', async () => {
        const disabled = true;

        await show([{ label: 'Orders', routerLink: '/orders', disabled, command }, { label: 'July', url: '#july', disabled, command }, { label: 'Files', disabled, command }, { label: 'Here' }], { routerLink: '/home', disabled, command });
        const links = Array.from(first().querySelectorAll('a')).slice(0, 4);

        for (const a of links) {
            a.click();
            await press(a, 'Enter');
            expect(a.getAttribute('aria-disabled')).toBe('true');
            expect(a.hasAttribute('href')).toBeFalse();
            expect(a.tabIndex).toBe(-1);
            expect(a.closest('li')!.classList).toContain('p-disabled');
        }
        expect(links.map((a) => a.getAttribute('role'))).toEqual(['link', 'link', 'link', 'button']);
        expect(router.url).toBe('/orders/july?page=2#top');
        expect(done).toEqual([]);
    });

    it('gives a link no address and no window that the item does not name', async () => {
        await show([{ label: 'Orders', url: '/orders' }, { label: 'July' }], {});
        const [home, orders] = Array.from(first().querySelectorAll('a'));

        expect(home.getAttribute('href')).toBeNull();
        expect(orders.getAttribute('target')).toBeNull();
        expect(home.getAttribute('target')).toBeNull();
    });

    it('names a first item that has only an icon, and leaves one with words or a title to them', async () => {
        const name = () => first().querySelector('a')!.getAttribute('aria-label');

        await show([], { url: '/' });
        expect(name()).toBe('Home');
        expect(first().querySelector('a')!.getAttribute('role')).withContext('it is a link').toBeNull();
        await show([], { url: '/', label: 'Start' });
        expect(name()).toBeNull();
        await show([], { url: '/', title: 'To the start' });
        expect(name()).toBeNull();
        host.homeName.set('Dashboard');
        await fixture.whenStable();
        expect(name()).toBe('Dashboard');

        host.homeName.set(undefined);
        await show([], {});
        const home = first().querySelector('a')!;
        expect([home.getAttribute('role'), name(), home.getAttribute('aria-current')])
            .withContext('a name needs a role, where the first item is the page and only an icon')
            .toEqual(['img', 'Home', 'page']);
    });

    it('follows its links, and tells the application (control)', async () => {
        await show([{ label: 'Orders', routerLink: '/orders', queryParams: { page: 1 }, command }, { label: 'July' }]);
        link('Orders').click();
        await fixture.whenStable();
        expect(router.url).toBe('/orders?page=1');
        expect(done).toEqual(['Orders']);
    });
});
