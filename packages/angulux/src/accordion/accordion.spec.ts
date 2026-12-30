import { ChangeDetectionStrategy, Component, DebugElement, Input, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AccordionPassThrough } from '@anguless/angulux/types/accordion';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel, AccordionTabCloseEvent, AccordionTabOpenEvent } from './accordion';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent],
    template: `
        <agl-accordion
            [(value)]="value"
            [multiple]="multiple"
            [selectOnFocus]="selectOnFocus"
            [expandIcon]="expandIcon"
            [collapseIcon]="collapseIcon"
            [transitionOptions]="transitionOptions"
            [styleClass]="styleClass"
            (onOpen)="onOpen($event)"
            (onClose)="onClose($event)"
        >
            <agl-accordion-panel [value]="'tab1'" [disabled]="tab1Disabled">
                <agl-accordion-header>
                    <span class="header-text">Tab 1 Header</span>
                </agl-accordion-header>
                <agl-accordion-content>
                    <div class="content-1">Tab 1 Content</div>
                </agl-accordion-content>
            </agl-accordion-panel>

            <agl-accordion-panel [value]="'tab2'" [disabled]="tab2Disabled">
                <agl-accordion-header>
                    <span class="header-text">Tab 2 Header</span>
                </agl-accordion-header>
                <agl-accordion-content>
                    <div class="content-2">Tab 2 Content</div>
                </agl-accordion-content>
            </agl-accordion-panel>

            <agl-accordion-panel [value]="'tab3'" [disabled]="tab3Disabled">
                <agl-accordion-header>
                    <span class="header-text">Tab 3 Header</span>
                </agl-accordion-header>
                <agl-accordion-content>
                    <div class="content-3">Tab 3 Content</div>
                </agl-accordion-content>
            </agl-accordion-panel>
        </agl-accordion>
    `
})
class TestAccordionComponent {
    value: undefined | null | string | number | string[] | number[];
    multiple = false;
    selectOnFocus = false;
    expandIcon?: string;
    collapseIcon?: string;
    transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    styleClass?: string;
    tab1Disabled = false;
    tab2Disabled = false;
    tab3Disabled = false;

    openEvent?: AccordionTabOpenEvent;
    closeEvent?: AccordionTabCloseEvent;

    onOpen(event: AccordionTabOpenEvent) {
        this.openEvent = event;
    }

    onClose(event: AccordionTabCloseEvent) {
        this.closeEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent],
    template: `
        <agl-accordion [(value)]="value" [multiple]="true">
            @for (tab of tabs; track tab.id) {
                <agl-accordion-panel [value]="tab.id">
                    <agl-accordion-header>{{ tab.header }}</agl-accordion-header>
                    <agl-accordion-content>{{ tab.content }}</agl-accordion-content>
                </agl-accordion-panel>
            }
        </agl-accordion>
    `
})
class TestDynamicAccordionComponent {
    value: string[] = [];
    tabs = [
        { id: '1', header: 'Dynamic Tab 1', content: 'Dynamic Content 1' },
        { id: '2', header: 'Dynamic Tab 2', content: 'Dynamic Content 2' },
        { id: '3', header: 'Dynamic Tab 3', content: 'Dynamic Content 3' }
    ];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent],
    template: `
        <agl-accordion [(value)]="value">
            <agl-accordion-panel value="custom">
                <agl-accordion-header>
                    <ng-template #toggleicon let-active="active">
                        <span class="custom-icon">{{ active ? '▼' : '▶' }}</span>
                    </ng-template>
                    Custom Header with Icon
                </agl-accordion-header>
                <agl-accordion-content>Custom Content</agl-accordion-content>
            </agl-accordion-panel>
        </agl-accordion>
    `
})
class TestCustomIconAccordionComponent {
    value: string | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent],
    template: `
        <agl-accordion [value]="'tab1'" [pt]="pt">
            <agl-accordion-panel [value]="'tab1'">
                <agl-accordion-header>PT Test Header 1</agl-accordion-header>
                <agl-accordion-content>PT Test Content 1</agl-accordion-content>
            </agl-accordion-panel>
            <agl-accordion-panel [value]="'tab2'">
                <agl-accordion-header>PT Test Header 2</agl-accordion-header>
                <agl-accordion-content>PT Test Content 2</agl-accordion-content>
            </agl-accordion-panel>
        </agl-accordion>
    `
})
class TestPTAccordionComponent {
    @Input() pt: AccordionPassThrough<Accordion>;
}

describe('Accordion', () => {
    let fixture: ComponentFixture<TestAccordionComponent>;
    let component: TestAccordionComponent;
    let accordionEl: DebugElement;
    let accordion: Accordion;

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [TestAccordionComponent, TestDynamicAccordionComponent, TestCustomIconAccordionComponent, TestPTAccordionComponent],
            providers: [provideZonelessChangeDetection()]
        });

        fixture = TestBed.createComponent(TestAccordionComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();

        accordionEl = fixture.debugElement.query(By.directive(Accordion));
        accordion = accordionEl.componentInstance;
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(accordion).toBeTruthy();
        });

        it('should have default values', () => {
            expect(accordion.value()).toBeUndefined();
            expect(accordion.multiple()).toBe(false);
            expect(accordion.selectOnFocus()).toBe(false);
            expect(accordion.transitionOptions).toBe('400ms cubic-bezier(0.86, 0, 0.07, 1)');
            expect(accordion.expandIcon()).toBeUndefined();
            expect(accordion.collapseIcon()).toBeUndefined();
        });

        it('should accept custom values', async () => {
            component.value = 'tab1';
            component.multiple = true;
            component.selectOnFocus = true;
            component.expandIcon = 'pi pi-plus';
            component.collapseIcon = 'pi pi-minus';
            component.transitionOptions = '200ms ease-in';
            component.styleClass = 'custom-accordion';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
            expect(accordion.multiple()).toBe(true);
            expect(accordion.selectOnFocus()).toBe(true);
            expect(accordion.expandIcon()).toBe('pi pi-plus');
            expect(accordion.collapseIcon()).toBe('pi pi-minus');
            expect(accordion.transitionOptions).toBe('200ms ease-in');
            expect(accordion.styleClass).toBe('custom-accordion');
        });

        it('should render all accordion panels', () => {
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));
            expect(panels.length).toBe(3);
        });

        it('should have unique IDs for accessibility', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const contents = fixture.debugElement.queryAll(By.directive(AccordionContent));

            headers.forEach((header, index) => {
                const headerId = header.nativeElement.id;
                const contentId = contents[index].nativeElement.id;

                expect(headerId).toBeTruthy();
                expect(contentId).toBeTruthy();
                expect(headerId).toContain('accordionheader');
                expect(contentId).toContain('accordioncontent');
            });
        });
    });

    describe('Single Selection Mode', () => {
        beforeEach(async () => {
            component.multiple = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should expand a panel when clicked', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('true');
        });

        it('should collapse active panel when clicked again', async () => {
            component.value = 'tab1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();
            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('false');
        });

        it('should only have one active panel at a time', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            headers[0].nativeElement.click();
            await fixture.whenStable();
            expect(accordion.value()).toBe('tab1');

            headers[1].nativeElement.click();
            await fixture.whenStable();
            expect(accordion.value()).toBe('tab2');

            const expandedHeaders = headers.filter((h) => h.nativeElement.getAttribute('aria-expanded') === 'true');
            expect(expandedHeaders.length).toBe(1);
        });
    });

    describe('Multiple Selection Mode', () => {
        beforeEach(async () => {
            component.multiple = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should allow multiple panels to be expanded', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            headers[0].nativeElement.click();
            await fixture.whenStable();

            headers[1].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toEqual(['tab1', 'tab2']);
            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('true');
            expect(headers[1].nativeElement.getAttribute('aria-expanded')).toBe('true');
        });

        it('should remove panel from value when collapsed', async () => {
            component.value = ['tab1', 'tab2'];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toEqual(['tab2']);
            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('false');
        });

        it('should handle empty array initialization', async () => {
            component.value = [];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toEqual(['tab1']);
        });
    });

    describe('Event Handling', () => {
        it('should emit onOpen event when panel is opened', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(component.openEvent).toBeDefined();
            expect(component.openEvent?.index).toBe('tab1');
            expect(component.openEvent?.originalEvent).toBeTruthy();
        });

        it('should emit onClose event when panel is closed', async () => {
            component.value = 'tab1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(component.closeEvent).toBeDefined();
            expect(component.closeEvent?.index).toBe('tab1');
            expect(component.closeEvent?.originalEvent).toBeTruthy();
        });

        it('should not emit events when clicking disabled panels', async () => {
            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            component.openEvent = undefined;
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(component.openEvent).toBeUndefined();
            expect(accordion.value()).toBeUndefined();
        });
    });

    describe('Keyboard Navigation', () => {
        it('should navigate with ArrowDown key', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const secondHeader = headers[1].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' });
            spyOn(secondHeader, 'focus');

            firstHeader.dispatchEvent(event);

            expect(secondHeader.focus).toHaveBeenCalled();
        });

        it('should navigate with ArrowUp key', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const secondHeader = headers[1].nativeElement;

            secondHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' });
            spyOn(firstHeader, 'focus');

            secondHeader.dispatchEvent(event);

            expect(firstHeader.focus).toHaveBeenCalled();
        });

        it('should navigate to first panel with Home key', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const lastHeader = headers[2].nativeElement;

            lastHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'Home', code: 'Home' });
            spyOn(firstHeader, 'focus');

            lastHeader.dispatchEvent(event);

            expect(firstHeader.focus).toHaveBeenCalled();
        });

        it('should navigate to last panel with End key', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const lastHeader = headers[2].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'End', code: 'End' });
            spyOn(lastHeader, 'focus');

            firstHeader.dispatchEvent(event);

            expect(lastHeader.focus).toHaveBeenCalled();
        });

        it('should toggle panel with Enter key', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter' });
            firstHeader.dispatchEvent(event);
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should toggle panel with Space key', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: ' ', code: 'Space' });
            firstHeader.dispatchEvent(event);
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should skip disabled panels during navigation', async () => {
            component.tab2Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const thirdHeader = headers[2].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' });
            spyOn(thirdHeader, 'focus');

            firstHeader.dispatchEvent(event);

            expect(thirdHeader.focus).toHaveBeenCalled();
        });

        it('should wrap navigation from last to first with ArrowDown', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const lastHeader = headers[2].nativeElement;

            lastHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' });
            spyOn(firstHeader, 'focus');

            lastHeader.dispatchEvent(event);

            expect(firstHeader.focus).toHaveBeenCalled();
        });

        it('should wrap navigation from first to last with ArrowUp', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;
            const lastHeader = headers[2].nativeElement;

            firstHeader.focus();
            const event = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' });
            spyOn(lastHeader, 'focus');

            firstHeader.dispatchEvent(event);

            expect(lastHeader.focus).toHaveBeenCalled();
        });
    });

    describe('Disabled Panels', () => {
        it('should not expand disabled panels', async () => {
            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();
            expect(headers[0].nativeElement.getAttribute('aria-disabled')).toBe('true');
        });

        it('should have tabindex -1 when disabled', async () => {
            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            expect(headers[0].nativeElement.getAttribute('tabindex')).toBe('-1');
        });

        it('should not trigger events for disabled panels', async () => {
            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const spy = spyOn(accordion, 'updateValue');
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();

            expect(spy).not.toHaveBeenCalled();
        });
    });

    describe('SelectOnFocus', () => {
        it('should not expand panel on focus when selectOnFocus is false', async () => {
            component.selectOnFocus = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.focus();
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();
        });
    });

    describe('Public Methods', () => {
        it('should update value correctly in single mode', () => {
            accordion.updateValue('tab1');
            expect(accordion.value()).toBe('tab1');

            accordion.updateValue('tab2');
            expect(accordion.value()).toBe('tab2');

            accordion.updateValue('tab2');
            expect(accordion.value()).toBeUndefined();
        });

        it('should update value correctly in multiple mode', async () => {
            component.multiple = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            accordion.updateValue('tab1');
            expect(accordion.value()).toEqual(['tab1']);

            accordion.updateValue('tab2');
            expect(accordion.value()).toEqual(['tab1', 'tab2']);

            accordion.updateValue('tab1');
            expect(accordion.value()).toEqual(['tab2']);
        });

        it('should handle updateValue with non-array initial value in multiple mode', async () => {
            component.multiple = true;
            component.value = null;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            accordion.updateValue('tab1');
            expect(accordion.value()).toEqual(['tab1']);
        });

        it('should be blocked as a whole, not its first panel', () => {
            const blockableElement = accordion.getBlockableElement();
            expect(blockableElement).toBe(accordion.el.nativeElement);
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            component.value = 'tab1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const contents = fixture.debugElement.queryAll(By.directive(AccordionContent));

            headers.forEach((header) => {
                expect(header.nativeElement.getAttribute('role')).toBe('button');
                expect(header.nativeElement.hasAttribute('aria-controls')).toBe(true);
                expect(header.nativeElement.hasAttribute('aria-expanded')).toBe(true);
            });

            contents.forEach((content) => {
                expect(content.nativeElement.getAttribute('role')).toBe('region');
                expect(content.nativeElement.hasAttribute('aria-labelledby')).toBe(true);
            });
        });

        it('should update aria-expanded when panel state changes', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('false');

            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(headers[0].nativeElement.getAttribute('aria-expanded')).toBe('true');
        });

        it('should have proper tabindex for keyboard navigation', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            headers.forEach((header) => {
                expect(header.nativeElement.getAttribute('tabindex')).toBe('0');
            });

            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(headers[0].nativeElement.getAttribute('tabindex')).toBe('-1');
            expect(headers[1].nativeElement.getAttribute('tabindex')).toBe('0');
        });
    });

    describe('Animation', () => {
        it('should apply transition options', async () => {
            component.transitionOptions = '300ms ease-out';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should handle content visibility states', async () => {
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));

            expect(panels[0].nativeElement.getAttribute('data-p-active')).toBe('false');

            component.value = 'tab1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panels[0].nativeElement.getAttribute('data-p-active')).toBe('true');
        });
    });

    describe('Custom Icons', () => {
        it('should use custom expand/collapse icons', async () => {
            component.expandIcon = 'pi pi-plus';
            component.collapseIcon = 'pi pi-minus';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            // Check that custom expand icon is referenced (not necessarily displayed)
            expect(accordion.expandIcon()).toBe('pi pi-plus');
            expect(accordion.collapseIcon()).toBe('pi pi-minus');

            headers[0].nativeElement.click();
            await fixture.whenStable();

            // Check that accordion value changed (indicating icon toggle worked)
            expect(accordion.value()).toBe('tab1');
        });

        it('should render custom icon template', async () => {
            const customFixture = TestBed.createComponent(TestCustomIconAccordionComponent);
            await customFixture.whenStable();

            const customIcon = customFixture.nativeElement.querySelector('.custom-icon');
            expect(customIcon).toBeTruthy();
            expect(customIcon.textContent).toBe('▶');

            const headers = customFixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await customFixture.whenStable();

            expect(customIcon.textContent).toBe('▼');
        });

        it('should use default icons when custom icons not provided', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const svgIcon = headers[0].nativeElement.querySelector('svg[data-p-icon]');

            expect(svgIcon).toBeTruthy();
            expect(svgIcon.getAttribute('data-p-icon')).toBe('chevron-down');
        });
    });

    describe('Dynamic Panels', () => {
        it('should handle dynamically added panels', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicAccordionComponent);
            await dynamicFixture.whenStable();

            const panels = dynamicFixture.debugElement.queryAll(By.directive(AccordionPanel));
            expect(panels.length).toBe(3);

            dynamicFixture.componentInstance.tabs.push({
                id: '4',
                header: 'Dynamic Tab 4',
                content: 'Dynamic Content 4'
            });
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            const updatedPanels = dynamicFixture.debugElement.queryAll(By.directive(AccordionPanel));
            expect(updatedPanels.length).toBe(4);
        });

        it('should handle dynamically removed panels', async () => {
            const dynamicFixture = TestBed.createComponent(TestDynamicAccordionComponent);
            dynamicFixture.componentInstance.value = ['1', '2'];
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            dynamicFixture.componentInstance.tabs.splice(1, 1);
            dynamicFixture.changeDetectorRef.markForCheck();
            await dynamicFixture.whenStable();

            const panels = dynamicFixture.debugElement.queryAll(By.directive(AccordionPanel));
            expect(panels.length).toBe(2);

            // After removing panel with id '2', the value should still contain '1' and '3'
            // (since we removed the middle panel)
            const dynamicAccordion = dynamicFixture.debugElement.query(By.directive(Accordion)).componentInstance;
            expect(dynamicAccordion.value()).toContain('1');
        });
    });

    describe('Edge Cases', () => {
        it('should handle null value gracefully', async () => {
            component.value = null;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(accordion.value()).toBeNull();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should handle undefined value gracefully', async () => {
            component.value = undefined;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should handle rapid clicks', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            headers[0].nativeElement.click();
            headers[0].nativeElement.click();
            headers[0].nativeElement.click();
            await fixture.whenStable();

            expect(accordion.value()).toBe('tab1');
        });

        it('should handle all panels disabled', async () => {
            component.tab1Disabled = true;
            component.tab2Disabled = true;
            component.tab3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            headers.forEach((header) => {
                header.nativeElement.click();
            });
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();
        });

        it('should handle empty accordion', async () => {
            // Test empty accordion by clearing panels
            component.value = undefined;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            // Ensure accordion instance exists and has no active panels
            expect(accordion).toBeTruthy();
            expect(accordion.value()).toBeUndefined();

            // Verify no panels are active when value is undefined
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));
            panels.forEach((panel) => {
                expect(panel.componentInstance.active()).toBe(false);
            });
        });

        it('should handle numeric values', async () => {
            // Test numeric values using existing component
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));

            // Manually set numeric values for testing
            panels[0].componentInstance.value.set(1);
            panels[1].componentInstance.value.set(2);
            await fixture.whenStable();

            // Update value using numeric value
            accordion.updateValue(1);
            expect(accordion.value()).toBe(1);

            // Test that numeric comparison works
            expect(panels[0].componentInstance.active()).toBe(true);
            expect(panels[1].componentInstance.active()).toBe(false);
        });

        it('should not break with special key combinations', async () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const firstHeader = headers[0].nativeElement;

            // Shift + Home should not trigger navigation
            const shiftHomeEvent = new KeyboardEvent('keydown', {
                key: 'Home', code: 'Home',
                shiftKey: true
            });
            firstHeader.dispatchEvent(shiftHomeEvent);
            await fixture.whenStable();

            // Shift + End should not trigger navigation
            const shiftEndEvent = new KeyboardEvent('keydown', {
                key: 'End', code: 'End',
                shiftKey: true
            });
            firstHeader.dispatchEvent(shiftEndEvent);
            await fixture.whenStable();

            expect(accordion.value()).toBeUndefined();
        });

        it('should handle focus trap scenario', () => {
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));

            // Focus first header
            headers[0].nativeElement.focus();
            expect(document.activeElement).toBe(headers[0].nativeElement);

            // Try to navigate up from first (should go to last)
            const upEvent = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' });
            headers[0].nativeElement.dispatchEvent(upEvent);

            // Focus last header
            headers[2].nativeElement.focus();
            expect(document.activeElement).toBe(headers[2].nativeElement);

            // Try to navigate down from last (should go to first)
            const downEvent = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' });
            headers[2].nativeElement.dispatchEvent(downEvent);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom style class', async () => {
            component.styleClass = 'custom-accordion';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const accordionElement = accordionEl.nativeElement;
            expect(accordionElement.className).toContain('custom-accordion');
        });

        it('should apply correct data attributes', () => {
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));
            const headers = fixture.debugElement.queryAll(By.directive(AccordionHeader));
            const contents = fixture.debugElement.queryAll(By.directive(AccordionContent));

            panels.forEach((panel) => {
                expect(panel.nativeElement.getAttribute('data-pc-name')).toBe('accordionpanel');
            });

            headers.forEach((header) => {
                expect(header.nativeElement.getAttribute('data-pc-name')).toBe('accordionheader');
            });

            contents.forEach((content) => {
                expect(content.nativeElement.getAttribute('data-pc-name')).toBe('accordioncontent');
            });
        });

        it('should update data-p-active attribute', async () => {
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));

            expect(panels[0].nativeElement.getAttribute('data-p-active')).toBe('false');

            component.value = 'tab1';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panels[0].nativeElement.getAttribute('data-p-active')).toBe('true');
        });

        it('should update data-p-disabled attribute', async () => {
            const panels = fixture.debugElement.queryAll(By.directive(AccordionPanel));

            expect(panels[0].nativeElement.getAttribute('data-p-disabled')).toBe('false');

            component.tab1Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(panels[0].nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<TestPTAccordionComponent>;
        let ptComponent: TestPTAccordionComponent;

        beforeEach(async () => {
            ptFixture = TestBed.createComponent(TestPTAccordionComponent);
            ptComponent = ptFixture.componentInstance;
            await ptFixture.whenStable();
        });

        it('should apply simple string classes to PT sections', async () => {
            ptComponent.pt = {
                root: 'ROOT_CLASS'
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));
            const classList = accordionEl.nativeElement.className;

            expect(classList).toContain('ROOT_CLASS');
        });

        it('should apply object-based PT options with class and attributes', async () => {
            ptComponent.pt = {
                root: {
                    class: 'PT_ROOT_CLASS',
                    'data-test': 'accordion-test',
                    'aria-label': 'PT Accordion Label',
                    'data-role': 'accordion-role'
                }
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));

            expect(accordionEl.nativeElement.className).toContain('PT_ROOT_CLASS');
            expect(accordionEl.nativeElement.getAttribute('data-test')).toBe('accordion-test');
            expect(accordionEl.nativeElement.getAttribute('aria-label')).toBe('PT Accordion Label');
            expect(accordionEl.nativeElement.getAttribute('data-role')).toBe('accordion-role');
        });

        it('should apply mixed object and string PT values', async () => {
            ptComponent.pt = {
                root: {
                    class: 'PT_ROOT_CLASS',
                    'data-custom': 'custom-value'
                }
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));

            expect(accordionEl.nativeElement.className).toContain('PT_ROOT_CLASS');
            expect(accordionEl.nativeElement.getAttribute('data-custom')).toBe('custom-value');
        });

        it('should use instance variables in PT functions', async () => {
            ptComponent.pt = {
                root: ({ instance }) => {
                    return {
                        class: instance?.multiple() ? 'MULTIPLE' : 'SINGLE',
                        'data-select-on-focus': instance?.selectOnFocus()
                    };
                }
            };
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));

            expect(accordionEl.nativeElement.className).toContain('SINGLE');
            expect(accordionEl.nativeElement.getAttribute('data-select-on-focus')).toBe('false');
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
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));
            accordionEl.nativeElement.click();

            expect(clicked).toBe(true);
        });

        it('should apply PT options using setInput', async () => {
            ptFixture.componentRef.setInput('pt', { root: 'SETINPUT_ROOT_CLASS' });
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const accordionEl = ptFixture.debugElement.query(By.css('agl-accordion'));

            expect(accordionEl.nativeElement.className).toContain('SETINPUT_ROOT_CLASS');
        });
    });
});

/** What a person does with it. Each of these fails on the component as it came from upstream. */
describe('Accordion in the hands of a user', () => {
    @Component({
        imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent],
        template: `
            <agl-accordion [(value)]="value" [multiple]="multiple()" [selectOnFocus]="follows()" [expandIcon]="icon()" (onOpen)="note('open', $event)" (onClose)="note('close', $event)">
                <agl-accordion-panel value="first one">
                    <h3>
                        <agl-accordion-header>First <button type="button" (click)="pressed.set(true)">Edit</button></agl-accordion-header>
                    </h3>
                    <agl-accordion-content>
                        <input value="text" />
                        <agl-accordion>
                            <agl-accordion-panel><agl-accordion-header>Inside</agl-accordion-header><agl-accordion-content>Within</agl-accordion-content></agl-accordion-panel>
                        </agl-accordion>
                    </agl-accordion-content>
                </agl-accordion-panel>
                <p>Words between two panels</p>
                <agl-accordion-panel value="second" [disabled]="off()"><agl-accordion-header>Second</agl-accordion-header><agl-accordion-content>Two</agl-accordion-content></agl-accordion-panel>
                <div>
                    <agl-accordion-panel [value]="3"><agl-accordion-header>Third</agl-accordion-header><agl-accordion-content>Three</agl-accordion-content></agl-accordion-panel>
                </div>
            </agl-accordion>
            <agl-accordion id="plain">
                <agl-accordion-panel><agl-accordion-header>One</agl-accordion-header><agl-accordion-content>1</agl-accordion-content></agl-accordion-panel>
                <agl-accordion-panel><agl-accordion-header>Two</agl-accordion-header><agl-accordion-content>2</agl-accordion-content></agl-accordion-panel>
            </agl-accordion>
        `
    })
    class Host {
        value = signal<undefined | null | string | number | string[] | number[]>(undefined);
        multiple = signal(false);
        follows = signal(false);
        off = signal(false);
        icon = signal<string | undefined>(undefined);
        pressed = signal(false);
        events: string[] = [];
        note(name: string, event: AccordionTabOpenEvent) {
            this.events.push(`${name} ${event.index} ${event.originalEvent.type}`);
        }
    }

    let fixture: ComponentFixture<Host>;
    let host: Host;

    const find = <E extends HTMLElement>(selector: string) => fixture.nativeElement.querySelector(selector) as E;
    const header = (words: string) => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role="button"]')).find((el) => el.textContent!.includes(words))!;
    const open = (words: string) => header(words).getAttribute('aria-expanded') === 'true';

    async function key(target: HTMLElement, name: string, init: KeyboardEventInit = {}) {
        const event = new KeyboardEvent('keydown', { key: name, code: name === ' ' ? 'Space' : name, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await fixture.whenStable();
        return event;
    }

    /** What the browser sends for a press of the button: the focus comes before the click. */
    async function press(target: HTMLElement) {
        target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        target.focus();
        target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
        target.click();
        await fixture.whenStable();
    }

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [Host], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(Host);
        host = fixture.componentInstance;
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    it('leaves the keys of a field in a panel to the field', async () => {
        host.value.set('first one');
        await fixture.whenStable();
        for (const name of ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ']) {
            expect((await key(find('input'), name)).defaultPrevented)
                .withContext(name)
                .toBeFalse();
        }
        expect(open('First')).toBeTrue();
    });

    it('says that a panel was opened or closed with a key, as it does for a click', async () => {
        await key(header('Second'), 'Enter');
        await key(header('Second'), ' ');
        await press(header('Third'));
        expect(host.events).toEqual(['open second keydown', 'close second keydown', 'open 3 click']);
    });

    it('opens a panel once for a key held down', async () => {
        await key(header('Second'), 'Enter');
        for (let i = 0; i < 3; i++) expect((await key(header('Second'), 'Enter', { repeat: true })).defaultPrevented).toBeTrue();
        expect(open('Second')).toBeTrue();
        expect(host.events.length).toBe(1);
    });

    it('leaves a key with a modifier to the browser', async () => {
        header('First').focus();
        for (const init of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }, { shiftKey: true }]) {
            expect((await key(header('First'), 'End', init)).defaultPrevented).toBeFalse();
            expect(document.activeElement).toBe(header('First'));
        }
    });

    it('leaves a button in a header to its own work', async () => {
        const button = find('button');

        expect((await key(button, 'Enter')).defaultPrevented)
            .withContext('Enter presses it')
            .toBeFalse();
        await press(button);
        expect(host.pressed()).toBeTrue();
        expect(open('First')).toBeFalse();
        expect(host.events).toEqual([]);
    });

    it('goes from header to header past what stands between the panels, and not into one within another', async () => {
        host.value.set('first one');
        await fixture.whenStable();
        header('First').focus();
        const way: string[] = [];
        for (const name of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End']) {
            await key(document.activeElement as HTMLElement, name);
            way.push(document.activeElement!.textContent!.trim().split(' ')[0]);
        }
        expect(way).toEqual(['Second', 'Third', 'First', 'Third', 'First', 'Third']);

        host.off.set(true);
        await fixture.whenStable();
        header('First').focus();
        await key(header('First'), 'ArrowDown');
        expect(document.activeElement).withContext('past a disabled one').toBe(header('Third'));
    });

    it('opens and closes panels that were given no value, each on its own', async () => {
        const inPlain = () => Array.from(find('#plain').querySelectorAll('[role="button"]')).map((el) => el.getAttribute('aria-expanded'));

        expect(inPlain()).toEqual(['false', 'false']);
        await press(header('One'));
        expect(inPlain()).toEqual(['true', 'false']);
        await press(header('Two'));
        expect(inPlain()).toEqual(['false', 'true']);
        await press(header('Two'));
        expect(inPlain()).toEqual(['false', 'false']);
    });

    it('ties each header to its content, whatever the value', () => {
        const headers = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role="button"]'));

        expect(new Set(headers.map((el) => el.id)).size).toBe(headers.length);
        for (const el of headers) {
            const content = document.getElementById(el.getAttribute('aria-controls')!)!;
            expect(content?.getAttribute('role')).withContext(el.id).toBe('region');
            expect(content.getAttribute('aria-labelledby')).toBe(el.id);
            expect(el.id).not.toMatch(/\s/);
        }
    });

    it('with selectOnFocus opens a panel as its header takes focus, and only opens', async () => {
        host.follows.set(true);
        await fixture.whenStable();

        await press(header('Second'));
        expect(open('Second')).withContext('the click after the focus').toBeTrue();
        header('Second').blur();
        header('Second').focus();
        await fixture.whenStable();
        expect(open('Second')).withContext('focus that comes back').toBeTrue();
        await press(header('Second'));
        expect(open('Second')).withContext('a click on the open one').toBeFalse();
        expect(host.events).toEqual(['open second focus', 'close second click']);
    });

    it('keeps the value it holds when multiple gets one that is not an array', async () => {
        host.multiple.set(true);
        host.value.set('second');
        await fixture.whenStable();
        expect(open('Second')).toBeTrue();
        await press(header('Third'));
        expect(host.value() as unknown).toEqual(['second', 3]);
    });

    it('draws the icon of a closed panel in its own class, and one that changes later', async () => {
        const icons = () => Array.from<Element>(header('Second').querySelectorAll('[class*="toggle-icon"]')).map((el) => el.tagName);

        expect(icons()).toEqual(['svg']);
        host.icon.set('ti ti-plus');
        await fixture.whenStable();
        expect(icons()).toEqual(['SPAN']);
    });

    it('takes a bare attribute as true', () => {
        @Component({ imports: [Accordion], template: '<agl-accordion multiple selectOnFocus />' })
        class Bare {}
        const bare = TestBed.createComponent(Bare);
        bare.detectChanges();
        const made = bare.debugElement.query(By.directive(Accordion)).componentInstance as Accordion;
        expect([made.multiple(), made.selectOnFocus()]).toEqual([true, true]);
    });
});
