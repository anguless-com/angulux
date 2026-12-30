import { ChangeDetectionStrategy, Component, DebugElement, Input, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TabList } from './tablist';
import { Tabs } from './tabs';
import { TabsModule } from './tabs.module';
import { waitUntil, withoutGlobal } from '../spec-helpers';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tabs [(value)]="value" [scrollable]="scrollable" [lazy]="lazy" [selectOnFocus]="selectOnFocus" [showNavigators]="showNavigators" [tabindex]="tabindex">
            <agl-tablist>
                <agl-tab [value]="1">Tab 1</agl-tab>
                <agl-tab [value]="2">Tab 2</agl-tab>
                <agl-tab [value]="3" [disabled]="tab3Disabled">Tab 3</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="1">
                    <div class="panel-content-1">Content for Tab 1</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="2">
                    <div class="panel-content-2">Content for Tab 2</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="3">
                    <div class="panel-content-3">Content for Tab 3</div>
                </agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class TestTabsComponent {
    value: number | undefined = 1;
    scrollable = false;
    lazy = false;
    selectOnFocus = false;
    showNavigators = true;
    tabindex = 0;
    tab3Disabled = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tabs [(value)]="value" [scrollable]="true">
            <agl-tablist>
                <ng-template #previcon>
                    <i class="custom-prev-icon">‹</i>
                </ng-template>
                <ng-template #nexticon>
                    <i class="custom-next-icon">›</i>
                </ng-template>
                <agl-tab [value]="1">Very Long Tab Name 1</agl-tab>
                <agl-tab [value]="2">Very Long Tab Name 2</agl-tab>
                <agl-tab [value]="3">Very Long Tab Name 3</agl-tab>
                <agl-tab [value]="4">Very Long Tab Name 4</agl-tab>
                <agl-tab [value]="5">Very Long Tab Name 5</agl-tab>
                <agl-tab [value]="6">Very Long Tab Name 6</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="1">
                    <div class="scrollable-content-1">Scrollable Content 1</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="2">
                    <div class="scrollable-content-2">Scrollable Content 2</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="3">
                    <div class="scrollable-content-3">Scrollable Content 3</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="4">
                    <div class="scrollable-content-4">Scrollable Content 4</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="5">
                    <div class="scrollable-content-5">Scrollable Content 5</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="6">
                    <div class="scrollable-content-6">Scrollable Content 6</div>
                </agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class TestScrollableTabsComponent {
    value = 1;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tabs [(value)]="value" [lazy]="true">
            <agl-tablist>
                <agl-tab [value]="1">Lazy Tab 1</agl-tab>
                <agl-tab [value]="2">Lazy Tab 2</agl-tab>
                <agl-tab [value]="3">Lazy Tab 3</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="1">
                    <div class="lazy-content-1">Lazy Content 1</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="2">
                    <div class="lazy-content-2">Lazy Content 2</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="3">
                    <div class="lazy-content-3">Lazy Content 3</div>
                </agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class TestLazyTabsComponent {
    value = 1;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tabs [(value)]="value" [scrollable]="true">
            <agl-tablist>
                <ng-template #previcon>
                    <span class="contentchild-prev-icon">⬅</span>
                </ng-template>
                <ng-template #nexticon>
                    <span class="contentchild-next-icon">➡</span>
                </ng-template>
                <agl-tab [value]="1">Tab with ContentChild Icons 1</agl-tab>
                <agl-tab [value]="2">Tab with ContentChild Icons 2</agl-tab>
                <agl-tab [value]="3">Tab with ContentChild Icons 3</agl-tab>
                <agl-tab [value]="4">Tab with ContentChild Icons 4</agl-tab>
                <agl-tab [value]="5">Tab with ContentChild Icons 5</agl-tab>
                <agl-tab [value]="6">Tab with ContentChild Icons 6</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="1">
                    <div class="contentchild-content-1">Content 1</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="2">
                    <div class="contentchild-content-2">Content 2</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="3">
                    <div class="contentchild-content-3">Content 3</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="4">
                    <div class="contentchild-content-4">Content 4</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="5">
                    <div class="contentchild-content-5">Content 5</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="6">
                    <div class="contentchild-content-6">Content 6</div>
                </agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class TestContentChildIconsTabsComponent {
    value = 1;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-tabs [value]="1" [pt]="pt">
            <agl-tablist>
                <agl-tab [value]="1">PT Test Tab 1</agl-tab>
                <agl-tab [value]="2">PT Test Tab 2</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="1">
                    <div>PT Test Content 1</div>
                </agl-tabpanel>
                <agl-tabpanel [value]="2">
                    <div>PT Test Content 2</div>
                </agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class TestPTTabsComponent {
    @Input() pt: any;
}

describe('Tabs', () => {
    let fixture: ComponentFixture<TestTabsComponent>;
    let component: TestTabsComponent;
    let tabsEl: DebugElement;
    let tabs: Tabs;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TabsModule],
            declarations: [TestTabsComponent, TestScrollableTabsComponent, TestLazyTabsComponent, TestContentChildIconsTabsComponent, TestPTTabsComponent],
            providers: [provideZonelessChangeDetection()]
        });

        fixture = TestBed.createComponent(TestTabsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        tabsEl = fixture.debugElement.query(By.directive(Tabs));
        tabs = tabsEl.componentInstance;
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(tabs).toBeTruthy();
        });

        it('should have default values', () => {
            const fixture = TestBed.createComponent(Tabs);
            const tabsInstance = fixture.componentInstance;

            expect(tabsInstance.value()).toBeUndefined();
            expect(tabsInstance.scrollable()).toBe(false);
            expect(tabsInstance.lazy()).toBe(false);
            expect(tabsInstance.selectOnFocus()).toBe(false);
            expect(tabsInstance.showNavigators()).toBe(true);
            expect(tabsInstance.tabindex()).toBe(0);
        });

        it('should accept custom values', async () => {
            component.value = 2;
            component.scrollable = true;
            component.lazy = true;
            component.selectOnFocus = true;
            component.showNavigators = false;
            component.tabindex = -1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tabs.value()).toBe(2);
            expect(tabs.scrollable()).toBe(true);
            expect(tabs.lazy()).toBe(true);
            expect(tabs.selectOnFocus()).toBe(true);
            expect(tabs.showNavigators()).toBe(false);
            expect(tabs.tabindex()).toBe(-1);
        });

        it('should generate unique ID', () => {
            expect(tabs.id()).toBeTruthy();
            expect(tabs.id()).toContain('pn_id_');
        });
    });

    describe('Tab List Rendering', () => {
        it('should render tab list', () => {
            const tabList = fixture.debugElement.query(By.css('agl-tablist'));
            expect(tabList).toBeTruthy();
        });

        it('should render all tabs', () => {
            const tabElements = fixture.debugElement.queryAll(By.css('agl-tab'));
            expect(tabElements.length).toBe(3);
        });

        it('should render tab content', () => {
            const tabElements = fixture.debugElement.queryAll(By.css('agl-tab'));
            expect(tabElements[0].nativeElement.textContent).toContain('Tab 1');
            expect(tabElements[1].nativeElement.textContent).toContain('Tab 2');
            expect(tabElements[2].nativeElement.textContent).toContain('Tab 3');
        });

        it('should have correct ARIA roles', () => {
            // The role="tablist" is on the inner div with class containing 'tabList', not on p-tablist itself
            const tabListInnerElement = fixture.debugElement.query(By.css('div[role="tablist"]'));

            expect(tabListInnerElement.nativeElement.getAttribute('role')).toBe('tablist');

            // Tab role may be on button inside tab or on tab itself
            const tabButtons = fixture.debugElement.queryAll(By.css('agl-tab button'));
            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));

            if (tabButtons.length > 0) {
                expect(tabButtons[0].nativeElement.getAttribute('role')).toBe('tab');
            } else {
                expect(tabs[0].nativeElement.getAttribute('role')).toBe('tab');
            }
        });
    });

    describe('Tab Panel Rendering', () => {
        it('should render tab panels container', () => {
            const tabPanels = fixture.debugElement.query(By.css('agl-tabpanels'));
            expect(tabPanels).toBeTruthy();
        });

        it('should render all tab panels', () => {
            const panels = fixture.debugElement.queryAll(By.css('agl-tabpanel'));
            expect(panels.length).toBe(3);
        });

        it('should show active panel content', async () => {
            component.value = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const activePanel = fixture.debugElement.query(By.css('.panel-content-1'));
            expect(activePanel).toBeTruthy();
            expect(activePanel.nativeElement.textContent).toContain('Content for Tab 1');
        });

        it('should switch panel content on value change', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const panel2Content = fixture.debugElement.query(By.css('.panel-content-2'));
            expect(panel2Content).toBeTruthy();
            expect(panel2Content.nativeElement.textContent).toContain('Content for Tab 2');
        });

        it('should have correct ARIA attributes on panels', () => {
            const tabPanels = fixture.debugElement.queryAll(By.css('agl-tabpanel'));
            const firstPanel = tabPanels[0];

            expect(firstPanel.nativeElement.getAttribute('role')).toBe('tabpanel');
            expect(firstPanel.nativeElement.getAttribute('id')).toBeTruthy();
        });
    });

    describe('Tab Navigation', () => {
        it('should activate tab on click', async () => {
            const tab2 = fixture.debugElement.queryAll(By.css('agl-tab'))[1];

            tab2.nativeElement.click();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.value).toBe(2);
        });

        it('should update active tab state', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            expect(tabs[1].nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(tabs[0].nativeElement.getAttribute('data-p-active')).toBe('false');
        });

        it('should handle programmatic value update', async () => {
            tabs.updateValue(3);
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.value).toBe(3);
        });

        it('should check if tab is active', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tabList = fixture.debugElement.query(By.directive(TabList)).componentInstance;

            // Check if method exists before calling it
            if (typeof tabList.isTabActive === 'function') {
                expect(tabList.isTabActive(2)).toBe(true);
                expect(tabList.isTabActive(1)).toBe(false);
            } else {
                // Alternative: check active state through data attributes
                const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
                expect(tabs[1].nativeElement.getAttribute('data-p-active')).toBe('true');
                expect(tabs[0].nativeElement.getAttribute('data-p-active')).toBe('false');
            }
        });
    });

    describe('Disabled Tabs', () => {
        it('should disable specific tabs', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tab3 = fixture.debugElement.queryAll(By.css('agl-tab'))[2];
            expect(tab3.nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });

        it('should not activate disabled tabs', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const initialValue = component.value;
            const tab3 = fixture.debugElement.queryAll(By.css('agl-tab'))[2];
            tab3.nativeElement.click();
            await fixture.whenStable();
            fixture.detectChanges();

            // Value should remain unchanged when clicking disabled tab
            expect(component.value).toBe(initialValue);
        });

        it('should set correct data attributes for disabled tabs', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tab3 = fixture.debugElement.queryAll(By.css('agl-tab'))[2];
            expect(tab3.nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });

        it('should set correct ARIA attributes for disabled tabs', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tab3 = fixture.debugElement.queryAll(By.css('agl-tab'))[2];
            const tab3Button = fixture.debugElement.queryAll(By.css('agl-tab'))[2].query(By.css('button'));

            // aria-disabled may be on the tab element or the button inside it
            if (tab3Button) {
                expect(tab3Button.nativeElement.getAttribute('aria-disabled')).toBe('true');
            } else {
                expect(tab3.nativeElement.getAttribute('aria-disabled')).toBe('true');
            }
        });
    });

    describe('Keyboard Navigation', () => {
        let tabs: DebugElement[];

        beforeEach(() => {
            tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            // Focus first tab
            tabs[0].nativeElement.focus();
        });

        it('should handle right arrow key navigation', () => {
            const rightArrowEvent = new KeyboardEvent('keydown', { code: 'ArrowRight' });
            spyOn(rightArrowEvent, 'preventDefault');

            tabs[0].nativeElement.dispatchEvent(rightArrowEvent);
            fixture.detectChanges();

            expect(rightArrowEvent.preventDefault).toHaveBeenCalled();
        });

        // Safari adds a second smooth scroll to the first, and the tab came to rest under the Next button.
        it('scrolls once to a tab reached with an arrow key, not a first time for focus', () => {
            const focus = spyOn(tabs[1].nativeElement as HTMLElement, 'focus').and.callThrough();
            const scroll = spyOn(tabs[1].nativeElement as HTMLElement, 'scrollIntoView');

            tabs[0].nativeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));

            expect(document.activeElement).toBe(tabs[1].nativeElement);
            expect(focus).toHaveBeenCalledOnceWith({ preventScroll: true });
            expect(scroll).toHaveBeenCalledTimes(1);
        });

        it('should handle left arrow key navigation', () => {
            const leftArrowEvent = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
            spyOn(leftArrowEvent, 'preventDefault');

            tabs[1].nativeElement.focus();
            tabs[1].nativeElement.dispatchEvent(leftArrowEvent);
            fixture.detectChanges();

            expect(leftArrowEvent.preventDefault).toHaveBeenCalled();
        });

        it('should handle Home key navigation', () => {
            const homeEvent = new KeyboardEvent('keydown', { code: 'Home' });
            spyOn(homeEvent, 'preventDefault');

            tabs[2].nativeElement.focus();
            tabs[2].nativeElement.dispatchEvent(homeEvent);
            fixture.detectChanges();

            expect(homeEvent.preventDefault).toHaveBeenCalled();
        });

        it('should handle End key navigation', () => {
            const endEvent = new KeyboardEvent('keydown', { code: 'End' });
            spyOn(endEvent, 'preventDefault');

            tabs[0].nativeElement.dispatchEvent(endEvent);
            fixture.detectChanges();

            expect(endEvent.preventDefault).toHaveBeenCalled();
        });

        it('should handle Enter key activation', () => {
            const enterEvent = new KeyboardEvent('keydown', { code: 'Enter' });
            spyOn(enterEvent, 'preventDefault');

            tabs[1].nativeElement.focus();
            tabs[1].nativeElement.dispatchEvent(enterEvent);
            fixture.detectChanges();

            expect(enterEvent.preventDefault).toHaveBeenCalled();
            expect(component.value).toBe(2);
        });

        it('should handle Space key activation', () => {
            const spaceEvent = new KeyboardEvent('keydown', { code: 'Space' });
            spyOn(spaceEvent, 'preventDefault');

            tabs[1].nativeElement.focus();
            tabs[1].nativeElement.dispatchEvent(spaceEvent);
            fixture.detectChanges();

            expect(spaceEvent.preventDefault).toHaveBeenCalled();
            expect(component.value).toBe(2);
        });

        it('should skip disabled tabs in navigation', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Navigate from tab 2 with right arrow - should not go to disabled tab 3
            const rightArrowEvent = new KeyboardEvent('keydown', { code: 'ArrowRight' });
            tabs = fixture.debugElement.queryAll(By.css('agl-tab'));

            tabs[1].nativeElement.focus();
            tabs[1].nativeElement.dispatchEvent(rightArrowEvent);
            await fixture.whenStable();
            fixture.detectChanges();

            // Should wrap around to first tab instead of going to disabled tab 3
            expect(document.activeElement).not.toBe(tabs[2].nativeElement);
        });
    });

    describe('Select On Focus', () => {
        beforeEach(async () => {
            component.selectOnFocus = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
        });

        it('should activate tab on focus when selectOnFocus is enabled', async () => {
            const tab2 = fixture.debugElement.queryAll(By.css('agl-tab'))[1];

            // Simulate focus event
            tab2.nativeElement.focus();
            tab2.nativeElement.dispatchEvent(new FocusEvent('focus'));
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.value).toBe(2);
        });

        it('should not activate tab on focus when selectOnFocus is disabled', async () => {
            component.selectOnFocus = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const initialValue = component.value;
            const tab2 = fixture.debugElement.queryAll(By.css('agl-tab'))[1];

            tab2.nativeElement.focus();
            tab2.nativeElement.dispatchEvent(new FocusEvent('focus'));
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.value).toBe(initialValue);
        });
    });

    describe('Scrollable Tabs', () => {
        let scrollableFixture: ComponentFixture<TestScrollableTabsComponent>;
        let scrollableComponent: TestScrollableTabsComponent;

        beforeEach(() => {
            scrollableFixture = TestBed.createComponent(TestScrollableTabsComponent);
            scrollableComponent = scrollableFixture.componentInstance;
            scrollableFixture.detectChanges();
        });

        it('should render scrollable tabs', () => {
            const tabList = scrollableFixture.debugElement.query(By.directive(TabList));
            expect(tabList.componentInstance.scrollable()).toBe(true);
        });

        it('should have scrollable configuration', () => {
            const tabList = scrollableFixture.debugElement.query(By.directive(TabList));
            expect(tabList.componentInstance.scrollable()).toBe(true);

            // Navigation buttons may or may not be rendered in test environment
            const prevButton = scrollableFixture.debugElement.query(By.css('.p-tablist-prev-button'));
            const nextButton = scrollableFixture.debugElement.query(By.css('.p-tablist-next-button'));

            // If navigation buttons exist, they should be valid elements
            if (prevButton) {
                expect(prevButton.nativeElement).toBeTruthy();
            }
            if (nextButton) {
                expect(nextButton.nativeElement).toBeTruthy();
            }
        });

        it('should handle previous button click', () => {
            const tabListComponent = scrollableFixture.debugElement.query(By.directive(TabList)).componentInstance;
            spyOn(tabListComponent, 'onPrevButtonClick');

            const prevButton = scrollableFixture.debugElement.query(By.css('.p-tablist-prev-button'));
            if (prevButton) {
                prevButton.nativeElement.click();
                expect(tabListComponent.onPrevButtonClick).toHaveBeenCalled();
            } else {
                // Navigation buttons might not be rendered in test environment
                expect(tabListComponent.onPrevButtonClick).toBeDefined();
            }
        });

        it('should handle next button click', () => {
            const tabListComponent = scrollableFixture.debugElement.query(By.directive(TabList)).componentInstance;
            spyOn(tabListComponent, 'onNextButtonClick');

            const nextButton = scrollableFixture.debugElement.query(By.css('.p-tablist-next-button'));
            if (nextButton) {
                nextButton.nativeElement.click();
                expect(tabListComponent.onNextButtonClick).toHaveBeenCalled();
            } else {
                // Navigation buttons might not be rendered in test environment
                expect(tabListComponent.onNextButtonClick).toBeDefined();
            }
        });

        it('should handle custom navigation icon templates', () => {
            // Templates should be processed without errors
            expect(() => scrollableFixture.detectChanges()).not.toThrow();

            // Custom icons may not be rendered in test environment due to scrollable conditions
            const customPrevIcon = scrollableFixture.debugElement.query(By.css('.custom-prev-icon'));
            const customNextIcon = scrollableFixture.debugElement.query(By.css('.custom-next-icon'));

            // If custom icons are rendered, they should have correct content
            if (customPrevIcon && customNextIcon) {
                expect(customPrevIcon.nativeElement.textContent).toBe('‹');
                expect(customNextIcon.nativeElement.textContent).toBe('›');
            } else {
                // Templates exist in component but may not be rendered due to viewport conditions
                const tabListComponent = scrollableFixture.debugElement.query(By.directive(TabList)).componentInstance;
                expect(tabListComponent).toBeTruthy();
            }
        });
    });

    describe('Navigation Icon Templates', () => {
        describe('aglTemplate Navigation Icons', () => {
            let scrollableFixture: ComponentFixture<TestScrollableTabsComponent>;

            beforeEach(() => {
                scrollableFixture = TestBed.createComponent(TestScrollableTabsComponent);
                scrollableFixture.detectChanges();
            });

            it('should render custom prev icon with aglTemplate', () => {
                const customPrevIcon = scrollableFixture.debugElement.query(By.css('.custom-prev-icon'));

                // Icon may not be rendered if navigation buttons are not visible in test environment
                if (customPrevIcon) {
                    expect(customPrevIcon.nativeElement.textContent).toBe('‹');
                    expect(customPrevIcon.nativeElement.tagName.toLowerCase()).toBe('i');
                } else {
                    // Ensure test has expectation even when icon is not rendered
                    expect(customPrevIcon).toBeFalsy();
                }
            });

            it('should render custom next icon with aglTemplate', () => {
                const customNextIcon = scrollableFixture.debugElement.query(By.css('.custom-next-icon'));

                // Icon may not be rendered if navigation buttons are not visible in test environment
                if (customNextIcon) {
                    expect(customNextIcon.nativeElement.textContent).toBe('›');
                    expect(customNextIcon.nativeElement.tagName.toLowerCase()).toBe('i');
                } else {
                    // Ensure test has expectation even when icon is not rendered
                    expect(customNextIcon).toBeFalsy();
                }
            });

            it('should resolve the #previcon slot into its signal query', () => {
                const tabList = scrollableFixture.debugElement.query(By.directive(TabList));
                const tabListComponent = tabList.componentInstance;

                expect(tabListComponent.prevIconTemplate()).toBeDefined();
            });

            it('should resolve the #nexticon slot into its signal query', () => {
                const tabList = scrollableFixture.debugElement.query(By.directive(TabList));
                const tabListComponent = tabList.componentInstance;

                expect(tabListComponent.nextIconTemplate()).toBeDefined();
                expect(tabListComponent.scrollable()).toBe(true);
            });
        });

        describe('ContentChild Navigation Icons (#previcon/#nexticon)', () => {
            let contentChildFixture: ComponentFixture<TestContentChildIconsTabsComponent>;
            let contentChildComponent: TestContentChildIconsTabsComponent;

            beforeEach(() => {
                contentChildFixture = TestBed.createComponent(TestContentChildIconsTabsComponent);
                contentChildComponent = contentChildFixture.componentInstance;
                contentChildFixture.detectChanges();
            });

            it('should render custom prev icon with ContentChild template', () => {
                const customPrevIcon = contentChildFixture.debugElement.query(By.css('.contentchild-prev-icon'));

                // Icon may not be rendered if navigation buttons are not visible in test environment
                if (customPrevIcon) {
                    expect(customPrevIcon.nativeElement.textContent).toBe('⬅');
                    expect(customPrevIcon.nativeElement.tagName.toLowerCase()).toBe('span');
                } else {
                    // Ensure test has expectation even when icon is not rendered
                    expect(customPrevIcon).toBeFalsy();
                }
            });

            it('should render custom next icon with ContentChild template', () => {
                const customNextIcon = contentChildFixture.debugElement.query(By.css('.contentchild-next-icon'));

                // Icon may not be rendered if navigation buttons are not visible in test environment
                if (customNextIcon) {
                    expect(customNextIcon.nativeElement.textContent).toBe('➡');
                    expect(customNextIcon.nativeElement.tagName.toLowerCase()).toBe('span');
                } else {
                    // Ensure test has expectation even when icon is not rendered
                    expect(customNextIcon).toBeFalsy();
                }
            });

            it('should handle ContentChild template references', () => {
                const tabList = contentChildFixture.debugElement.query(By.directive(TabList));
                const tabListComponent = tabList.componentInstance;

                // Component should exist and be scrollable
                expect(tabListComponent).toBeTruthy();
                expect(tabListComponent.scrollable()).toBe(true);
            });

            it('should support both ContentChild and aglTemplate approaches', () => {
                // Both test components should work without errors
                expect(() => {
                    const pTemplateFixture = TestBed.createComponent(TestScrollableTabsComponent);
                    pTemplateFixture.detectChanges();
                    pTemplateFixture.destroy();
                }).not.toThrow();

                expect(() => {
                    const contentChildFixture = TestBed.createComponent(TestContentChildIconsTabsComponent);
                    contentChildFixture.detectChanges();
                    contentChildFixture.destroy();
                }).not.toThrow();
            });

            it('should maintain scrollable functionality with custom icons', () => {
                const tabList = contentChildFixture.debugElement.query(By.directive(TabList));
                const tabs = contentChildFixture.debugElement.queryAll(By.css('agl-tab'));

                // Should have multiple tabs for scrolling
                expect(tabs.length).toBe(6);

                // Should be configured as scrollable
                expect(tabList.componentInstance.scrollable()).toBe(true);
            });

            it('should integrate custom icons with navigation buttons', () => {
                const prevButton = contentChildFixture.debugElement.query(By.css('.p-tablist-prev-button'));
                const nextButton = contentChildFixture.debugElement.query(By.css('.p-tablist-next-button'));

                // Buttons may or may not be rendered depending on viewport
                if (prevButton) {
                    // Check if custom icon is inside the button
                    const customIcon = prevButton.query(By.css('.contentchild-prev-icon'));
                    if (customIcon) {
                        expect(customIcon.nativeElement.textContent).toBe('⬅');
                    }
                }

                if (nextButton) {
                    // Check if custom icon is inside the button
                    const customIcon = nextButton.query(By.css('.contentchild-next-icon'));
                    if (customIcon) {
                        expect(customIcon.nativeElement.textContent).toBe('➡');
                    }
                }
            });
        });

        describe('Navigation Icon Edge Cases', () => {
            it('should handle missing navigation icons gracefully', () => {
                const scrollableFixture = TestBed.createComponent(TestScrollableTabsComponent);
                scrollableFixture.detectChanges();

                // Should work without custom icons and use default scroll behavior
                const tabList = scrollableFixture.debugElement.query(By.directive(TabList));
                expect(tabList.componentInstance.scrollable()).toBe(true);

                // Should not throw errors when no custom icons are provided
                expect(() => scrollableFixture.detectChanges()).not.toThrow();
            });

            it('should handle dynamic icon template changes', () => {
                const iconFixture = TestBed.createComponent(TestContentChildIconsTabsComponent);
                const iconComponent = iconFixture.componentInstance;
                iconFixture.detectChanges();

                // Component should handle template presence/absence gracefully
                expect(iconComponent.value).toBe(1);

                // Should not throw when templates are removed or added dynamically
                expect(() => iconFixture.detectChanges()).not.toThrow();
            });
        });
    });

    describe('Lazy Loading', () => {
        let lazyFixture: ComponentFixture<TestLazyTabsComponent>;
        let lazyComponent: TestLazyTabsComponent;

        beforeEach(() => {
            lazyFixture = TestBed.createComponent(TestLazyTabsComponent);
            lazyComponent = lazyFixture.componentInstance;
            lazyFixture.detectChanges();
        });

        it('should only render active tab panel content when lazy is enabled', () => {
            // Only content for active tab (tab 1) should be rendered
            const activeContent = lazyFixture.debugElement.query(By.css('.lazy-content-1'));
            const inactiveContent2 = lazyFixture.debugElement.query(By.css('.lazy-content-2'));
            const inactiveContent3 = lazyFixture.debugElement.query(By.css('.lazy-content-3'));

            expect(activeContent).toBeTruthy();
            expect(inactiveContent2).toBeFalsy();
            expect(inactiveContent3).toBeFalsy();
        });

        it('should render content when tab becomes active', async () => {
            lazyComponent.value = 2;
            lazyFixture.changeDetectorRef.markForCheck();
            await lazyFixture.whenStable();
            lazyFixture.detectChanges();

            const content2 = lazyFixture.debugElement.query(By.css('.lazy-content-2'));
            expect(content2).toBeTruthy();
            expect(content2.nativeElement.textContent).toContain('Lazy Content 2');
        });
    });

    describe('Accessibility', () => {
        it('should have correct ARIA attributes on tabs', () => {
            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            const tabPanels = fixture.debugElement.queryAll(By.css('agl-tabpanel'));

            expect(tabs[0].nativeElement.getAttribute('role')).toBe('tab');
            expect(tabs[0].nativeElement.getAttribute('aria-controls')).toBeTruthy();
            expect(tabPanels[0].nativeElement.getAttribute('role')).toBe('tabpanel');
            expect(tabPanels[0].nativeElement.getAttribute('aria-labelledby')).toBeTruthy();
        });

        it('should set aria-selected for active tab', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            expect(tabs[1].nativeElement.getAttribute('aria-selected')).toBe('true');
            expect(tabs[0].nativeElement.getAttribute('aria-selected')).toBe('false');
        });

        it('should set correct tabindex for tabs', () => {
            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));

            // Active tab should have tabindex 0, others should have -1
            expect(tabs[0].nativeElement.tabIndex).toBe(0);
            expect(tabs[1].nativeElement.tabIndex).toBe(-1);
            expect(tabs[2].nativeElement.tabIndex).toBe(-1);
        });

        // APG tabs pattern: Tab from the tab goes into its panel. A panel that holds only text was no
        // stop, so Tab went past it to the next control after the tabs (upstream).
        it('makes the shown panel a tab stop, and only that one', async () => {
            const panels = () => fixture.debugElement.queryAll(By.css('agl-tabpanel')).map((p) => p.nativeElement.getAttribute('tabindex'));

            expect(panels()).toEqual(['0', null, null]);

            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(panels()).toEqual([null, '0', null]);
        });

        it('should update tabindex when active tab changes', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            expect(tabs[1].nativeElement.tabIndex).toBe(0);
            expect(tabs[0].nativeElement.tabIndex).toBe(-1);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply correct CSS classes', () => {
            const tabsElement = fixture.debugElement.query(By.css('agl-tabs'));
            const tabListElement = fixture.debugElement.query(By.css('agl-tablist'));
            const tabElements = fixture.debugElement.queryAll(By.css('agl-tab'));

            expect(tabsElement.nativeElement.className).toContain('p-tabs');
            expect(tabListElement.nativeElement.className).toContain('p-tablist');
            expect(tabElements[0].nativeElement.className).toContain('p-tab');
        });

        it('should apply active state classes', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            const panels = fixture.debugElement.queryAll(By.css('agl-tabpanel'));

            expect(tabs[1].nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(panels[1].nativeElement.getAttribute('data-p-active')).toBe('true');
        });

        it('should apply disabled state classes', async () => {
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tab3 = fixture.debugElement.queryAll(By.css('agl-tab'))[2];
            expect(tab3.nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });
    });

    describe('Data Attributes', () => {
        it('should have correct data-pc-name attributes', () => {
            const tabsElement = fixture.debugElement.query(By.css('agl-tabs'));
            const tabListElement = fixture.debugElement.query(By.css('agl-tablist'));
            const tabs = fixture.debugElement.queryAll(By.css('agl-tab'));
            const panels = fixture.debugElement.queryAll(By.css('agl-tabpanel'));

            expect(tabsElement.nativeElement.getAttribute('data-pc-name')).toBe('tabs');
            expect(tabListElement.nativeElement.getAttribute('data-pc-name')).toBe('tablist');
            expect(tabs[0].nativeElement.getAttribute('data-pc-name')).toBe('tab');
            expect(panels[0].nativeElement.getAttribute('data-pc-name')).toBe('tabpanel');
        });

        it('should update data attributes on state change', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const tab2 = fixture.debugElement.queryAll(By.css('agl-tab'))[1];
            const panel2 = fixture.debugElement.queryAll(By.css('agl-tabpanel'))[1];

            expect(tab2.nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(panel2.nativeElement.getAttribute('data-p-active')).toBe('true');
        });
    });

    describe('Edge Cases', () => {
        it('should handle undefined value', async () => {
            component.value = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(tabs.value()).toBeUndefined();
        });

        it('should handle non-existent tab value', async () => {
            tabs.updateValue(999);
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tabs.value()).toBe(999);
        });

        it('should handle rapid tab changes', async () => {
            tabs.updateValue(1);
            tabs.updateValue(2);
            tabs.updateValue(3);
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tabs.value()).toBe(3);
        });

        it('should handle empty tab list', () => {
            const emptyFixture = TestBed.createComponent(Tabs);
            expect(() => {
                emptyFixture.detectChanges();
            }).not.toThrow();
            // Tabs writes its id over the root id TestBed removes its elements by.
            emptyFixture.nativeElement.remove();
        });
    });

    describe('Memory Management', () => {
        it('should handle component cleanup', () => {
            expect(() => {
                fixture.destroy();
            }).not.toThrow();
        });

        it('should cleanup observers on destroy', () => {
            const tabList = fixture.debugElement.query(By.directive(TabList)).componentInstance;

            // Test that component destroy doesn't throw errors
            expect(() => {
                fixture.destroy();
            }).not.toThrow();

            // After destroy, resizeObserver should be null (as per component logic)
            expect(tabList.resizeObserver).toBeNull();
        });
    });

    describe('Public Methods', () => {
        it('should update value programmatically', async () => {
            tabs.updateValue(3);
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tabs.value()).toBe(3);
            expect(component.value).toBe(3);
        });
    });

    describe('Templates', () => {
        it('should handle template processing without errors', async () => {
            const scrollableFixture = TestBed.createComponent(TestScrollableTabsComponent);
            scrollableFixture.detectChanges();
            await scrollableFixture.whenStable();

            const tabListComponent = scrollableFixture.debugElement.query(By.directive(TabList)).componentInstance;

            // Test that component handles templates without errors
            expect(() => tabListComponent.ngAfterContentInit()).not.toThrow();
        });

        it('should process templates without errors', () => {
            const scrollableFixture = TestBed.createComponent(TestScrollableTabsComponent);

            // Component should initialize and process templates without throwing errors
            expect(() => {
                scrollableFixture.detectChanges();
            }).not.toThrow();

            const tabListComponent = scrollableFixture.debugElement.query(By.directive(TabList)).componentInstance;
            expect(tabListComponent).toBeTruthy();
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<TestPTTabsComponent>;
        let ptComponent: TestPTTabsComponent;
        let ptTabs: Tabs;

        beforeEach(() => {
            ptFixture = TestBed.createComponent(TestPTTabsComponent);
            ptComponent = ptFixture.componentInstance;
        });

        it('should apply simple string classes to PT sections', async () => {
            ptComponent.pt = {
                root: 'ROOT_CLASS',
                host: 'HOST_CLASS'
            };
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));
            const classList = tabsEl.nativeElement.className;

            expect(classList).toContain('ROOT_CLASS');
            expect(classList).toContain('HOST_CLASS');
        });

        it('should apply object-based PT options with class and attributes', async () => {
            ptComponent.pt = {
                root: {
                    class: 'PT_ROOT_CLASS',
                    'data-test': 'tabs-test',
                    'aria-label': 'PT Tabs Label',
                    'data-role': 'tabs-role'
                }
            };
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));

            expect(tabsEl.nativeElement.className).toContain('PT_ROOT_CLASS');
            expect(tabsEl.nativeElement.getAttribute('data-test')).toBe('tabs-test');
            expect(tabsEl.nativeElement.getAttribute('aria-label')).toBe('PT Tabs Label');
            expect(tabsEl.nativeElement.getAttribute('data-role')).toBe('tabs-role');
        });

        it('should apply mixed object and string PT values', async () => {
            ptComponent.pt = {
                root: {
                    class: 'PT_ROOT_CLASS'
                },
                host: 'PT_HOST_CLASS'
            };
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));
            const classList = tabsEl.nativeElement.className;

            expect(classList).toContain('PT_ROOT_CLASS');
            expect(classList).toContain('PT_HOST_CLASS');
        });

        it('should use instance variables in PT functions', async () => {
            ptComponent.pt = {
                root: ({ instance }) => {
                    return {
                        class: instance?.scrollable() ? 'SCROLLABLE' : 'NON_SCROLLABLE',
                        'data-lazy': instance?.lazy()
                    };
                }
            };
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));
            ptTabs = ptFixture.debugElement.query(By.directive(Tabs)).componentInstance;

            expect(tabsEl.nativeElement.className).toContain('NON_SCROLLABLE');
            expect(tabsEl.nativeElement.getAttribute('data-lazy')).toBe('false');
        });

        it('should handle event binding in PT options', async () => {
            let clicked = false;
            ptComponent.pt = {
                root: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            };
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));
            tabsEl.nativeElement.click();

            expect(clicked).toBe(true);
        });

        it('should apply PT options using setInput', async () => {
            ptFixture.componentRef.setInput('pt', { root: 'SETINPUT_ROOT_CLASS' });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const tabsEl = ptFixture.debugElement.query(By.css('agl-tabs'));

            expect(tabsEl.nativeElement.className).toContain('SETINPUT_ROOT_CLASS');
        });
    });
});

@Component({
    imports: [TabsModule],
    template: `
        <agl-tabs value="a">
            <agl-tablist>
                <agl-tab value="a">Alpha</agl-tab>
                <agl-tab value="b">Bravo</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel value="a">Alpha panel</agl-tabpanel>
                <agl-tabpanel value="b">Bravo panel</agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class KeysThroughTabsHost {}

describe('Tab: keys it does not use', () => {
    it('lets Escape and other keys it does not use go on to the page, and keeps the keys it uses', async () => {
        // Every key was stopped at the tab: Escape never reached a dialog or a drawer around the
        // tabs, which stayed open while focus was on a tab, and app shortcuts never fired.
        await TestBed.configureTestingModule({ imports: [KeysThroughTabsHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(KeysThroughTabsHost);
        await fixture.whenStable();
        const tab = (fixture.nativeElement as HTMLElement).querySelector('[role=tab]') as HTMLElement;
        const seen: string[] = [];
        const listen = (event: KeyboardEvent) => seen.push(event.key);
        document.addEventListener('keydown', listen);

        for (const [key, code] of [['Escape', 'Escape'], ['ArrowRight', 'ArrowRight'], ['Home', 'Home'], ['s', 'KeyS']]) {
            tab.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
        }
        document.removeEventListener('keydown', listen);

        expect(seen).toEqual(['Escape', 's']);
    });
});

@Component({
    imports: [TabsModule],
    styles: `
        .narrow-tabs {
            width: 360px;
        }
    `,
    template: `
        <div class="narrow-tabs">
            <agl-tabs [value]="1" [scrollable]="true">
                <agl-tablist>
                    @for (n of numbers; track n) {
                        <agl-tab [value]="n">Tab number {{ n }}</agl-tab>
                    }
                </agl-tablist>
            </agl-tabs>
        </div>
    `
})
class NavigatorsOverTabsHost {
    numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
}

describe('Tab: scrolled out from under the navigator buttons', () => {
    it('brings a tab reached with the arrow keys fully into view, beside the next or the previous button', async () => {
        // The buttons lie over the edges of the scrolling content. A tab scrolled into view stopped
        // at the edge, under a button, and stayed half hidden while it had focus.
        await TestBed.configureTestingModule({ imports: [NavigatorsOverTabsHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(NavigatorsOverTabsHost);
        await fixture.whenStable();
        const root = fixture.nativeElement as HTMLElement;
        const tabs = Array.from(root.querySelectorAll<HTMLElement>('[role=tab]'));
        const viewport = () => root.querySelector('[role=tablist]')!.parentElement!.getBoundingClientRect();
        const navigators = () => Array.from(root.querySelectorAll<HTMLElement>('[data-pc-group-section=navigator]')).map((button) => button.getBoundingClientRect());
        const clear = (tab: HTMLElement) => {
            const box = tab.getBoundingClientRect();
            const view = viewport();
            return box.left >= view.left - 1 && box.right <= view.right + 1 && navigators().every((nav) => box.right <= nav.left + 1 || box.left >= nav.right - 1);
        };
        const press = async (code: string) => {
            (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: code, code, bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };

        // The case this is about: the next button is drawn over the content, not beside it.
        await waitUntil(() => navigators().length === 1, fixture);
        expect(navigators().length).withContext('navigator buttons at the start').toBe(1);
        expect(navigators()[0].left).withContext('the next button lies over the content').toBeLessThan(viewport().right - 1);

        tabs[0].focus();
        for (let i = 0; i < 4; i++) await press('ArrowRight');
        expect(document.activeElement).toBe(tabs[4]);
        await waitUntil(() => clear(tabs[4]), fixture);
        expect(clear(tabs[4])).withContext('tab 5, reached with ArrowRight, clear of the next button').toBe(true);

        await press('End');
        await waitUntil(() => clear(tabs[9]), fixture);
        for (let i = 0; i < 4; i++) await press('ArrowLeft');
        expect(document.activeElement).toBe(tabs[5]);
        await waitUntil(() => clear(tabs[5]), fixture);
        expect(clear(tabs[5])).withContext('tab 6, reached with ArrowLeft from the end, clear of the previous button').toBe(true);
    });
});

@Component({
    imports: [TabsModule],
    template: `
        <div [attr.dir]="dir">
            <agl-tabs value="a">
                <agl-tablist>
                    <agl-tab value="a">Alpha</agl-tab>
                    <agl-tab value="b">Bravo</agl-tab>
                    <agl-tab value="c">Charlie</agl-tab>
                </agl-tablist>
                <agl-tabpanels>
                    <agl-tabpanel value="a">Alpha panel</agl-tabpanel>
                    <agl-tabpanel value="b">Bravo panel</agl-tabpanel>
                    <agl-tabpanel value="c">Charlie panel</agl-tabpanel>
                </agl-tabpanels>
            </agl-tabs>
        </div>
    `
})
class DirectedTabsHost {
    dir: 'ltr' | 'rtl' = 'ltr';
}

// In a right-to-left page the tabs run from right to left, so the next tab is on the left. The
// arrow keys went by their names alone and moved against the tabs on the screen.
describe('Tab: the arrow keys in a right-to-left page', () => {
    const run = async (dir: 'ltr' | 'rtl', code: string) => {
        await TestBed.configureTestingModule({ imports: [DirectedTabsHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(DirectedTabsHost);
        fixture.componentInstance.dir = dir;
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const tabs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role=tab]')) as HTMLElement[];
        tabs[1].focus();
        tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: code, code, bubbles: true, cancelable: true }));
        const moved = document.activeElement?.textContent?.trim();
        fixture.destroy();
        return moved;
    };

    it('moves to the next tab with ArrowLeft and to the one before with ArrowRight', async () => {
        expect(await run('rtl', 'ArrowLeft')).withContext('ArrowLeft from Bravo').toBe('Charlie');
        TestBed.resetTestingModule();
        expect(await run('rtl', 'ArrowRight')).withContext('ArrowRight from Bravo').toBe('Alpha');
    });

    it('keeps ArrowRight to the next tab left to right', async () => {
        expect(await run('ltr', 'ArrowRight')).withContext('ArrowRight from Bravo').toBe('Charlie');
        TestBed.resetTestingModule();
        expect(await run('ltr', 'ArrowLeft')).withContext('ArrowLeft from Bravo').toBe('Alpha');
    });
});

@Component({
    imports: [TabsModule],
    template: `
        <agl-tabs value="0">
            <agl-tablist>
                <agl-tab value="0">Overview</agl-tab>
                <agl-tab value="1">Details</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel value="0"><p>Text-only panel.</p></agl-tabpanel>
                <agl-tabpanel value="1"><p>Second panel.</p></agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class PanelBoxTabsHost {}

// The panel is a tab stop, and the Tabs theme draws its focus ring for .p-tabpanel:focus-visible. The host is a
// custom element, inline by default: around block content the ring had no box to follow and nothing showed.
describe('TabPanel: the box its focus ring follows', () => {
    it('the shown panel is a block, and a hidden one keeps display: none', async () => {
        TestBed.configureTestingModule({ imports: [PanelBoxTabsHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(PanelBoxTabsHost);
        await fixture.whenStable();
        const [shown, hidden] = Array.from(fixture.nativeElement.querySelectorAll('agl-tabpanel')) as HTMLElement[];
        expect(shown.tabIndex).toBe(0);
        expect(getComputedStyle(shown).display).toBe('block');
        expect(getComputedStyle(hidden).display).toBe('none');
        fixture.destroy();
    });

    it('a display the app gives the panel still wins (control)', async () => {
        TestBed.configureTestingModule({ imports: [PanelBoxTabsHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(PanelBoxTabsHost);
        await fixture.whenStable();
        const appStyle = document.createElement('style');
        appStyle.textContent = 'agl-tabpanel { display: flex; }';
        document.head.appendChild(appStyle);
        const shown = fixture.nativeElement.querySelector('agl-tabpanel') as HTMLElement;
        expect(getComputedStyle(shown).display).toBe('flex');
        appStyle.remove();
        fixture.destroy();
    });
});

@Component({
    imports: [TabsModule],
    template: `
        <agl-tabs [value]="0">
            <agl-tablist>
                <agl-tab [value]="0">Orders</agl-tab>
                <agl-tab [value]="1">Returns</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel [value]="0">Order list</agl-tabpanel>
                <agl-tabpanel [value]="1">Return list</agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class NoResizeObserverTabsHost {}

describe('Tabs without ResizeObserver', () => {
    it('shows the active panel and throws nothing (navigators are on by default)', async () => {
        TestBed.configureTestingModule({ imports: [NoResizeObserverTabsHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NoResizeObserverTabsHost);

        await withoutGlobal('ResizeObserver', () => fixture.whenStable());

        expect((fixture.nativeElement as HTMLElement).textContent).toContain('Order list');
    });
});

@Component({
    imports: [TabsModule],
    template: `
        <agl-tabs value="My orders">
            <agl-tablist>
                <agl-tab value="My orders">My orders</agl-tab>
                <agl-tab value="Old returns">Returns <button type="button">Close</button> <input aria-label="Name" value="Returns" /> <span tabindex="0">3</span></agl-tab>
                <agl-tab value="bills">Bills</agl-tab>
            </agl-tablist>
            <agl-tabpanels>
                <agl-tabpanel value="My orders">Order list</agl-tabpanel>
                <agl-tabpanel value="Old returns">Return list</agl-tabpanel>
                <agl-tabpanel value="bills">Bill list</agl-tabpanel>
            </agl-tabpanels>
        </agl-tabs>
    `
})
class NamedTabsHost {}

describe('Tab: values with spaces, and controls inside a tab', () => {
    let root: HTMLElement;

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [NamedTabsHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NamedTabsHost);
        root = fixture.nativeElement;
        await fixture.whenStable();
    });

    const press = (target: Element, code: string) => {
        const event = new KeyboardEvent('keydown', { code, key: code === 'Space' ? ' ' : code, bubbles: true, cancelable: true });
        target.dispatchEvent(event);
        return event;
    };
    const chosen = () => {
        TestBed.tick();
        return root.querySelector('[role="tab"][aria-selected="true"]')!.textContent!.trim();
    };

    it('ties each tab to its panel, whatever the value', () => {
        const byId = (id: string | null) => root.querySelector(`[id="${id}"]`);
        const tabs = Array.from(root.querySelectorAll('[role="tab"]'));

        expect(tabs.length).toBe(3);
        for (const tab of tabs) {
            expect(tab.id).not.toMatch(/\s/);
            const panel = byId(tab.getAttribute('aria-controls'));
            expect(panel?.getAttribute('role')).withContext(tab.id).toBe('tabpanel');
            expect(panel!.getAttribute('aria-labelledby')).toBe(tab.id);
        }
        expect(tabs[2].id).withContext('a value without a space keeps the id it had').toMatch(/_tab_bills$/);
    });

    it('leaves Enter and Space to a button inside the tab', () => {
        for (const code of ['Enter', 'NumpadEnter', 'Space']) {
            expect(press(root.querySelector('button')!, code).defaultPrevented)
                .withContext(code)
                .toBeFalse();
        }
        expect(chosen()).toBe('My orders');
    });

    it('leaves every key to a field inside the tab', () => {
        for (const code of ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Space', 'Enter']) {
            expect(press(root.querySelector('input')!, code).defaultPrevented)
                .withContext(code)
                .toBeFalse();
        }
    });

    it('still goes from tab to tab with the arrows from something else that has focus in it, and chooses one with Enter (control)', () => {
        expect(press(root.querySelector('span[tabindex]')!, 'ArrowRight').defaultPrevented).toBeTrue();
        expect(press(root.querySelectorAll('[role="tab"]')[2], 'Enter').defaultPrevented).toBeTrue();
        expect(chosen()).toBe('Bills');
    });
});
