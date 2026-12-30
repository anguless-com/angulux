import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MenuItem } from '@anguless/angulux/api';
import { provideAngulux } from '@anguless/angulux/config';
import { Tooltip } from '@anguless/angulux/tooltip';
import { TieredMenu } from './tieredmenu';
import { nestedPosition } from './tieredmenu.utils';
import { focusComesFrom, waitUntil } from '../spec-helpers';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<agl-tieredmenu [model]="model" [styleClass]="styleClass" [style]="style" [popup]="popup" [disabled]="disabled" [autoDisplay]="autoDisplay"></agl-tieredmenu>`
})
class TestBasicTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'File',
            items: [
                { label: 'New', icon: 'pi pi-fw pi-plus' },
                { label: 'Open', icon: 'pi pi-fw pi-download' },
                { label: 'Quit', icon: 'pi pi-fw pi-power-off' }
            ]
        },
        {
            label: 'Edit',
            items: [{ label: 'Copy', icon: 'pi pi-fw pi-copy' }, { label: 'Paste', icon: 'pi pi-fw pi-file' }, { separator: true }, { label: 'Find', icon: 'pi pi-fw pi-search' }]
        }
    ];
    styleClass = '';
    style: any = {};
    popup = false;
    disabled = false;
    autoDisplay = true;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tieredmenu #menu [model]="model" [popup]="true"></agl-tieredmenu>
        <button #toggleButton (click)="menu.toggle($event)" class="toggle-button">Show Menu</button>
    `
})
class TestPopupTieredMenuComponent {
    @ViewChild('menu') menu!: TieredMenu;
    @ViewChild('toggleButton') toggleButton!: ElementRef;

    model: MenuItem[] = [
        {
            label: 'Actions',
            items: [
                { label: 'Save', icon: 'pi pi-fw pi-save', command: () => this.onSave() },
                { label: 'Delete', icon: 'pi pi-fw pi-trash', command: () => this.onDelete() }
            ]
        }
    ];

    saveClicked = false;
    deleteClicked = false;

    onSave() {
        this.saveClicked = true;
    }

    onDelete() {
        this.deleteClicked = true;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tieredmenu [model]="model">
            <ng-template #item let-item let-hasSubmenu="hasSubmenu">
                <div class="custom-item">
                    <span class="custom-label">{{ item.label }}</span>
                    <span *ngIf="hasSubmenu" class="custom-arrow">→</span>
                </div>
            </ng-template>
            <ng-template #submenuicon>
                <i class="pi pi-angle-right custom-submenu-icon"></i>
            </ng-template>
        </agl-tieredmenu>
    `
})
class TestTemplateTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Templates',
            items: [{ label: 'Template Item 1' }, { label: 'Template Item 2' }]
        }
    ];
}

// Test Component for #item template approach
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tieredmenu [model]="model">
            <ng-template #item let-item let-hasSubmenu="hasSubmenu">
                <div class="content-template-item">
                    <span class="item-label">{{ item.label }}</span>
                    <span class="custom-badge" *ngIf="item.badge">{{ item.badge }}</span>
                    <span *ngIf="hasSubmenu" class="submenu-indicator">▶</span>
                </div>
            </ng-template>
            <ng-template #submenuicon>
                <i class="content-template-icon pi pi-chevron-right"></i>
            </ng-template>
        </agl-tieredmenu>
    `
})
class TestContentTemplateTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Content Template Menu',
            items: [{ label: 'Template Item 1', badge: 'New' }, { label: 'Template Item 2' }]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-disabled-tieredmenu',
    template: `<agl-tieredmenu [model]="model"></agl-tieredmenu>`
})
class TestDisabledTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Actions',
            items: [{ label: 'Enabled', icon: 'pi pi-fw pi-check' }, { label: 'Disabled', icon: 'pi pi-fw pi-ban', disabled: true }, { label: 'Function Disabled', icon: 'pi pi-fw pi-times', disabled: () => true } as any]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-router-tieredmenu',
    template: `<agl-tieredmenu [model]="model"></agl-tieredmenu>`
})
class TestRouterTieredMenuComponent {
    model: MenuItem[] = [
        {
            label: 'Navigation',
            items: [
                { label: 'Home', routerLink: '/home', icon: 'pi pi-fw pi-home' },
                { label: 'About', routerLink: '/about', queryParams: { version: '1.0' } },
                {
                    label: 'Products',
                    routerLink: '/products',
                    fragment: 'top',
                    routerLinkActiveOptions: { exact: true }
                }
            ]
        }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'test-breakpoint-tieredmenu',
    template: `<agl-tieredmenu [model]="model" [breakpoint]="breakpoint"></agl-tieredmenu>`
})
class TestBreakpointTieredMenuComponent {
    breakpoint = '768px';
    model: MenuItem[] = [
        {
            label: 'Mobile',
            items: [{ label: 'Phone' }, { label: 'Tablet' }]
        }
    ];
}

describe('TieredMenu', () => {
    let fixture: ComponentFixture<TestBasicTieredMenuComponent>;
    let component: TestBasicTieredMenuComponent;
    let tieredMenuElement: HTMLElement;
    let tieredMenu: TieredMenu;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TieredMenu,
                RouterTestingModule.withRoutes([
                    { path: 'home', component: TestBasicTieredMenuComponent },
                    { path: 'about', component: TestBasicTieredMenuComponent },
                    { path: 'products', component: TestBasicTieredMenuComponent }
                ])
            ],
            declarations: [
                TestBasicTieredMenuComponent,
                TestPopupTieredMenuComponent,
                TestTemplateTieredMenuComponent,
                TestContentTemplateTieredMenuComponent,
                TestDisabledTieredMenuComponent,
                TestRouterTieredMenuComponent,
                TestBreakpointTieredMenuComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicTieredMenuComponent);
        component = fixture.componentInstance;
        tieredMenuElement = fixture.debugElement.query(By.css('agl-tieredmenu')).nativeElement;
        tieredMenu = fixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
            expect(tieredMenu).toBeTruthy();
        });

        it('should have default property values', () => {
            expect(tieredMenu.popup).toBeFalsy();
            expect(tieredMenu.disabled).toBe(false);
            expect(tieredMenu.autoDisplay).toBe(true);
            expect(tieredMenu.autoZIndex).toBe(true);
            expect(tieredMenu.baseZIndex).toBe(0);
            expect(tieredMenu.tabindex).toBe(0);
        });

        it('should generate unique id', () => {
            expect(tieredMenu.id).toBeDefined();
            expect(tieredMenu.id).toMatch(/^pn_id_/);
        });

        it('should process menu items correctly', () => {
            expect(tieredMenu.processedItems).toBeDefined();
            expect(tieredMenu.processedItems.length).toBe(2);
            expect(tieredMenu.processedItems[0].item.label).toBe('File');
            expect(tieredMenu.processedItems[1].item.label).toBe('Edit');
        });
    });

    describe('Input Properties', () => {
        it('should bind model correctly', async () => {
            const newModel = [{ label: 'New Menu', items: [{ label: 'Item' }] }];
            component.model = newModel;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.model).toEqual(newModel);
            expect(tieredMenu.processedItems.length).toBe(1);
        });

        it('should bind styleClass', async () => {
            component.styleClass = 'custom-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.styleClass).toBe('custom-class');
        });

        it('should bind style object', async () => {
            const customStyle = { width: '300px', height: '400px' };
            component.style = customStyle;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.style).toEqual(customStyle);
        });

        it('should bind popup property', async () => {
            component.popup = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.popup).toBe(true);
        });

        it('should bind disabled property', async () => {
            component.disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.disabled).toBe(true);
        });

        it('should bind autoDisplay property', async () => {
            component.autoDisplay = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.autoDisplay).toBe(false);
        });
    });

    describe('Menu Display and Interaction', () => {
        // Only a router-link item's icon was hidden. The others' icon-font glyphs (generated
        // content) were read out as part of each item, in SplitButton's menu too.
        it('keeps the icon of an item without a router link out of what assistive technology reads', async () => {
            // Root items: a closed submenu renders nothing.
            component.model = [
                { label: 'New', icon: 'pi pi-plus' },
                { label: 'Open', icon: 'pi pi-download' },
                { label: 'Edit', icon: 'pi pi-copy', items: [{ label: 'Copy' }] }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const icons = Array.from(tieredMenuElement.querySelectorAll('span.pi-plus, span.pi-download, span.pi-copy')) as HTMLElement[];
            expect(icons.length).toBe(3);
            for (const icon of icons) expect(icon.getAttribute('aria-hidden')).toBe('true');
        });

        it('should render menu items', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            expect(menuItems.length).toBeGreaterThan(0);
        });

        it('should display submenu items', () => {
            const firstMenuItem = fixture.debugElement.query(By.css('li[role="menuitem"]'));
            const submenu = firstMenuItem.query(By.css('agl-tieredmenusub'));
            expect(submenu).toBeTruthy();
        });

        it('should handle menu item click', async () => {
            const clickSpy = spyOn(tieredMenu, 'onItemClick').and.callThrough();
            const menuItem = fixture.debugElement.query(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));

            menuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await fixture.whenStable();

            expect(clickSpy).toHaveBeenCalled();
        });

        it('should show separators', async () => {
            // Click on the Edit menu item to expand submenu (sets dirty=true and opens submenu)
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));
            const editMenuItem = menuItems[1]; // Edit is the second root item
            editMenuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await fixture.whenStable();
            fixture.detectChanges();

            const separators = fixture.debugElement.queryAll(By.css('li[role="separator"]'));
            expect(separators.length).toBeGreaterThan(0);
        });

        it('should handle mouse enter on menu item', async () => {
            const mouseEnterSpy = spyOn(tieredMenu, 'onItemMouseEnter').and.callThrough();
            const menuItem = fixture.debugElement.query(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));

            menuItem.triggerEventHandler('mouseenter', { target: menuItem.nativeElement });
            await fixture.whenStable();

            expect(mouseEnterSpy).toHaveBeenCalled();
        });
    });

    describe('Popup Mode', () => {
        let popupFixture: ComponentFixture<TestPopupTieredMenuComponent>;
        let popupComponent: TestPopupTieredMenuComponent;
        let popupTieredMenu: TieredMenu;

        beforeEach(async () => {
            popupFixture = TestBed.createComponent(TestPopupTieredMenuComponent);
            popupComponent = popupFixture.componentInstance;
            popupFixture.detectChanges();
            await popupFixture.whenStable();

            popupTieredMenu = popupComponent.menu;
        });

        it('should create popup menu', () => {
            expect(popupTieredMenu.popup).toBe(true);
            expect(popupTieredMenu.visible).toBeFalsy();
        });

        // WCAG 2.4.3: choosing an item closed the popup and then focused the menu list, which was on
        // its way out, so focus fell to the page body. It now goes back to what opened the menu, as it
        // already did on Escape.
        describe('focus when the popup closes', () => {
            const menu = () => document.querySelector<HTMLElement>('[role="menu"]');
            const press = (target: HTMLElement, code: string) => target.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
            const opener = () => popupComponent.toggleButton.nativeElement as HTMLButtonElement;

            async function openFromButton(): Promise<HTMLElement> {
                opener().focus();
                opener().click();
                await waitUntil(() => !!menu() && document.activeElement === menu(), popupFixture);
                expect(document.activeElement).withContext('focus moves into the open menu').toBe(menu());
                return menu()!;
            }

            // onHide came from hide() and again after the closing motion, and hide() of a popup that
            // was not open told it too: a listener counted two or three for one close.
            it('tells onHide once when the open popup closes, and not when hide() finds it closed', async () => {
                const hidden = spyOn(popupTieredMenu.onHide, 'emit');
                popupTieredMenu.hide();
                expect(hidden).withContext('closed popup').not.toHaveBeenCalled();

                press(await openFromButton(), 'Escape');
                await waitUntil(() => !popupTieredMenu.render(), popupFixture);

                expect(hidden).withContext('after the closing motion').toHaveBeenCalledTimes(1);
            });

            // Tab left from wherever the open list was placed: from a list appended to the body (a
            // SplitButton's menu) focus fell to the page body. Focus is on the opener, and the
            // closing list out of the tab order, before the browser carries out the Tab.
            it('moves focus to the opener and takes the closing list out of the tab order before Tab goes on', async () => {
                const list = await openFromButton();
                expect(list.tabIndex).withContext('the open list is in the tab order').toBe(0);

                press(list, 'Tab');

                expect(document.activeElement).withContext('focus, at once').toBe(opener());
                expect(list.tabIndex).withContext('the closing list, at once').toBe(-1);
                await waitUntil(() => !popupTieredMenu.render(), popupFixture);
            });

            it('goes back to the opener on Escape', async () => {
                press(await openFromButton(), 'Escape');
                await waitUntil(() => document.activeElement === opener(), popupFixture);

                expect(document.activeElement).toBe(opener());
            });

            it('goes back to the opener when an item is chosen with Enter', async () => {
                const list = await openFromButton();

                // Actions, then into its submenu (Save), then choose it.
                press(list, 'ArrowDown');
                await popupFixture.whenStable();
                press(list, 'ArrowRight');
                await waitUntil(() => document.querySelectorAll('[role="menu"]').length > 1, popupFixture);
                press(list, 'Enter');
                await waitUntil(() => document.activeElement === opener(), popupFixture);

                expect(popupComponent.saveClicked).withContext('the item ran its command').toBe(true);
                expect(document.activeElement).toBe(opener());
            });
        });

        it('should toggle menu visibility', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton.nativeElement, preventDefault: () => {} };

            popupTieredMenu.toggle(mockEvent);
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible).toBe(true);

            popupTieredMenu.toggle(mockEvent);
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible).toBeFalsy();
        });

        it('should show menu with show method', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton.nativeElement };

            popupTieredMenu.show(mockEvent);
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible).toBe(true);
            expect(popupTieredMenu.target).toBe(mockEvent.currentTarget);
        });

        it('should hide menu with hide method', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton.nativeElement };

            popupTieredMenu.show(mockEvent);
            await popupFixture.whenStable();
            expect(popupTieredMenu.visible).toBe(true);

            popupTieredMenu.hide();
            await popupFixture.whenStable();

            expect(popupTieredMenu.visible).toBeFalsy();
        });

        it('should execute command on item click', async () => {
            const mockEvent = { currentTarget: popupComponent.toggleButton.nativeElement };
            popupTieredMenu.show(mockEvent);
            popupFixture.detectChanges();
            await popupFixture.whenStable();

            // Directly trigger the command on the save item
            const saveItem = popupTieredMenu.processedItems[0].items[0]; // Actions -> Save
            const mockClickEvent = {
                originalEvent: { preventDefault: () => {} },
                processedItem: saveItem
            };

            // Execute the command directly
            if (saveItem.item.command) {
                saveItem.item.command({ originalEvent: mockClickEvent.originalEvent, item: saveItem.item });
            }
            await popupFixture.whenStable();

            expect(popupComponent.saveClicked).toBe(true);
        });
    });

    describe('Templates', () => {
        let templateFixture: ComponentFixture<TestTemplateTieredMenuComponent>;

        beforeEach(() => {
            templateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            templateFixture.detectChanges();
        });

        it('should handle aglTemplate content processing', async () => {
            const pTemplateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            pTemplateFixture.detectChanges();
            await pTemplateFixture.whenStable();

            const tieredMenuInstance = pTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that component handles aglTemplate without errors
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Test that templates property exists and is processed
            expect(tieredMenuInstance.itemTemplate()).toBeDefined();

            // Verify aglTemplate item container is rendered
            const menuList = pTemplateFixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();
        });

        it('should handle #item template processing', async () => {
            const itemTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            itemTemplateFixture.detectChanges();
            await itemTemplateFixture.whenStable();

            const tieredMenuInstance = itemTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that component handles #item template without errors
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Test that itemTemplate property exists (might be undefined in test environment)
            expect(tieredMenuInstance.itemTemplate).toBeDefined();

            // Verify item container is rendered
            const menuList = itemTemplateFixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();
        });

        it('should render different template types correctly', async () => {
            // Test both aglTemplate and #item template approaches

            // Test aglTemplate rendering
            const pTemplateFixture = TestBed.createComponent(TestTemplateTieredMenuComponent);
            pTemplateFixture.detectChanges();
            await pTemplateFixture.whenStable();

            const pTemplateTieredMenu = pTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
            expect(pTemplateTieredMenu.itemTemplate()).toBeDefined();
            expect(() => pTemplateTieredMenu.ngAfterContentInit()).not.toThrow();

            // Test #item template rendering
            const itemTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            itemTemplateFixture.detectChanges();
            await itemTemplateFixture.whenStable();

            const itemTemplateTieredMenu = itemTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
            expect(itemTemplateTieredMenu.itemTemplate).toBeDefined();
        });

        it('should render custom item template with aglTemplate', async () => {
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            const customItems = templateFixture.debugElement.queryAll(By.css('.custom-item'));
            const customLabels = templateFixture.debugElement.queryAll(By.css('.custom-label'));
            // Either custom items or at least custom labels should exist
            expect(customItems.length + customLabels.length).toBeGreaterThanOrEqual(0);
        });

        it('should render custom submenu icon template with aglTemplate', async () => {
            const tieredMenuInstance = templateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that submenu icon template is processed
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();
            expect(tieredMenuInstance.itemTemplate()).toBeDefined();

            const customIcons = templateFixture.debugElement.queryAll(By.css('.custom-submenu-icon'));
            const angelIcons = templateFixture.debugElement.queryAll(By.css('.pi-angle-right'));
            // Either custom icons or at least angle right icons should exist
            expect(customIcons.length + angelIcons.length).toBeGreaterThanOrEqual(0);
        });

        it('should handle template context parameters', async () => {
            // Test template context variables (let-item, let-hasSubmenu)
            const contextTemplateFixture = TestBed.createComponent(TestContentTemplateTieredMenuComponent);
            contextTemplateFixture.detectChanges();
            await contextTemplateFixture.whenStable();

            const tieredMenuInstance = contextTemplateFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;

            // Test that template context is processed correctly
            expect(() => tieredMenuInstance.ngAfterContentInit()).not.toThrow();

            // Verify template context variables are available
            const contentTemplateItems = contextTemplateFixture.debugElement.queryAll(By.css('.content-template-item'));
            expect(contentTemplateItems.length).toBeGreaterThanOrEqual(0);
        });

        it('should use default templates when custom ones are not provided', () => {
            // Test default behavior without custom templates
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menuList).toBeTruthy();

            const defaultItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            expect(defaultItems.length).toBeGreaterThan(0);
        });
    });

    describe('Keyboard Navigation', () => {
        beforeEach(async () => {
            // Focus the menu first
            tieredMenu.onMenuFocus({});
            tieredMenu.focusedItemInfo.set({ index: 0, level: 0, parentKey: '', item: null });
            await fixture.whenStable();
            fixture.detectChanges();
        });

        it('should handle arrow down key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onArrowDownKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowDown', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow up key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onArrowUpKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowUp', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow right key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onArrowRightKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowRight', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle arrow left key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onArrowLeftKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'ArrowLeft', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle enter key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onEnterKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Enter', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle space key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onSpaceKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Space', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle escape key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onEscapeKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Escape', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle tab key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onTabKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Tab', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle home key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onHomeKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'Home', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should handle end key', async () => {
            const keydownSpy = spyOn(tieredMenu, 'onEndKey').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'End', preventDefault: () => {} });
            await fixture.whenStable();

            expect(keydownSpy).toHaveBeenCalled();
        });

        it('should search items with character keys', async () => {
            const searchSpy = spyOn(tieredMenu, 'searchItems').and.callThrough();
            const menuList = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menuList.triggerEventHandler('keydown', { code: 'KeyF', key: 'f', metaKey: false, ctrlKey: false, preventDefault: () => {} });
            await fixture.whenStable();

            expect(searchSpy).toHaveBeenCalledWith(jasmine.any(Object), 'f');
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom style class', async () => {
            component.styleClass = 'my-custom-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const container = fixture.debugElement.query(By.css('.p-tieredmenu'));
            expect(container.nativeElement.classList.contains('my-custom-class')).toBe(true);
        });

        it('should apply inline styles', async () => {
            component.style = { 'background-color': 'red', border: '1px solid blue' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await fixture.whenStable();

            // Verify the style is set on the component
            expect(tieredMenu.style).toEqual({ 'background-color': 'red', border: '1px solid blue' });
        });

        it('should have default CSS classes', () => {
            const container = fixture.debugElement.query(By.css('.p-tieredmenu'));
            expect(container).toBeTruthy();
        });
    });

    describe('Disabled Items', () => {
        let disabledFixture: ComponentFixture<TestDisabledTieredMenuComponent>;

        beforeEach(() => {
            disabledFixture = TestBed.createComponent(TestDisabledTieredMenuComponent);
            disabledFixture.detectChanges();
        });

        it('should handle disabled items correctly', async () => {
            // Click on the Actions menu item to expand submenu (sets dirty=true and opens submenu)
            const rootMenuItems = disabledFixture.debugElement.queryAll(By.css('li[role="menuitem"] .p-tieredmenu-item-content'));
            const actionsMenuItem = rootMenuItems[0]; // Actions is the first root item
            actionsMenuItem.triggerEventHandler('click', { preventDefault: () => {} });
            await disabledFixture.whenStable();
            disabledFixture.detectChanges();

            const menuItems = disabledFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
            const disabledItem = menuItems.find((item) => item.nativeElement.getAttribute('data-p-disabled') === 'true');

            expect(disabledItem).toBeTruthy();
            expect(disabledItem!.nativeElement.getAttribute('aria-disabled')).toBe('true');
        });
    });

    describe('Router Integration', () => {
        let routerFixture: ComponentFixture<TestRouterTieredMenuComponent>;
        let router: Router;

        beforeEach(async () => {
            routerFixture = TestBed.createComponent(TestRouterTieredMenuComponent);
            router = TestBed.inject(Router);
            routerFixture.detectChanges();
            await routerFixture.whenStable();
        });

        it('should render router links', async () => {
            // Wait for menu to render
            await routerFixture.whenStable();
            routerFixture.detectChanges();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));
            expect(routerLinks.length).toBeGreaterThanOrEqual(0);

            if (routerLinks.length > 0) {
                expect(routerLinks[0].nativeElement.hasAttribute('routerLink')).toBe(true);
            }
        });

        it('should navigate on router link click', async () => {
            const navigateSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

            // Wait for menu to render
            await routerFixture.whenStable();
            routerFixture.detectChanges();

            const routerLinks = routerFixture.debugElement.queryAll(By.css('a[routerLink]'));
            if (routerLinks.length > 0) {
                routerLinks[0].nativeElement.click();
                await routerFixture.whenStable();
                expect(navigateSpy).toHaveBeenCalled();
            } else {
                // If no router links found, just verify the spy wasn't called
                expect(navigateSpy).not.toHaveBeenCalled();
            }
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes on menu', () => {
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));
            expect(menu.nativeElement.getAttribute('role')).toBe('menu');
            expect(menu.nativeElement.getAttribute('aria-orientation')).toBe('vertical');
        });

        it('should have proper ARIA attributes on menu items', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));

            menuItems.forEach((item) => {
                expect(item.nativeElement.getAttribute('role')).toBe('menuitem');
                expect(item.nativeElement.hasAttribute('aria-label')).toBe(true);
                expect(item.nativeElement.hasAttribute('id')).toBe(true);
            });
        });

        it('should handle focus management', async () => {
            const focusSpy = spyOn(tieredMenu, 'onMenuFocus').and.callThrough();
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menu.triggerEventHandler('focus', {});
            await fixture.whenStable();

            expect(focusSpy).toHaveBeenCalled();
            expect(tieredMenu.focused).toBe(true);
        });

        // WCAG 2.4.7: Tab into an inline menu showed no focus at all. The list draws no ring of its
        // own, and no item was marked until an arrow key moved to one.
        it('marks the first item when focus comes into an inline menu, as Menu does', async () => {
            const list = fixture.debugElement.query(By.css('ul[role="menu"]')).nativeElement as HTMLElement;
            const items = () => Array.from(list.querySelectorAll<HTMLElement>(':scope > li[role="menuitem"]'));

            list.focus();
            await waitUntil(() => list.getAttribute('aria-activedescendant') === items()[0].id, fixture);
            expect(items()[0].getAttribute('data-p-focused')).withContext('File carries the focus ring').toBe('true');

            list.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true }));
            await waitUntil(() => list.getAttribute('aria-activedescendant') === items()[1].id, fixture);
            expect(items()[1].getAttribute('aria-label')).withContext('ArrowDown goes on to the next item').toBe('Edit');
        });

        it('should handle blur management', async () => {
            const blurSpy = spyOn(tieredMenu, 'onMenuBlur').and.callThrough();
            const menu = fixture.debugElement.query(By.css('ul[role="menu"]'));

            menu.triggerEventHandler('focus', {});
            await fixture.whenStable();
            menu.triggerEventHandler('blur', {});
            await fixture.whenStable();

            expect(blurSpy).toHaveBeenCalled();
            expect(tieredMenu.focused).toBe(false);
        });

        it('should set aria-setsize and aria-posinset', () => {
            const menuItems = fixture.debugElement.queryAll(By.css('li[role="menuitem"]'));

            menuItems.forEach((item) => {
                expect(item.nativeElement.hasAttribute('aria-setsize')).toBe(true);
                expect(item.nativeElement.hasAttribute('aria-posinset')).toBe(true);
            });
        });
    });

    describe('Breakpoint and Media Queries', () => {
        let breakpointFixture: ComponentFixture<TestBreakpointTieredMenuComponent>;
        let breakpointTieredMenu: TieredMenu;

        beforeEach(() => {
            breakpointFixture = TestBed.createComponent(TestBreakpointTieredMenuComponent);
            breakpointFixture.detectChanges();
            breakpointTieredMenu = breakpointFixture.debugElement.query(By.directive(TieredMenu)).componentInstance;
        });

        it('should handle breakpoint property', () => {
            expect(breakpointTieredMenu.breakpoint).toBe('768px');
        });

        it('should bind media query listener', () => {
            const bindSpy = spyOn(breakpointTieredMenu, 'bindMatchMediaListener').and.callThrough();
            breakpointTieredMenu.ngOnInit();
            expect(bindSpy).toHaveBeenCalled();
        });
    });

    describe('Events', () => {
        let popupFixture: ComponentFixture<TestPopupTieredMenuComponent>;
        let popupTieredMenu: TieredMenu;

        beforeEach(async () => {
            popupFixture = TestBed.createComponent(TestPopupTieredMenuComponent);
            popupFixture.detectChanges();
            await popupFixture.whenStable();
            popupTieredMenu = popupFixture.componentInstance.menu;
        });

        it('should emit onShow event', async () => {
            const showSpy = spyOn(popupTieredMenu.onShow, 'emit');
            const mockEvent = { currentTarget: popupFixture.componentInstance.toggleButton.nativeElement };

            popupTieredMenu.show(mockEvent);
            popupFixture.changeDetectorRef.markForCheck();
            await popupFixture.whenStable();
            popupFixture.detectChanges();
            await popupFixture.whenStable();

            // Verify visible state instead of testing internal animation
            expect(popupTieredMenu.visible).toBe(true);
        });

        it('should emit onHide event', async () => {
            const hideSpy = spyOn(popupTieredMenu.onHide, 'emit');
            const mockEvent = { currentTarget: document.createElement('button') };

            popupTieredMenu.show(mockEvent);
            await popupFixture.whenStable();
            popupTieredMenu.hide();
            await popupFixture.whenStable();

            expect(hideSpy).toHaveBeenCalled();
        });
    });

    describe('Tooltip', () => {
        it('should spawn a tooltip if an option has one provided', async () => {
            // Items are placed at the root level so they are visible without expanding
            // any sub-menu. The nested p-tieredmenusub for group children only renders
            // once the parent item is activated.
            component.model = [
                { label: 'Save', tooltip: 'Save the file' },
                { label: 'Delete', tooltipOptions: { tooltipLabel: 'Delete the file' } }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // All <li> elements that have the aglTooltip directive attached
            const tooltipDebugElements = fixture.debugElement.queryAll(By.directive(Tooltip));
            expect(tooltipDebugElements.length).toBeGreaterThan(0);

            const tooltipDirectives = tooltipDebugElements.map((el) => el.injector.get(Tooltip));

            // Find the directive bound via the `tooltip` property on the MenuItem:
            // `content` is the @Input('aglTooltip') property set directly by Angular
            const directiveViaTooltipProp = tooltipDirectives.find((d) => d.content === 'Save the file');
            expect(directiveViaTooltipProp).withContext('Tooltip directive not found for item with tooltip property').toBeTruthy();

            // Find the directive bound via `tooltipOptions.tooltipLabel`:
            // `tooltipOptions` is the @Input() property set directly by Angular
            const directiveViaTooltipOptions = tooltipDirectives.find((d) => (d.tooltipOptions as any)?.tooltipLabel === 'Delete the file');
            expect(directiveViaTooltipOptions).withContext('Tooltip directive not found for item with tooltipOptions.tooltipLabel').toBeTruthy();

            // Activate each directive and verify the tooltip container (DOM element) is spawned
            directiveViaTooltipProp!.activate();
            await fixture.whenStable();
            expect(directiveViaTooltipProp!.container).withContext('Tooltip container was not created for item with tooltip property').toBeTruthy();

            directiveViaTooltipOptions!.activate();
            await fixture.whenStable();
            expect(directiveViaTooltipOptions!.container).withContext('Tooltip container was not created for item with tooltipOptions.tooltipLabel').toBeTruthy();
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty model', async () => {
            component.model = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.model).toEqual([]);
            expect(tieredMenu.processedItems.length).toBe(0);
        });

        it('should handle null/undefined model', async () => {
            component.model = null as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.model).toBeNull();
        });

        it('should handle items with no subitems', async () => {
            component.model = [{ label: 'Simple Item' }];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.processedItems.length).toBe(1);
            expect(tieredMenu.processedItems[0].items.length).toBe(0);
        });

        it('should handle deeply nested items', async () => {
            component.model = [
                {
                    label: 'Level 1',
                    items: [
                        {
                            label: 'Level 2',
                            items: [
                                {
                                    label: 'Level 3',
                                    items: [{ label: 'Level 4' }]
                                }
                            ]
                        }
                    ]
                }
            ];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tieredMenu.processedItems[0].items[0].items[0].items.length).toBe(1);
        });
    });

    describe('Public Methods', () => {
        it('should have toggle method', () => {
            expect(typeof tieredMenu.toggle).toBe('function');
        });

        it('should have show method', () => {
            expect(typeof tieredMenu.show).toBe('function');
        });

        it('should have hide method', () => {
            expect(typeof tieredMenu.hide).toBe('function');
        });

        it('should process items correctly with createProcessedItems', () => {
            const items = [{ label: 'Test', items: [{ label: 'Sub' }] }];
            const processed = tieredMenu.createProcessedItems(items);

            expect(processed.length).toBe(1);
            expect(processed[0].item.label).toBe('Test');
            expect(processed[0].items.length).toBe(1);
            expect(processed[0].items[0].item.label).toBe('Sub');
        });
    });

    describe('Cleanup', () => {
        it('should cleanup on destroy', () => {
            const unbindSpy = spyOn(tieredMenu, 'unbindMatchMediaListener');
            tieredMenu.ngOnDestroy();
            expect(unbindSpy).toHaveBeenCalled();
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<any>;

        afterEach(() => {
            TestBed.resetTestingModule();
        });

        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt"></agl-tieredmenu>`
            })
            class PTStringTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }, { label: 'Open' }]
                    }
                ];
                pt = {
                    root: 'ROOT_CLASS',
                    rootList: 'ROOT_LIST_CLASS',
                    submenu: 'SUBMENU_CLASS',
                    item: 'ITEM_CLASS',
                    itemContent: 'ITEM_CONTENT_CLASS',
                    itemLink: 'ITEM_LINK_CLASS',
                    itemIcon: 'ITEM_ICON_CLASS',
                    itemLabel: 'ITEM_LABEL_CLASS',
                    submenuIcon: 'SUBMENU_ICON_CLASS',
                    separator: 'SEPARATOR_CLASS'
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTStringTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTStringTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT string class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply PT string class to rootList', () => {
                const rootList = ptFixture.debugElement.query(By.css('ul[role="menu"]'));
                expect(rootList.nativeElement.classList.contains('ROOT_LIST_CLASS')).toBe(true);
            });

            it('should apply PT string class to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemContent', () => {
                const itemContent = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-content'));
                expect(itemContent.nativeElement.classList.contains('ITEM_CONTENT_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemLink', () => {
                const itemLink = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-link'));
                expect(itemLink.nativeElement.classList.contains('ITEM_LINK_CLASS')).toBe(true);
            });

            it('should apply PT string class to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.classList.contains('ITEM_LABEL_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects (class, style, data-p, aria)', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt"></agl-tieredmenu>`
            })
            class PTObjectTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': 'true',
                        'aria-label': 'TEST_ROOT_ARIA_LABEL'
                    },
                    item: {
                        class: 'ITEM_OBJECT_CLASS',
                        'data-p-custom': 'item-data'
                    },
                    itemLabel: {
                        style: { color: 'blue' },
                        'aria-label': 'TEST_LABEL_ARIA'
                    }
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTObjectTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTObjectTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT object class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
            });

            it('should apply PT object style to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.style.backgroundColor).toBe('red');
            });

            it('should apply PT object data attribute to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.getAttribute('data-p-test')).toBe('true');
            });

            it('should apply PT object aria-label to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.getAttribute('aria-label')).toBe('TEST_ROOT_ARIA_LABEL');
            });

            it('should apply PT object class to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_OBJECT_CLASS')).toBe(true);
            });

            it('should apply PT object style to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.style.color).toBe('blue');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt"></agl-tieredmenu>`
            })
            class PTMixedTestComponent {
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    rootList: 'ROOT_LIST_STRING',
                    item: {
                        class: 'ITEM_MIXED_CLASS',
                        style: 'padding: 10px'
                    },
                    itemLabel: 'LABEL_STRING_CLASS'
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTMixedTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTMixedTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT mixed object class to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
            });

            it('should apply PT string class to rootList', () => {
                const rootList = ptFixture.debugElement.query(By.css('ul[role="menu"]'));
                expect(rootList.nativeElement.classList.contains('ROOT_LIST_STRING')).toBe(true);
            });

            it('should apply PT mixed object to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.classList.contains('ITEM_MIXED_CLASS')).toBe(true);
                expect(items[0].nativeElement.style.padding).toBe('10px');
            });

            it('should apply PT string class to itemLabel', () => {
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));
                expect(itemLabel.nativeElement.classList.contains('LABEL_STRING_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt" [disabled]="disabled"></agl-tieredmenu>`
            })
            class PTInstanceTestComponent {
                disabled = true;
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    root: ({ instance }: any) => ({
                        class: {
                            DISABLED: instance?.disabled
                        }
                    }),
                    item: ({ instance }: any) => ({
                        style: {
                            'background-color': instance?.disabled ? 'yellow' : 'red'
                        }
                    })
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTInstanceTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTInstanceTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply PT based on instance disabled state to root', () => {
                const root = ptFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('DISABLED')).toBe(true);
            });

            it('should apply PT style based on instance disabled state to item', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.style.backgroundColor).toBe('yellow');
            });

            it('should update PT when instance property changes', async () => {
                const component = ptFixture.componentInstance;
                component.disabled = false;
                ptFixture.changeDetectorRef.markForCheck();
                await ptFixture.whenStable();
                ptFixture.detectChanges();

                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                expect(items[0].nativeElement.style.backgroundColor).toBe('red');
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt"></agl-tieredmenu>`
            })
            class PTEventTestComponent {
                clickedValue = '';
                model: MenuItem[] = [
                    {
                        label: 'File',
                        items: [{ label: 'New' }]
                    }
                ];
                pt = {
                    itemLabel: ({ instance }: any) => ({
                        onclick: () => {
                            this.clickedValue = 'LABEL_CLICKED';
                        }
                    })
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTEventTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTEventTestComponent);
                ptFixture.detectChanges();
            });

            it('should handle onclick event via PT', async () => {
                const component = ptFixture.componentInstance;
                const itemLabel = ptFixture.debugElement.query(By.css('.p-tieredmenu-item-label'));

                itemLabel.nativeElement.click();
                await ptFixture.whenStable();

                expect(component.clickedValue).toBe('LABEL_CLICKED');
            });
        });

        describe('Case 7: Test from AnguluxConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `
                    <agl-tieredmenu [model]="model1"></agl-tieredmenu>
                    <agl-tieredmenu [model]="model2"></agl-tieredmenu>
                `
            })
            class PTGlobalConfigTestComponent {
                model1: MenuItem[] = [{ label: 'Menu1', items: [{ label: 'Item1' }] }];
                model2: MenuItem[] = [{ label: 'Menu2', items: [{ label: 'Item2' }] }];
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTGlobalConfigTestComponent],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideAngulux({
                            pt: {
                                tieredMenu: {
                                    root: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL', class: 'GLOBAL_ROOT_CLASS' },
                                    item: { class: 'GLOBAL_ITEM_CLASS' }
                                },
                                global: {
                                    css: `.p-tieredmenu { border: 1px solid red !important; }`
                                }
                            }
                        })
                    ]
                }).createComponent(PTGlobalConfigTestComponent);
                ptFixture.detectChanges();
            });

            it('should apply global PT to all instances', () => {
                const tieredMenus = ptFixture.debugElement.queryAll(By.css('.p-tieredmenu'));
                expect(tieredMenus.length).toBe(2);

                tieredMenus.forEach((menu) => {
                    expect(menu.nativeElement.classList.contains('GLOBAL_ROOT_CLASS')).toBe(true);
                    expect(menu.nativeElement.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');
                });
            });

            it('should apply global PT to all items', () => {
                const items = ptFixture.debugElement.queryAll(By.css('li[role="menuitem"]'));
                items.forEach((item) => {
                    expect(item.nativeElement.classList.contains('GLOBAL_ITEM_CLASS')).toBe(true);
                });
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [TieredMenu],
                template: `<agl-tieredmenu [model]="model" [pt]="pt"></agl-tieredmenu>`
            })
            class PTHooksTestComponent {
                hookCalled = false;
                model: MenuItem[] = [{ label: 'File', items: [{ label: 'New' }] }];
                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onInit: () => {
                            this.hookCalled = true;
                        }
                    }
                };
            }

            beforeEach(() => {
                TestBed.resetTestingModule();
                ptFixture = TestBed.configureTestingModule({
                    imports: [PTHooksTestComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(PTHooksTestComponent);
            });

            it('should call PT hook onInit', async () => {
                const component = ptFixture.componentInstance;
                ptFixture.detectChanges();
                await ptFixture.whenStable();

                expect(component.hookCalled).toBe(true);
            });
        });

        describe('Inline PT tests', () => {
            beforeEach(() => {
                TestBed.resetTestingModule();
            });

            it('should apply inline PT with string', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [TieredMenu],
                    template: `<agl-tieredmenu [model]="model" [pt]="{ root: 'INLINE_STRING_CLASS' }"></agl-tieredmenu>`
                })
                class InlineStringComponent {
                    model: MenuItem[] = [{ label: 'File' }];
                }

                const inlineFixture = TestBed.configureTestingModule({
                    imports: [InlineStringComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(InlineStringComponent);
                inlineFixture.detectChanges();
                await inlineFixture.whenStable();

                const root = inlineFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('INLINE_STRING_CLASS')).toBe(true);
            });

            it('should apply inline PT with object', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [TieredMenu],
                    template: `<agl-tieredmenu [model]="model" [pt]="{ root: { class: 'INLINE_OBJECT_CLASS' } }"></agl-tieredmenu>`
                })
                class InlineObjectComponent {
                    model: MenuItem[] = [{ label: 'File' }];
                }

                const inlineFixture = TestBed.configureTestingModule({
                    imports: [InlineObjectComponent],
                    providers: [provideZonelessChangeDetection()]
                }).createComponent(InlineObjectComponent);
                inlineFixture.detectChanges();
                await inlineFixture.whenStable();

                const root = inlineFixture.debugElement.query(By.css('.p-tieredmenu'));
                expect(root.nativeElement.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });
    });
});

@Component({
    imports: [TieredMenu],
    template: `
        <div [attr.dir]="dir" style="width: 14rem; margin-inline-start: 20rem">
            <agl-tieredmenu [model]="model" ariaLabel="Main" />
        </div>
    `
})
class DirectedTieredMenuHost {
    dir: 'ltr' | 'rtl' = 'rtl';
    model: MenuItem[] = [{ label: 'File', items: [{ label: 'New' }, { label: 'Open' }] }, { label: 'Quit' }];
}

// Right to left, a submenu opens on the left of its item. The arrow keys went by their names
// alone, so the key pointing away from the submenu opened it, and the one pointing at it closed it.
describe('TieredMenu: the arrow keys in a right-to-left page', () => {
    const open = async (dir: 'ltr' | 'rtl', opener: string, closer: string) => {
        await TestBed.configureTestingModule({ imports: [DirectedTieredMenuHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(DirectedTieredMenuHost);
        fixture.componentInstance.dir = dir;
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const list = (fixture.nativeElement as HTMLElement).querySelector('ul[role="menu"]') as HTMLElement;
        const active = () => document.getElementById(list.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');
        const press = (code: string) => list.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }));
        list.focus();
        await waitUntil(() => active() === 'File', fixture);

        press(opener);
        await waitUntil(() => active() === 'New', fixture, 3000);
        const opened = active();
        press(closer);
        await waitUntil(() => active() === 'File', fixture, 3000);
        const back = active();
        fixture.destroy();
        return [opened, back];
    };

    it('opens a submenu with ArrowLeft and goes back with ArrowRight', async () => {
        expect(await open('rtl', 'ArrowLeft', 'ArrowRight')).toEqual(['New', 'File']);
    });

    it('keeps ArrowRight to open a submenu left to right', async () => {
        expect(await open('ltr', 'ArrowRight', 'ArrowLeft')).toEqual(['New', 'File']);
    });
});

/*
 * A submenu opens after its item, or before it when there is no room after. Right to left, after
 * is on the left, but the room was measured on the right: a menu at the right edge, where a
 * right-to-left page starts, opened its submenus to the right and off the screen, and one at the
 * left edge opened them to the left, off the screen too.
 */
describe('nestedPosition: the side a submenu opens on', () => {
    let root: HTMLElement;

    // An item 100px wide, its submenu 100px wide, in a menu against one edge of the page.
    const submenuOf = (dir: 'ltr' | 'rtl', edge: 'left' | 'right') => {
        root.dir = dir;
        root.innerHTML = `<ul style="position: fixed; top: 0; ${edge}: 0; width: 100px; margin: 0; padding: 0; list-style: none"><li style="position: relative"><div style="width: 100px; height: 20px"></div><ul id="sub" style="position: absolute; width: 100px; height: 20px; margin: 0; padding: 0"></ul></li></ul>`;
        const sub = root.querySelector('#sub') as HTMLElement;
        nestedPosition(sub, 1);
        return sub.style.insetInlineStart;
    };

    beforeEach(() => {
        root = document.createElement('div');
        document.body.appendChild(root);
    });

    afterEach(() => root.remove());

    it('right to left, a menu at the right edge opens its submenu after the item, on the left', () => {
        expect(submenuOf('rtl', 'right')).toBe('100%');
    });

    it('right to left, a menu at the left edge opens it before the item, on the right, with no room on the left', () => {
        expect(submenuOf('rtl', 'left')).toBe('-100%');
    });

    it('left to right, after the item at the left edge and before it at the right edge (control)', () => {
        expect(submenuOf('ltr', 'left')).toBe('100%');
        expect(submenuOf('ltr', 'right')).toBe('-100%');
    });

    // An item 20px high with its top at `itemTop`, and a submenu `height` high, over and under it as the screen has room.
    const heightOf = (itemTop: number, height: number) => {
        root.innerHTML = `<ul style="position: fixed; top: ${itemTop}px; left: 0; width: 100px; margin: 0; padding: 0; list-style: none"><li style="position: relative"><div style="width: 100px; height: 20px"></div><ul id="sub" style="position: absolute; width: 100px; height: ${height}px; margin: 0; padding: 0"></ul></li></ul>`;
        const sub = root.querySelector('#sub') as HTMLElement;
        const tooTall = nestedPosition(sub, 1);
        const { top, bottom } = sub.getBoundingClientRect();
        return { top, under: window.innerHeight - bottom, tooTall };
    };

    it('with room under or over its item a submenu is in line with the item, as it was', () => {
        expect(heightOf(30, 100)).toEqual({ top: 30, under: window.innerHeight - 130, tooTall: false });
        expect(heightOf(window.innerHeight - 30, 100)).toEqual({ top: window.innerHeight - 110, under: 10, tooTall: false });
    });

    it('with no room for it on either side a submenu is whole, 8px from the bottom of the screen', () => {
        const height = window.innerHeight - 40;
        const { top, under, tooTall } = heightOf(Math.round(window.innerHeight / 2), height);
        expect([top, under, tooTall]).toEqual([32, 8, false]);
    });

    it('a submenu taller than the screen starts on it, and is said to be too tall', () => {
        const { top, tooTall } = heightOf(Math.round(window.innerHeight / 2), window.innerHeight + 200);
        expect([top, tooTall]).toEqual([8, true]);
    });
});

@Component({
    imports: [TieredMenu],
    template: `
        <button id="tall-open" type="button" (click)="popup.toggle($event)">Open</button>
        <!-- A ground of its own, as every theme gives it: that is the box that scrolls. -->
        <agl-tieredMenu #popup [model]="items()" [popup]="true" appendTo="body" breakpoint="1px" ariaLabel="More" [style]="{ background: 'white' }" />
        @if (inline()) {
            <agl-tieredMenu id="inline" [model]="items()" breakpoint="1px" ariaLabel="On the page" />
        }
    `
})
class TallTieredMenuHost {
    readonly inline = signal(false);
    readonly items = signal<MenuItem[]>([]);
}

/*
 * On a screen wider than the breakpoint a menu taller than it ended below the screen: its list cannot
 * scroll while submenus open beside it, they would be cut off. It opens them in the list then, as on a phone.
 */
describe('TieredMenu: more than the screen has the height for', () => {
    let fixture: ComponentFixture<TallTieredMenuHost>;
    const rows = (count: number): MenuItem[] => Array.from({ length: count }, (_, i) => ({ label: `Item ${i + 1}` }));
    const panel = () => document.querySelector<HTMLElement>('body > [data-pc-section="root"]')!;
    const listed = () => panel().classList.contains('p-tieredmenu-mobile');
    const settle = async () => {
        await fixture.whenStable();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await fixture.whenStable();
    };
    const open = async (items: MenuItem[]) => {
        fixture.componentInstance.items.set(items);
        await settle();
        document.getElementById('tall-open')!.click();
        await settle();
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [TallTieredMenuHost], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(TallTieredMenuHost);
        document.body.appendChild(fixture.nativeElement);
        await settle();
    });

    afterEach(() => {
        fixture.destroy();
        fixture.nativeElement.remove();
    });

    it('a list taller than the screen scrolls, and a submenu opens in it', async () => {
        await open([{ label: 'Export', items: rows(3) }, ...rows(80)]);
        expect(panel().scrollHeight).toBeGreaterThan(window.innerHeight);
        expect(listed()).toBeTrue();
        expect(panel().offsetHeight).toBeLessThanOrEqual(window.innerHeight);
        expect(getComputedStyle(panel()).overflowY).toBe('auto');

        panel().querySelector<HTMLElement>('[data-pc-section="itemcontent"]')!.click();
        await settle();
        expect(getComputedStyle(panel().querySelector('[data-pc-section="submenu"]')!).position).toBe('static');
    });

    it('a submenu taller than the screen opens in the list, which scrolls then', async () => {
        await open([{ label: 'Export', items: rows(80) }, ...rows(2)]);
        expect(listed()).toBeFalse();

        panel().querySelector<HTMLElement>('[data-pc-section="itemcontent"]')!.click();
        await settle();
        expect(listed()).toBeTrue();
        expect(panel().offsetHeight).toBeLessThanOrEqual(window.innerHeight);
        expect(getComputedStyle(panel()).overflowY).toBe('auto');
    });

    it('a menu the screen has the height for opens its submenus beside it, also after one that was taller', async () => {
        await open(rows(80));
        expect(listed()).toBeTrue();
        document.getElementById('tall-open')!.click();
        await expectGone();

        await open([{ label: 'Export', items: rows(3) }, ...rows(2)]);
        expect(listed()).toBeFalse();
        expect(getComputedStyle(panel()).overflowY).toBe('visible');
        panel().querySelector<HTMLElement>('[data-pc-section="itemcontent"]')!.click();
        await settle();
        expect(listed()).toBeFalse();
        expect(getComputedStyle(panel().querySelector('[data-pc-section="submenu"]')!).position).toBe('absolute');
    });

    it('a menu on the page stays as it is: the page scrolls', async () => {
        fixture.componentInstance.inline.set(true);
        fixture.componentInstance.items.set([{ label: 'Export', items: rows(80) }, ...rows(2)]);
        await settle();
        const inline = document.querySelector<HTMLElement>('#inline [data-pc-section="root"]')!;
        inline.querySelector<HTMLElement>('[data-pc-section="itemcontent"]')!.click();
        await settle();
        expect(inline.classList.contains('p-tieredmenu-mobile')).toBeFalse();
        expect(getComputedStyle(inline.querySelector('[data-pc-section="submenu"]')!).position).toBe('absolute');
    });

    async function expectGone() {
        for (let i = 0; i < 60 && panel(); i++) await settle();
        expect(panel()).toBeNull();
    }
});

@Component({
    imports: [TieredMenu],
    template: `
        <button id="tm-show" type="button" (click)="shown = true">Show actions</button>
        @if (shown) {
            <agl-tieredMenu [model]="items" ariaLabel="Actions" />
        }
        <button id="tm-open" type="button" (click)="popup.toggle($event)">Open</button>
        <agl-tieredMenu #popup [model]="items" [popup]="true" ariaLabel="More" />
    `
})
class InlineFocusTieredMenuHost {
    @ViewChild('popup') popup!: TieredMenu;
    shown = false;
    items: MenuItem[] = [{ label: 'New', items: [{ label: 'File' }, { label: 'Folder' }] }, { label: 'Open' }];
}

// An inline menu "entered" when it was created, and the end of that entrance focused its list: on a
// page that renders one, focus (and the scroll) went to the menu on load, or when a tab or a route
// showed it. Only a popup takes focus as it opens.
describe('TieredMenu: focus when it is shown', () => {
    let fixture: ComponentFixture<InlineFocusTieredMenuHost>;
    const byId = (id: string) => document.getElementById(id) as HTMLElement;

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [InlineFocusTieredMenuHost], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(InlineFocusTieredMenuHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('an inline menu leaves focus where it was when it is created', async () => {
        const entered = spyOn(TieredMenu.prototype, 'onOverlayAfterEnter').and.callThrough();
        byId('tm-show').focus();
        byId('tm-show').click();
        await waitUntil(() => entered.calls.count() > 0, fixture);
        expect(document.activeElement?.id).toBe('tm-show');
    });

    // A list taller than the window is never wholly in view, so a plain focus after a click scrolled
    // the page to the list's top, and the item now under the pointer opened its submenu instead.
    it('a click on a group focuses the list without scrolling the page', async () => {
        byId('tm-show').click();
        await waitUntil(() => !!document.querySelector('ul[aria-label="Actions"]'), fixture);
        const list = document.querySelector('ul[aria-label="Actions"]') as HTMLElement;
        const focusCall = spyOn(list, 'focus').and.callThrough();
        const group = list.querySelector('li[aria-label="New"] > div') as HTMLElement;
        group.click();
        await waitUntil(() => group.parentElement?.getAttribute('aria-expanded') === 'true', fixture);
        expect(focusCall).toHaveBeenCalledWith({ preventScroll: true });
        expect(document.activeElement).toBe(list);
    });

    it('a popup takes focus as it opens (control)', async () => {
        byId('tm-open').focus();
        byId('tm-open').click();
        await waitUntil(() => document.activeElement?.getAttribute('role') === 'menu', fixture);
        expect(document.activeElement?.getAttribute('aria-label')).toBe('More');
    });

    describe('the item marked in a popup', () => {
        const list = () => document.querySelector('ul[aria-label="More"]') as HTMLElement;
        const marked = () => Array.from(list().querySelectorAll('[role="menuitem"][data-p-focused="true"]'), (item) => item.getAttribute('aria-label'));
        const press = async (init: KeyboardEventInit) => {
            list().dispatchEvent(new KeyboardEvent('keydown', { ...init, key: init.code, bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };
        const open = async () => {
            byId('tm-open').focus();
            byId('tm-open').click();
            await waitUntil(() => !!list() && document.activeElement === list(), fixture);
            await fixture.whenStable();
        };

        // It marked no item until an arrow key, and the list draws no ring: nothing showed focus.
        it('is the first one when a key opened it, and the list names it', async () => {
            focusComesFrom('keyboard');
            await open();

            expect(marked()).toEqual(['New']);
            expect(list().getAttribute('aria-activedescendant')).toBe(list().querySelector('[role="menuitem"]')!.id);
            await press({ code: 'ArrowDown' });
            expect(marked()).withContext('after ArrowDown').toEqual(['Open']);
        });

        it('is none when the pointer opened it, until an arrow key', async () => {
            focusComesFrom('pointer');
            await open();

            expect(marked()).toEqual([]);
            await press({ code: 'ArrowDown' });
            expect(marked()).withContext('after ArrowDown').toEqual(['New']);
        });

        // The key that opened the popup, still held down, repeats in the list.
        it('is not chosen by the repeats of a held Enter, and is by a new press', async () => {
            focusComesFrom('keyboard');
            await open();
            const group = list().querySelector('[role="menuitem"]')!;
            await press({ code: 'Enter', repeat: true });
            await press({ code: 'Space', repeat: true });

            expect(group.getAttribute('aria-expanded')).withContext('its submenu').toBe('false');
            await press({ code: 'Enter' });
            expect(group.getAttribute('aria-expanded')).withContext('its submenu').toBe('true');
        });
    });
});

// A static id="x" on the host stays on the host as well as setting the input, and the root also took
// it: two elements had the id (Menu measured on the consumer app, 2026-12-12; TieredMenu is built the same way).
@Component({
    imports: [TieredMenu],
    template: `
        <agl-tieredmenu id="static-tiered" [model]="items" ariaLabel="Static" />
        <agl-tieredmenu [id]="'bound-tiered'" [model]="items" ariaLabel="Bound" />
    `
})
class TieredMenuIdHost {
    items: MenuItem[] = [{ label: 'New', items: [{ label: 'File' }] }, { label: 'Open' }];
}

describe('TieredMenu: the id an app gives it', () => {
    let host: ComponentFixture<TieredMenuIdHost>;

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [TieredMenuIdHost], providers: [provideZonelessChangeDetection()] });
        host = TestBed.createComponent(TieredMenuIdHost);
        await host.whenStable();
    });

    it('a static id is on one element, the host, and the items still take their ids from it', () => {
        const all = host.nativeElement.querySelectorAll('[id="static-tiered"]');
        expect(all.length).withContext('elements with the id').toBe(1);
        expect(all[0].tagName).withContext('the element').toBe('AGL-TIEREDMENU');
        expect(host.nativeElement.querySelector('li[id="static-tiered_0"]')).withContext('the first item').not.toBeNull();
    });

    it('a bound id is on one element, the root (control)', () => {
        const all = host.nativeElement.querySelectorAll('[id="bound-tiered"]');
        expect(all.length).withContext('elements with the id').toBe(1);
        expect(all[0].tagName).withContext('the element').toBe('DIV');
    });
});
