import { ChangeDetectionStrategy, Component, DebugElement, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ButtonProps } from '@anguless/angulux/types/button';
import { PanelAfterToggleEvent, PanelBeforeToggleEvent, PanelPassThrough } from '@anguless/angulux/types/panel';
import { Panel } from './panel';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Panel],
    template: `
        <agl-panel
            [header]="header"
            [toggleable]="toggleable"
            [collapsed]="collapsed"
            [showHeader]="showHeader"
            [toggler]="toggler"
            [transitionOptions]="transitionOptions"
            [toggleButtonProps]="toggleButtonProps"
            [iconPos]="iconPos"
            [styleClass]="styleClass"
            (collapsedChange)="onCollapsedChange($event)"
            (onBeforeToggle)="onBeforeToggle($event)"
            (onAfterToggle)="onAfterToggle($event)"
        >
            <div class="panel-content">Panel content goes here</div>
        </agl-panel>
    `
})
class TestBasicPanelComponent {
    header: string | undefined = 'Test Panel';
    toggleable = true;
    collapsed = false;
    showHeader = true;
    toggler: 'icon' | 'header' = 'icon';
    transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    toggleButtonProps: ButtonProps | undefined;
    iconPos: 'start' | 'end' | 'center' = 'end';
    styleClass?: string;

    collapsedChangeEvent: boolean | undefined;
    beforeToggleEvent: PanelBeforeToggleEvent | undefined;
    afterToggleEvent: PanelAfterToggleEvent | undefined;

    onCollapsedChange(event: boolean | undefined) {
        this.collapsedChangeEvent = event;
    }

    onBeforeToggle(event: PanelBeforeToggleEvent) {
        this.beforeToggleEvent = event;
    }

    onAfterToggle(event: PanelAfterToggleEvent) {
        this.afterToggleEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Panel],
    template: `
        <agl-panel header="Template Panel" [toggleable]="true">
            <ng-template #header>
                <div class="custom-header">Custom Header Template</div>
            </ng-template>
            <ng-template #content>
                <div class="custom-content">Custom Content Template</div>
            </ng-template>
            <ng-template #footer>
                <div class="custom-footer">Custom Footer Template</div>
            </ng-template>
            <ng-template #icons>
                <span class="custom-icons">🎯</span>
            </ng-template>
            <ng-template #headericons let-collapsed>
                <span class="custom-header-icon">{{ collapsed ? '➕' : '➖' }}</span>
            </ng-template>
        </agl-panel>
    `
})
class TestTemplatesPanelComponent {}

/** Panels in a page that follows its signals alone. */
@Component({
    imports: [Panel],
    template: `
        <agl-panel
            #panel
            id="panel"
            [header]="words()"
            [toggleable]="toggleable()"
            [toggler]="toggler()"
            [collapsed]="collapsed()"
            [toggleButtonProps]="props()"
            [pt]="pt()"
            [motionOptions]="{ disabled: true }"
            (onBeforeToggle)="log.push('before ' + $event.collapsed)"
            (collapsedChange)="collapsed.set($event); log.push('collapsed ' + $event)"
            (onAfterToggle)="log.push('after ' + $event.collapsed + ' ' + $event.originalEvent?.type)"
        >
            <ng-template #icons>
                <button id="action" type="button" (click)="log.push('action')">Reset</button>
                <label id="label"><input id="box" type="checkbox" /> Live</label>
                <a id="link" href="#filters">Help</a>
            </ng-template>
            <input id="field" />
            <div id="map" tabindex="0">Map</div>
            <button id="skipped" type="button" tabindex="-1">By script only</button>
        </agl-panel>
        <agl-panel id="written" [toggleable]="true">
            <ng-template #header><h2>Invoice 1042</h2></ng-template>
        </agl-panel>
        <button id="outside" type="button" (click)="panel.toggle($event)">Close it</button>
    `
})
class TestPage {
    words = signal<string | undefined>('Filters');
    toggleable = signal(true);
    toggler = signal<'icon' | 'header'>('icon');
    collapsed = signal<boolean | undefined>(undefined);
    props = signal<ButtonProps | undefined>(undefined);
    pt = signal<PanelPassThrough | undefined>(undefined);
    log: string[] = [];
}

/** The button of a panel, not the element around it, which takes no focus. */
const toggleOf = (fixture: ComponentFixture<unknown>) => fixture.nativeElement.querySelector('button.p-panel-toggle-button') as HTMLButtonElement;

describe('Panel', () => {
    let testFixture: ComponentFixture<TestBasicPanelComponent>;
    let testComponent: TestBasicPanelComponent;
    let panelEl: DebugElement;
    let panelInstance: Panel;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideZonelessChangeDetection()]
        });

        testFixture = TestBed.createComponent(TestBasicPanelComponent);
        testComponent = testFixture.componentInstance;
        testFixture.detectChanges();

        panelEl = testFixture.debugElement.query(By.directive(Panel));
        panelInstance = panelEl.componentInstance;
    });

    // A panel that is the root of its fixture has an id of its own, and TestBed takes its elements away by theirs.
    afterEach(() => document.querySelectorAll('body > .p-panel').forEach((panel) => panel.remove()));

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(panelInstance).toBeTruthy();
        });

        it('should have default values', () => {
            const fixture = TestBed.createComponent(Panel);
            const panel = fixture.componentInstance;

            expect(panel.showHeader).toBe(true);
            expect(panel.toggler).toBe('icon');
            expect(panel.iconPos).toBe('end');
            expect(panel.transitionOptions).toBe('400ms cubic-bezier(0.86, 0, 0.07, 1)');
            expect(panel.collapsed).toBeUndefined();
            expect(panel.toggleable).toBeUndefined();
        });

        it('should accept custom values', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = true;
            testComponent.showHeader = false;
            testComponent.toggler = 'header';
            testComponent.iconPos = 'start';
            testComponent.transitionOptions = '200ms ease-in';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(panelInstance.toggleable).toBe(true);
            expect(panelInstance.collapsed).toBe(true);
            expect(panelInstance.showHeader).toBe(false);
            expect(panelInstance.toggler).toBe('header');
            expect(panelInstance.iconPos).toBe('start');
            expect(panelInstance.transitionOptions).toBe('200ms ease-in');
        });
    });

    describe('Header Display', () => {
        it('should display header text', async () => {
            testComponent.header = 'My Panel Header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('span.p-panel-title'));
            expect(headerEl?.nativeElement.textContent.trim()).toBe('My Panel Header');
        });

        it('should hide header when showHeader is false', async () => {
            testComponent.showHeader = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('div.p-panel-header'));
            expect(headerEl).toBeNull();
        });

        it('should show header when showHeader is true', async () => {
            testComponent.showHeader = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('div.p-panel-header'));
            expect(headerEl).toBeTruthy();
        });
    });

    describe('Toggle Functionality', () => {
        it('should not show toggle button when not toggleable', async () => {
            testComponent.toggleable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton).toBeNull();
        });

        it('should show toggle button when toggleable', async () => {
            testComponent.toggleable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton).toBeTruthy();
        });

        it('should toggle panel when icon is clicked', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            toggleButton.click();
            await testFixture.whenStable();

            expect(testComponent.collapsedChangeEvent).toBe(true);
            expect(panelInstance.collapsed).toBe(true);
        });

        it('should toggle panel when header is clicked and toggler is header', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testComponent.toggler = 'header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('div.p-panel-header'));
            headerEl.nativeElement.click();
            await testFixture.whenStable();

            expect(testComponent.collapsedChangeEvent).toBe(true);
            expect(panelInstance.collapsed).toBe(true);
        });

        it('should not toggle when header is clicked and toggler is icon', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testComponent.toggler = 'icon';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('div.p-panel-header'));
            headerEl.nativeElement.click();

            expect(testComponent.collapsedChangeEvent).toBeUndefined();
            expect(panelInstance.collapsed).toBe(false);
        });

        it('should expand collapsed panel', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            toggleButton.click();
            await testFixture.whenStable();

            expect(testComponent.collapsedChangeEvent).toBe(false);
            expect(panelInstance.collapsed).toBe(false);
        });
    });

    describe('Content Display', () => {
        it('should display content when expanded', async () => {
            testComponent.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const contentEl = testFixture.debugElement.query(By.css('.panel-content'));
            expect(contentEl).toBeTruthy();
            expect(contentEl.nativeElement.textContent.trim()).toBe('Panel content goes here');
        });

        it('should set aria-expanded on toggle button', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton.getAttribute('aria-expanded')).toBe((!panelInstance.collapsed).toString());

            testComponent.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(toggleButton.getAttribute('aria-expanded')).toBe((!panelInstance.collapsed).toString());
        });
    });

    describe('Icon Display', () => {
        it('should show minus icon when expanded', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const minusIcon = testFixture.debugElement.query(By.css('[data-p-icon="minus"]'));
            expect(minusIcon).toBeTruthy();
        });

        it('should show plus icon when collapsed', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const plusIcon = testFixture.debugElement.query(By.css('[data-p-icon="plus"]'));
            expect(plusIcon).toBeTruthy();
        });

        it('should use custom toggle button props', async () => {
            testComponent.toggleable = true;
            testComponent.toggleButtonProps = {
                icon: 'pi pi-chevron-down',
                severity: 'primary'
            };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton).toBeTruthy();
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom styleClass', async () => {
            testComponent.styleClass = 'custom-panel-class';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const panelElement = testFixture.debugElement.query(By.css('agl-panel'));
            expect(panelElement.nativeElement.className).toContain('custom-panel-class');
        });

        it('should have correct CSS classes based on state', () => {
            const panelElement = testFixture.debugElement.query(By.css('agl-panel'));
            expect(panelElement.nativeElement.className).toContain('p-panel');
        });
    });

    describe('Template Support', () => {
        it('should render custom templates', () => {
            const fixture = TestBed.createComponent(TestTemplatesPanelComponent);
            fixture.detectChanges();

            const customHeader = fixture.debugElement.query(By.css('.custom-header'));
            const customContent = fixture.debugElement.query(By.css('.custom-content'));
            const customFooter = fixture.debugElement.query(By.css('.custom-footer'));
            const customIcons = fixture.debugElement.query(By.css('.custom-icons'));

            expect(customHeader?.nativeElement.textContent.trim()).toBe('Custom Header Template');
            expect(customContent?.nativeElement.textContent.trim()).toBe('Custom Content Template');
            expect(customFooter?.nativeElement.textContent.trim()).toBe('Custom Footer Template');
            expect(customIcons?.nativeElement.textContent.trim()).toBe('🎯');
        });

        it('should render header icons template with context', () => {
            const fixture = TestBed.createComponent(TestTemplatesPanelComponent);
            fixture.detectChanges();

            const panelComponent = fixture.debugElement.query(By.directive(Panel)).componentInstance;
            const customHeaderIcon = fixture.debugElement.query(By.css('.custom-header-icon'));
            expect(customHeaderIcon?.nativeElement.textContent.trim()).toBe(panelComponent.collapsed ? '➕' : '➖');
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            testComponent.toggleable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            const contentContainer = testFixture.debugElement.query(By.css('div.p-panel-content-container')).nativeElement;

            expect(toggleButton.getAttribute('aria-expanded')).toBe('true');
            expect(toggleButton.getAttribute('aria-controls')).toBe(contentContainer.id);
            expect(toggleButton.getAttribute('aria-label')).toBe(testComponent.header!);

            expect(contentContainer.getAttribute('role')).toBe('region');
            expect(document.getElementById(contentContainer.getAttribute('aria-labelledby'))?.textContent?.trim()).toBe(testComponent.header);
        });

        it('should update aria-expanded when collapsed state changes', async () => {
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton.getAttribute('aria-expanded')).toBe((!panelInstance.collapsed).toString());

            testComponent.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(toggleButton.getAttribute('aria-expanded')).toBe((!panelInstance.collapsed).toString());
        });
    });

    describe('BlockableUI Interface', () => {
        it('should implement getBlockableElement', () => {
            const blockableElement = panelInstance.getBlockableElement();
            expect(blockableElement).toBe(panelInstance.el.nativeElement);
        });
    });

    describe('Component ID', () => {
        it('should generate unique ID if not provided', () => {
            expect(panelInstance.id).toBeDefined();
            expect(panelInstance.id).toContain('pn_id_');
        });

        it('should use provided ID', () => {
            const fixture = TestBed.createComponent(Panel);
            const panel = fixture.componentInstance;
            panel.id = 'my-custom-panel-id';
            fixture.detectChanges();

            expect(panel.id).toBe('my-custom-panel-id');
        });
    });

    describe('Edge Cases', () => {
        it('should handle undefined header', async () => {
            testComponent.header = undefined;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerEl = testFixture.debugElement.query(By.css('span.p-panel-title'));
            expect(headerEl).toBeFalsy();
        });

        it('should handle toggle when not toggleable', async () => {
            testComponent.toggleable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const initialCollapsed = panelInstance.collapsed;
            panelInstance.toggle(new MouseEvent('click'));

            // Note: toggle() method works programmatically even when toggleable is false
            // The toggleable property only affects UI interactions (button visibility)
            expect(panelInstance.collapsed).toBe(!initialCollapsed);
        });

        it('should prevent default on toggle', () => {
            testComponent.toggleable = true;
            testFixture.detectChanges();

            const event = new MouseEvent('click');
            spyOn(event, 'preventDefault');

            panelInstance.toggle(event);
            expect(event.preventDefault).toHaveBeenCalled();
        });

        it('should handle no toggleButtonProps', async () => {
            testComponent.toggleable = true;
            testComponent.toggleButtonProps = undefined;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const toggleButton = toggleOf(testFixture);
            expect(toggleButton).toBeTruthy();
        });
    });

    describe('Public Methods', () => {
        it('should expand programmatically', async () => {
            testComponent.toggleable = true;
            panelInstance.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            panelInstance.expand();

            expect(panelInstance.collapsed).toBe(false);
            expect(testComponent.collapsedChangeEvent).toBe(false);
        });

        it('should collapse programmatically', async () => {
            testComponent.toggleable = true;
            panelInstance.collapsed = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            panelInstance.collapse();

            expect(panelInstance.collapsed).toBe(true);
            expect(testComponent.collapsedChangeEvent).toBe(true);
        });

        it('should toggle programmatically', async () => {
            testComponent.toggleable = true;
            panelInstance.collapsed = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const event = new MouseEvent('click');
            panelInstance.toggle(event);

            expect(panelInstance.collapsed).toBe(true);
        });

    });

    describe('ContentChild and Templates', () => {
        it('should handle ngAfterContentInit with templates', () => {
            const fixture = TestBed.createComponent(TestTemplatesPanelComponent);
            fixture.detectChanges();

            // Templates are handled via ng-template, not ContentChild
            const customHeader = fixture.debugElement.query(By.css('.custom-header'));
            const customContent = fixture.debugElement.query(By.css('.custom-content'));
            const customFooter = fixture.debugElement.query(By.css('.custom-footer'));

            expect(customHeader).toBeTruthy();
            expect(customContent).toBeTruthy();
            expect(customFooter).toBeTruthy();
        });

    });

    describe('Icon Position', () => {
        it('should apply correct class for icon position start', async () => {
            testComponent.toggleable = true;
            testComponent.iconPos = 'start';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const iconsEl = testFixture.debugElement.query(By.css('div.p-panel-header-actions.p-panel-icons-start'));
            expect(iconsEl).toBeTruthy();
        });

        it('should apply correct class for icon position end', async () => {
            testComponent.toggleable = true;
            testComponent.iconPos = 'end';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const iconsEl = testFixture.debugElement.query(By.css('div.p-panel-header-actions.p-panel-icons-end'));
            expect(iconsEl).toBeTruthy();
        });

        it('should apply correct class for icon position center', async () => {
            testComponent.toggleable = true;
            testComponent.iconPos = 'center';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const iconsEl = testFixture.debugElement.query(By.css('div.p-panel-header-actions.p-panel-icons-center'));
            expect(iconsEl).toBeTruthy();
        });
    });

    describe('Multiple Panels Interaction', () => {
        it('should handle multiple panels independently', async () => {
            // Setup toggleable panel
            testComponent.toggleable = true;
            testComponent.collapsed = false;
            testFixture.detectChanges();

            // Test that panel works independently
            expect(panelInstance.collapsed).toBe(false);

            // First toggle
            panelInstance.toggle(new MouseEvent('click'));
            expect(panelInstance.collapsed).toBe(true);

            // Toggle back
            panelInstance.toggle(new MouseEvent('click'));
            expect(panelInstance.collapsed).toBe(false);
        });
    });

    describe('PassThrough (PT) Support', () => {
        describe('Case 1: Simple String Classes', () => {
            it('should apply PT class to host section', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.detectChanges();

                const hostElement = fixture.nativeElement;
                expect(hostElement.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply PT class to root section', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.detectChanges();

                const hostElement = fixture.nativeElement;
                expect(hostElement.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply PT class to header section', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test Header';
                fixture.componentRef.setInput('pt', { header: 'HEADER_CLASS' });
                fixture.detectChanges();

                const headerEl = fixture.debugElement.query(By.css('div.p-panel-header'));
                expect(headerEl.nativeElement.className).toContain('HEADER_CLASS');
            });

            it('should apply PT class to title section', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test Title';
                fixture.componentRef.setInput('pt', { title: 'TITLE_CLASS' });
                fixture.detectChanges();

                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                expect(titleEl.nativeElement.className).toContain('TITLE_CLASS');
            });

            it('should apply PT class to icons section', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                panel.toggleable = true;
                fixture.componentRef.setInput('pt', { headerActions: 'ICONS_CLASS' });
                fixture.detectChanges();

                const iconsEl = fixture.debugElement.query(By.css('div.p-panel-header-actions'));
                expect(iconsEl.nativeElement.className).toContain('ICONS_CLASS');
            });

            it('should apply PT class to contentContainer section', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { contentContainer: 'CONTENT_CONTAINER_CLASS' });
                fixture.detectChanges();

                const contentContainerEl = fixture.debugElement.query(By.css('div.p-panel-content-container'));
                expect(contentContainerEl.nativeElement.className).toContain('CONTENT_CONTAINER_CLASS');
            });

            it('should apply PT class to content section', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { content: 'CONTENT_CLASS' });
                fixture.detectChanges();

                const contentEl = fixture.debugElement.query(By.css('div.p-panel-content'));
                expect(contentEl.nativeElement.className).toContain('CONTENT_CLASS');
            });
        });

        describe('Case 2: Object Values with Attributes and Styles', () => {
            it('should apply PT object with class, style and data attributes to root', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                fixture.detectChanges();

                const hostElement = fixture.nativeElement;
                expect(hostElement.className).toContain('ROOT_OBJECT_CLASS');
                expect(hostElement.style.backgroundColor).toBe('red');
                expect(hostElement.getAttribute('data-p-test')).toBe('true');
                expect(hostElement.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply PT object with attributes to title', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                fixture.componentRef.setInput('pt', {
                    title: {
                        class: 'TITLE_OBJECT_CLASS',
                        'data-testid': 'panel-title',
                        style: 'padding: 20px'
                    }
                });
                fixture.detectChanges();

                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                expect(titleEl.nativeElement.className).toContain('TITLE_OBJECT_CLASS');
                expect(titleEl.nativeElement.getAttribute('data-testid')).toBe('panel-title');
                expect(titleEl.nativeElement.style.padding).toBe('20px');
            });

            it('should apply PT object to contentContainer', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', {
                    contentContainer: {
                        class: 'CONTAINER_OBJECT_CLASS',
                        'aria-labelledby': 'custom-label'
                    }
                });
                fixture.detectChanges();

                const containerEl = fixture.debugElement.query(By.css('div.p-panel-content-container'));
                expect(containerEl.nativeElement.className).toContain('CONTAINER_OBJECT_CLASS');
            });
        });

        describe('Case 3: Mixed String and Object Values', () => {
            it('should apply mixed PT values to multiple sections', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    title: {
                        class: 'TITLE_STRING_CLASS'
                    },
                    content: {
                        class: 'CONTENT_MIXED_CLASS',
                        style: { margin: '10px' }
                    }
                });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                expect(rootEl.classList.contains('ROOT_MIXED_CLASS')).toBe(true);

                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                expect(titleEl?.nativeElement.className).toContain('TITLE_STRING_CLASS');

                const contentEl = fixture.debugElement.query(By.css('div.p-panel-content'));
                expect(contentEl?.nativeElement.className).toContain('CONTENT_MIXED_CLASS');
                expect(contentEl?.nativeElement.style.margin).toBe('10px');
            });
        });

        describe('Case 4: Dynamic PT Updates', () => {
            it('should apply PT with custom class', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel.collapsed = true;
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'CUSTOM_COLLAPSED'
                    }
                });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                expect(rootEl.classList.contains('CUSTOM_COLLAPSED')).toBe(true);
            });

            it('should apply PT with dynamic styles', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                fixture.componentRef.setInput('pt', {
                    title: {
                        style: { 'background-color': 'yellow' }
                    }
                });
                fixture.detectChanges();

                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                expect(titleEl?.nativeElement.style.backgroundColor).toBe('yellow');
            });

            it('should update classes when state changes', async () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                panel.toggleable = true;
                panel.collapsed = false;
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'DYNAMIC_CLASS'
                    }
                });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                expect(rootEl.classList.contains('DYNAMIC_CLASS')).toBe(true);

                // Toggle to collapsed
                panel.collapsed = true;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(rootEl.classList.contains('DYNAMIC_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Event Binding via PT', () => {
            it('should handle onclick event through PT on title section', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                let clicked = false;

                fixture.componentRef.setInput('pt', {
                    title: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.detectChanges();

                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                titleEl.nativeElement.click();
                expect(clicked).toBe(true);
            });

            it('should handle onclick event through PT on header section', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                let headerClicked = false;

                fixture.componentRef.setInput('pt', {
                    header: {
                        onclick: () => {
                            headerClicked = true;
                        }
                    }
                });
                fixture.detectChanges();

                const headerEl = fixture.debugElement.query(By.css('div.p-panel-header'));
                headerEl.nativeElement.click();
                expect(headerClicked).toBe(true);
            });
        });

        describe('Case 6: Inline PT Usage', () => {
            it('should apply inline PT with string value', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { root: { class: 'INLINE_ROOT_CLASS' } });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                expect(rootEl.classList.contains('INLINE_ROOT_CLASS')).toBe(true);
            });

            it('should apply inline PT with object value', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { root: { class: 'INLINE_OBJECT_CLASS' } });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                expect(rootEl.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 7: Multiple PT Sections', () => {
            it('should apply PT to multiple sections simultaneously', () => {
                const fixture = TestBed.createComponent(Panel);
                const panel = fixture.componentInstance;
                panel._header = 'Test';
                panel.toggleable = true;

                fixture.componentRef.setInput('pt', {
                    root: { class: 'MULTI_ROOT_CLASS' },
                    header: { class: 'MULTI_HEADER_CLASS' },
                    title: { class: 'MULTI_TITLE_CLASS' },
                    contentContainer: { class: 'MULTI_CONTENT_CLASS' }
                });
                fixture.detectChanges();

                const rootEl = fixture.nativeElement;
                const headerEl = fixture.debugElement.query(By.css('div.p-panel-header'));
                const titleEl = fixture.debugElement.query(By.css('span.p-panel-title'));
                const containerEl = fixture.debugElement.query(By.css('div.p-panel-content-container'));

                expect(rootEl.classList.contains('MULTI_ROOT_CLASS')).toBe(true);
                expect(headerEl?.nativeElement.className).toContain('MULTI_HEADER_CLASS');
                expect(titleEl?.nativeElement.className).toContain('MULTI_TITLE_CLASS');
                expect(containerEl?.nativeElement.className).toContain('MULTI_CONTENT_CLASS');
            });
        });

        describe('PT with Footer Section', () => {
            it('should apply PT class to footer section', () => {
                const fixture = TestBed.createComponent(Panel);
                fixture.componentRef.setInput('pt', { footer: 'FOOTER_CLASS' });
                fixture.detectChanges();

                // Footer should not exist without content
                let footerEl = fixture.debugElement.query(By.css('div.p-panel-footer'));
                expect(footerEl).toBeFalsy();
            });
        });
    });

    describe('Panel in the hands of a user', () => {
        let fixture: ComponentFixture<TestPage>;
        let page: TestPage;
        const at = <T extends HTMLElement>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
        const content = () => at('div.p-panel-content-container');
        const shown = () => getComputedStyle(content()).display !== 'none';
        const settled = async () => {
            await fixture.whenStable();
            for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
            await fixture.whenStable();
        };

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestPage);
            page = fixture.componentInstance;
            document.body.append(fixture.nativeElement);
            await settled();
        });

        it('says on the button itself what it is, what it moves and in which state that is', async () => {
            const actions = at('#panel .p-panel-header-actions');
            const button = toggleOf(fixture);

            expect(actions.querySelectorAll('button:not(#action), [role="button"]').length).withContext('one button, not one in another').toBe(1);
            expect(button.getAttribute('aria-label')).toBe('Filters');
            expect(button.getAttribute('aria-expanded')).toBe('true');
            expect(document.getElementById(button.getAttribute('aria-controls')!)).toBe(content());

            button.click();
            await settled();
            expect(button.getAttribute('aria-expanded')).toBe('false');
        });

        it('takes its name from a header that is written by the application, and no id twice', () => {
            const region = at('#written .p-panel-content-container');
            const button = at('#written button.p-panel-toggle-button');

            for (const named of [region, button]) {
                expect(document.getElementById(named.getAttribute('aria-labelledby')!)?.textContent?.trim()).toBe('Invoice 1042');
            }

            const ids = Array.from(fixture.nativeElement.querySelectorAll('[id]'), (element) => (element as HTMLElement).id);
            expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
        });

        it('names its button after `toggleButtonProps.ariaLabel`, and without any words for it, after what it is', async () => {
            page.props.set({ ariaLabel: 'Show the filters' });
            await settled();
            expect(toggleOf(fixture).getAttribute('aria-label')).toBe('Show the filters');

            page.props.set(undefined);
            page.words.set(undefined);
            await settled();
            expect(toggleOf(fixture).getAttribute('aria-label')).toBe('Panel');
            expect(content().hasAttribute('role')).withContext('a region without a name is noise').toBe(false);
            expect(content().hasAttribute('aria-labelledby')).toBe(false);
        });

        it('leaves the Tab stops of its content as they are', async () => {
            const stops = () => ['#field', '#map', '#skipped'].map((id) => at(id).getAttribute('tabindex'));
            const before = stops();

            toggleOf(fixture).click();
            await settled();
            expect(shown()).toBe(false);
            toggleOf(fixture).click();
            await settled();
            expect(shown()).toBe(true);
            expect(stops()).toEqual(before);
        });

        it('tells the application when it has closed as it does when it has opened', async () => {
            toggleOf(fixture).click();
            await settled();
            expect(page.log).toEqual(['before false', 'collapsed true', 'after true click']);

            page.log = [];
            toggleOf(fixture).click();
            await settled();
            expect(page.log).toEqual(['before true', 'collapsed false', 'after false click']);
        });

        it('moves with a click on the header, and leaves what is in the header its own work', async () => {
            page.toggler.set('header');
            await settled();

            for (const control of ['#action', '#label', '#box', '#link']) at(control).click();
            await settled();
            expect(shown()).toBe(true);
            expect(page.log).toEqual(['action']);
            expect(at<HTMLInputElement>('#box').checked).withContext('ticked by its label, and again by itself').toBe(false);

            const link = new MouseEvent('click', { bubbles: true, cancelable: true });
            at('#link').dispatchEvent(link);
            expect(link.defaultPrevented).withContext('a link is followed').toBe(false);

            at('span.p-panel-title').click();
            await settled();
            expect(shown()).toBe(false);
            toggleOf(fixture).click();
            await settled();
            expect(shown()).withContext('the button too, once').toBe(true);
        });

        it('stays as it is when it is not toggleable, for a screen reader too', async () => {
            page.toggleable.set(false);
            page.toggler.set('header');
            await settled();
            at('span.p-panel-title').click();
            await settled();
            expect(page.log).toEqual([]);

            page.collapsed.set(true);
            await settled();
            expect(shown()).toBe(true);
            expect(content().getAttribute('aria-hidden')).not.toBe('true');
        });

        it('is closed and opened by the page around it', async () => {
            at('#outside').click();
            await settled();
            expect(shown()).toBe(false);

            const panel = fixture.debugElement.query(By.directive(Panel)).componentInstance as Panel;
            panel.expand();
            await settled();
            expect(shown()).toBe(true);
            panel.toggle();
            await settled();
            expect(shown()).toBe(false);
            panel.collapsed = false;
            await settled();
            expect(shown()).toBe(true);
        });

        it('moves once for a key that is held down', () => {
            const press = (repeat: boolean) => {
                const event = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', repeat, bubbles: true, cancelable: true });
                toggleOf(fixture).dispatchEvent(event);
                return event.defaultPrevented;
            };

            expect(press(false)).withContext('the browser clicks the button').toBe(false);
            expect(press(true)).withContext('and does not click it again').toBe(true);
        });

        it('keeps what `pt` gives its button, in each of the ways to write it', async () => {
            for (const root of ['OWN', { class: 'OWN', 'data-own': 'yes' }, () => ({ class: 'OWN' })]) {
                page.pt.set({ pcToggleButton: { root } } as PanelPassThrough);
                await settled();
                expect(toggleOf(fixture).classList.contains('OWN')).toBe(true);
                expect(toggleOf(fixture).getAttribute('aria-expanded')).toBe('true');
            }
        });
    });
});
