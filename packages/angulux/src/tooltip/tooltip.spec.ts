import { ChangeDetectionStrategy, Component, ElementRef, TemplateRef, ViewChild, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { waitUntil } from '../spec-helpers';
import { TooltipOptions } from '@anguless/angulux/api';
import { Tooltip } from './tooltip';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <input
            #inputElement
            aglTooltip="Default tooltip text"
            [tooltipPosition]="tooltipPosition"
            [tooltipEvent]="tooltipEvent"
            [positionStyle]="positionStyle"
            [tooltipStyleClass]="tooltipStyleClass"
            [tooltipZIndex]="tooltipZIndex"
            [escape]="escape"
            [showDelay]="showDelay"
            [hideDelay]="hideDelay"
            [life]="life"
            [positionTop]="positionTop"
            [positionLeft]="positionLeft"
            [autoHide]="autoHide"
            [fitContent]="fitContent"
            [hideOnEscape]="hideOnEscape"
            [tooltipDisabled]="tooltipDisabled"
            [tooltipOptions]="tooltipOptions"
            type="text"
            placeholder="Hover me"
        />
    `
})
class TestBasicTooltipComponent {
    @ViewChild('inputElement', { read: ElementRef }) inputElement!: ElementRef;

    tooltipPosition: 'right' | 'left' | 'top' | 'bottom' = 'right';
    tooltipEvent: 'hover' | 'focus' | 'both' = 'hover';
    positionStyle: string | undefined;
    tooltipStyleClass: string | undefined;
    tooltipZIndex: string | undefined;
    escape = true;
    showDelay: number | undefined;
    hideDelay: number | undefined;
    life: number | undefined;
    positionTop: number | undefined;
    positionLeft: number | undefined;
    autoHide = true;
    fitContent = true;
    hideOnEscape = true;
    tooltipDisabled = false;
    tooltipOptions: TooltipOptions | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <input #templateElement [aglTooltip]="tooltipTemplate" type="text" placeholder="Template tooltip" />
        <ng-template #tooltipTemplate>
            <div class="custom-tooltip">
                <strong>Custom Template</strong>
                <p>This is a custom tooltip template</p>
            </div>
        </ng-template>
    `
})
class TestTemplateTooltipComponent {
    @ViewChild('templateElement', { read: ElementRef }) templateElement!: ElementRef;
    @ViewChild('tooltipTemplate') tooltipTemplate!: TemplateRef<any>;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <button #buttonElement aglTooltip="Button tooltip" [tooltipOptions]="options" type="button">Click me</button> `
})
class TestTooltipOptionsComponent {
    @ViewChild('buttonElement', { read: ElementRef }) buttonElement!: ElementRef;

    options: TooltipOptions = {
        tooltipLabel: 'Options tooltip',
        tooltipPosition: 'top',
        tooltipEvent: 'hover',
        showDelay: 100,
        hideDelay: 50,
        life: 2000,
        tooltipStyleClass: 'custom-options-tooltip'
    };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    selector: 'agl-tooltip-fake-field',
    host: { style: 'display:block;width:400px' },
    template: `<div class="p-component" style="display:inline-block;width:120px;height:20px">field</div>`
})
class FakeComponentHost {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<agl-tooltip-fake-field aglTooltip="Right tip" tooltipPosition="right" [tooltipOptions]="{ appendTo: 'body' }"></agl-tooltip-fake-field>`
})
class TestComponentHostTooltipComponent {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Tooltip],
    template: `<input #inputElement aglTooltip="Name" aria-label="Name" />`
})
class TestDefaultEventTooltipComponent {
    @ViewChild('inputElement') inputElement!: ElementRef;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Tooltip],
    template: `<input #inputElement aglTooltip="Name" aria-label="Name" tooltipEvent="focus" />`
})
class TestFocusEventTooltipComponent {
    @ViewChild('inputElement') inputElement!: ElementRef;
}

/** Makes the element answer :focus-visible as given, so a test decides whether focus came from the keyboard. */
const focusVisible = (el: HTMLElement, visible: boolean) =>
    (spyOn(el, 'matches') as jasmine.Spy<(selector: string) => boolean>).and.callFake((selector: string) => (selector === ':focus-visible' ? visible : Element.prototype.matches.call(el, selector)));

describe('Tooltip', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Tooltip, TestDefaultEventTooltipComponent, TestFocusEventTooltipComponent],
            declarations: [TestBasicTooltipComponent, TestTemplateTooltipComponent, TestTooltipOptionsComponent, FakeComponentHost, TestComponentHostTooltipComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Directive Initialization', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputElement: HTMLElement;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputElement = component.inputElement.nativeElement;
        });

        it('should create the directive', () => {
            expect(tooltipDirective).toBeTruthy();
        });

        it('should have default values', () => {
            expect(tooltipDirective.tooltipPosition).toBe('right');
            expect(tooltipDirective.tooltipEvent).toBe('hover');
            expect(tooltipDirective.escape).toBe(true);
            expect(tooltipDirective.autoHide).toBe(true);
            expect(tooltipDirective.fitContent).toBe(true);
            expect(tooltipDirective.hideOnEscape).toBe(true);
            expect(tooltipDirective.content).toBe('Default tooltip text');
            expect(tooltipDirective.disabled).toBeFalsy();
        });

        it('should accept custom values', async () => {
            component.tooltipPosition = 'top';
            component.tooltipEvent = 'focus';
            component.escape = false;
            component.showDelay = 500;
            component.hideDelay = 300;
            component.life = 2000;
            component.autoHide = false;
            component.tooltipStyleClass = 'custom-tooltip';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.tooltipPosition).toBe('top');
            expect(tooltipDirective.tooltipEvent).toBe('focus');
            expect(tooltipDirective.escape).toBe(false);
            expect(tooltipDirective.showDelay).toBe(500);
            expect(tooltipDirective.hideDelay).toBe(300);
            expect(tooltipDirective.life).toBe(2000);
            expect(tooltipDirective.autoHide).toBe(false);
            expect(tooltipDirective.tooltipStyleClass).toBe('custom-tooltip');
        });

        it('should disable tooltip when disabled is true', async () => {
            component.tooltipDisabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.disabled).toBe(true);
        });
    });

    describe('Right alignment on a component host (#173)', () => {
        it('measures the component root inside an agl-* host, not the host element', async () => {
            const fixture = TestBed.createComponent(TestComponentHostTooltipComponent);
            fixture.detectChanges();
            const hostDebug = fixture.debugElement.query(By.directive(Tooltip));
            const tooltip = hostDebug.injector.get(Tooltip);
            const host = hostDebug.nativeElement as HTMLElement;
            const root = host.firstElementChild as HTMLElement; // the template's component root

            tooltip.activate();
            await waitUntil(() => !!tooltip.container, fixture);
            fixture.detectChanges();

            const container = tooltip.container as HTMLElement;
            expect(container).toBeTruthy();
            const hostLeft = host.getBoundingClientRect().left + window.scrollX;
            const offset = parseFloat(container.style.left) - hostLeft;
            // Next to the 120px root, not past the 400px host.
            expect(Math.round(offset)).toBe(Math.round(root.getBoundingClientRect().width));
            expect(offset).toBeLessThan(host.getBoundingClientRect().width);
            tooltip.deactivate();
        });
    });

    describe('Tooltip Display and Hide Behavior', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should show tooltip on activation', () => {
            spyOn(tooltipDirective, 'show').and.callThrough();

            tooltipDirective.activate();

            expect(tooltipDirective.show).toHaveBeenCalled();
            expect(tooltipDirective.active).toBe(true);
        });

        it('should hide tooltip on deactivation', () => {
            spyOn(tooltipDirective, 'hide').and.callThrough();

            tooltipDirective.activate();
            tooltipDirective.deactivate();

            expect(tooltipDirective.hide).toHaveBeenCalled();
            expect(tooltipDirective.active).toBe(false);
        });

        it('should not show tooltip when disabled', async () => {
            component.tooltipDisabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            expect(tooltipDirective.container).toBeFalsy();
        });

        it('should not show tooltip when content is empty', async () => {
            tooltipDirective.setOption({ tooltipLabel: '' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            expect(tooltipDirective.container).toBeFalsy();
        });
    });

    describe('Event Handling', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputElement: HTMLElement;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputElement = component.inputElement.nativeElement;
        });

        it('should activate on mouse enter for hover event', () => {
            spyOn(tooltipDirective, 'activate');

            tooltipDirective.onMouseEnter(new MouseEvent('mouseenter'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should deactivate on mouse leave for hover event', () => {
            spyOn(tooltipDirective, 'deactivate');

            tooltipDirective.onMouseLeave(new MouseEvent('mouseleave') as any);

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should activate on focus for focus event', () => {
            spyOn(tooltipDirective, 'activate');

            tooltipDirective.onFocus(new FocusEvent('focus'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should deactivate on blur for focus event', () => {
            spyOn(tooltipDirective, 'deactivate');

            tooltipDirective.onBlur(new FocusEvent('blur'));

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should deactivate on input click', () => {
            spyOn(tooltipDirective, 'deactivate');

            tooltipDirective.onInputClick(new MouseEvent('click'));

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });
    });

    describe('Positioning', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should get option values correctly', () => {
            tooltipDirective.setOption({ tooltipPosition: 'top' });
            tooltipDirective.setOption({ showDelay: 500 });

            expect(tooltipDirective.getOption('tooltipPosition')).toBe('top');
            expect(tooltipDirective.getOption('showDelay')).toBe(500);
        });

        it('should handle position changes', async () => {
            component.tooltipPosition = 'left';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.tooltipPosition).toBe('left');
        });

        it('should handle out of bounds check', () => {
            // Create a mock container for bounds testing
            const mockContainer = document.createElement('div');
            mockContainer.getBoundingClientRect = () =>
                ({
                    top: -100,
                    left: -100,
                    width: 200,
                    height: 50,
                    right: 100,
                    bottom: -50
                }) as any;

            tooltipDirective.container = mockContainer;

            expect(tooltipDirective.isOutOfBounds()).toBe(true);
        });
    });

    describe('Delay and Life Timeout', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should show tooltip after show delay', async () => {
            tooltipDirective.setOption({ showDelay: 500 });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            spyOn(tooltipDirective, 'show');

            // A mock clock, so "not yet at 499 ms, shown at 500 ms" is exact on any machine.
            jasmine.clock().install();
            try {
                tooltipDirective.activate();
                jasmine.clock().tick(499);
                expect(tooltipDirective.show).not.toHaveBeenCalled();

                jasmine.clock().tick(1);
                expect(tooltipDirective.show).toHaveBeenCalled();
            } finally {
                jasmine.clock().uninstall();
            }
        });

        it('should hide tooltip after hide delay', async () => {
            tooltipDirective.setOption({ hideDelay: 300 });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();

            spyOn(tooltipDirective, 'hide');

            jasmine.clock().install();
            try {
                tooltipDirective.deactivate();
                jasmine.clock().tick(299);
                expect(tooltipDirective.hide).not.toHaveBeenCalled();

                jasmine.clock().tick(1);
                expect(tooltipDirective.hide).toHaveBeenCalled();
            } finally {
                jasmine.clock().uninstall();
            }
        });

        it('should clear timeouts correctly', () => {
            tooltipDirective.showTimeout = setTimeout(() => {}, 1000);
            tooltipDirective.hideTimeout = setTimeout(() => {}, 1000);

            tooltipDirective.clearTimeouts();

            expect(tooltipDirective.showTimeout).toBeNull();
            expect(tooltipDirective.hideTimeout).toBeNull();
        });
    });

    // With hover alone as the default, a keyboard user never saw a tooltip (WCAG 2.1.1).
    describe('The default event', () => {
        it('shows the tooltip on keyboard focus as well as on hover, and hides it on blur', () => {
            const fixture = TestBed.createComponent(TestDefaultEventTooltipComponent);
            fixture.detectChanges();
            const tooltip = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
            const input = fixture.componentInstance.inputElement.nativeElement as HTMLInputElement;

            expect(tooltip.tooltipEvent).toBe('both');
            spyOn(tooltip, 'activate');
            spyOn(tooltip, 'deactivate');
            focusVisible(input, true);

            input.dispatchEvent(new FocusEvent('focus'));
            expect(tooltip.activate).toHaveBeenCalledTimes(1);
            input.dispatchEvent(new FocusEvent('blur'));
            expect(tooltip.deactivate).toHaveBeenCalledTimes(1);

            input.dispatchEvent(new MouseEvent('mouseenter'));
            expect(tooltip.activate).toHaveBeenCalledTimes(2);
        });

        // A dialog or overlay that focuses a control as it opens, after a mouse click: not keyboard
        // focus, so the control's tooltip stays away from a mouse user who never asked for it.
        it('does not show it for focus that did not come from the keyboard', () => {
            const fixture = TestBed.createComponent(TestDefaultEventTooltipComponent);
            fixture.detectChanges();
            const tooltip = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
            const input = fixture.componentInstance.inputElement.nativeElement as HTMLInputElement;
            spyOn(tooltip, 'activate');
            focusVisible(input, false);

            input.dispatchEvent(new FocusEvent('focus'));
            expect(tooltip.activate).not.toHaveBeenCalled();
        });

        it("still shows it on any focus when the app chose 'focus'", () => {
            const fixture = TestBed.createComponent(TestFocusEventTooltipComponent);
            fixture.detectChanges();
            const tooltip = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
            const input = fixture.componentInstance.inputElement.nativeElement as HTMLInputElement;
            spyOn(tooltip, 'activate');
            focusVisible(input, false);

            input.dispatchEvent(new FocusEvent('focus'));
            expect(tooltip.activate).toHaveBeenCalledTimes(1);
        });
    });

    describe('Accessibility and Keyboard Navigation', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle escape key when hideOnEscape is true', async () => {
            spyOn(tooltipDirective, 'deactivate');
            tooltipDirective.setOption({ hideOnEscape: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Simulate document escape listener setup
            tooltipDirective.activate();

            expect(tooltipDirective.deactivate).not.toHaveBeenCalled();
        });

        it('should find correct target element', () => {
            const mockElement = document.createElement('div');
            mockElement.classList.add('p-inputwrapper');
            const input = document.createElement('input');
            mockElement.appendChild(input);

            const target = tooltipDirective.getTarget(mockElement);
            expect(target!.tagName.toLowerCase()).toBe('input');
        });

        it('should return element itself if not p-inputwrapper', () => {
            const mockElement = document.createElement('button');

            const target = tooltipDirective.getTarget(mockElement);
            expect(target).toBe(mockElement);
        });
    });

    describe('Styling and Custom Options', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle autoHide option correctly', async () => {
            tooltipDirective.setOption({ autoHide: false });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(tooltipDirective.isAutoHide()).toBe(false);

            tooltipDirective.setOption({ autoHide: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            expect(tooltipDirective.isAutoHide()).toBe(true);
        });

        it('should update text content correctly', async () => {
            tooltipDirective.tooltipText = document.createElement('div');
            tooltipDirective.setOption({ escape: true });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.setOption({ tooltipLabel: '<b>Test content</b>' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.updateText();

            // The outcome, not the DOM call that produced it: escaped content is text. It is set with
            // textContent since 2026-11-17, because an innerHTML write needs TrustedHTML under
            // require-trusted-types-for (upstream 22.1.5).
            expect(tooltipDirective.tooltipText.textContent).toBe('<b>Test content</b>');
            expect(tooltipDirective.tooltipText.querySelector('b')).toBeNull();
        });

        it('should handle HTML content when escape is false', async () => {
            tooltipDirective.tooltipText = document.createElement('div');
            tooltipDirective.setOption({ escape: false });
            tooltipDirective.setOption({ tooltipLabel: '<strong>Bold</strong>' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.updateText();

            expect(tooltipDirective.tooltipText.innerHTML).toBe('<strong>Bold</strong>');
        });
    });

    describe('Template Content', () => {
        let fixture: ComponentFixture<TestTemplateTooltipComponent>;
        let component: TestTemplateTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestTemplateTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should handle template content', () => {
            expect(tooltipDirective.content).toEqual(component.tooltipTemplate);
        });
    });

    describe('Tooltip Options', () => {
        let fixture: ComponentFixture<TestTooltipOptionsComponent>;
        let component: TestTooltipOptionsComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestTooltipOptionsComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should apply tooltip options configuration', () => {
            expect(tooltipDirective.getOption('tooltipLabel')).toBe('Options tooltip');
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('top');
            expect(tooltipDirective.getOption('showDelay')).toBe(100);
            expect(tooltipDirective.getOption('hideDelay')).toBe(50);
            expect(tooltipDirective.getOption('life')).toBe(2000);
            expect(tooltipDirective.getOption('tooltipStyleClass')).toBe('custom-options-tooltip');
        });

        it('should update options when tooltipOptions changes', async () => {
            component.options = {
                ...component.options,
                tooltipLabel: 'Updated tooltip',
                tooltipPosition: 'bottom'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.getOption('tooltipLabel')).toBe('Updated tooltip');
            expect(tooltipDirective.getOption('tooltipPosition')).toBe('bottom');
        });
    });

    describe('Edge Cases and Cleanup', () => {
        let fixture: ComponentFixture<TestBasicTooltipComponent>;
        let component: TestBasicTooltipComponent;
        let tooltipDirective: Tooltip;

        beforeEach(() => {
            fixture = TestBed.createComponent(TestBasicTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
        });

        it('should prevent multiple activations during interaction', () => {
            spyOn(tooltipDirective, 'show');

            tooltipDirective.activate();
            tooltipDirective.activate(); // Second activation should be ignored

            expect(tooltipDirective.show).toHaveBeenCalledTimes(1);
        });

        it('should handle container removal safely', () => {
            expect(() => {
                tooltipDirective.remove();
            }).not.toThrow();
        });

        it('should handle window resize events', () => {
            spyOn(tooltipDirective, 'hide');

            tooltipDirective.onWindowResize(new Event('resize'));

            expect(tooltipDirective.hide).toHaveBeenCalled();
        });

        it('should unbind all event listeners on destroy', () => {
            spyOn(tooltipDirective, 'unbindEvents');

            tooltipDirective.ngOnDestroy();

            expect(tooltipDirective.unbindEvents).toHaveBeenCalled();
        });

        it('should clear all timeouts on destroy', () => {
            tooltipDirective.showTimeout = setTimeout(() => {}, 500);

            spyOn(tooltipDirective, 'clearTimeouts').and.callThrough();
            tooltipDirective.ngOnDestroy();

            expect(tooltipDirective.clearTimeouts).toHaveBeenCalled();
        });

        it('should handle mouseenter without existing container', () => {
            spyOn(tooltipDirective, 'activate');

            tooltipDirective.container = null as any;
            tooltipDirective.showTimeout = null as any;

            tooltipDirective.onMouseEnter(new MouseEvent('mouseenter'));

            expect(tooltipDirective.activate).toHaveBeenCalled();
        });

        it('should handle mouseleave with non-autoHide tooltip', () => {
            spyOn(tooltipDirective, 'deactivate');

            const mouseLeaveEvent = new MouseEvent('mouseleave', {
                relatedTarget: document.createElement('div')
            });

            tooltipDirective.onMouseLeave(mouseLeaveEvent as any);

            expect(tooltipDirective.deactivate).toHaveBeenCalled();
        });

        it('should handle options updates correctly', async () => {
            const initialOptions = { ...tooltipDirective._tooltipOptions };

            tooltipDirective.setOption({ tooltipLabel: 'New label' });
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(tooltipDirective.getOption('tooltipLabel')).toBe('New label');
            expect(tooltipDirective._tooltipOptions).not.toEqual(initialOptions);
        });
    });

    describe('PassThrough', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: false,
            template: ` <input #inputElement aglTooltip="PT Test Tooltip" [pt]="pt" type="text" /> `
        })
        class TestPTTooltipComponent {
            @ViewChild('inputElement', { read: ElementRef }) inputElement!: ElementRef;
            testValue = false;
            pt: any = {};
        }

        let fixture: ComponentFixture<TestPTTooltipComponent>;
        let component: TestPTTooltipComponent;
        let tooltipDirective: Tooltip;
        let inputEl: HTMLElement;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [Tooltip],
                declarations: [TestPTTooltipComponent],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestPTTooltipComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();

            const debugElement = fixture.debugElement.query(By.directive(Tooltip));
            tooltipDirective = debugElement.injector.get(Tooltip);
            inputEl = component.inputElement.nativeElement;
        });

        // Case 1: Simple string classes
        it('should apply simple string classes via PT', async () => {
            component.pt = {
                root: 'ROOT_CLASS'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            expect(tooltipContainer?.classList.contains('ROOT_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        it('should apply PT classes to dynamically created elements', async () => {
            component.pt = {
                root: 'ROOT_CLASS',
                arrow: 'ARROW_CLASS',
                text: 'TEXT_CLASS'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            const tooltipArrow = document.querySelector('.p-tooltip-arrow');
            const tooltipText = document.querySelector('.p-tooltip-text');

            expect(tooltipContainer?.classList.contains('ROOT_CLASS')).toBeTruthy();
            expect(tooltipArrow?.classList.contains('ARROW_CLASS')).toBeTruthy();
            expect(tooltipText?.classList.contains('TEXT_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Case 2: Objects with class, style, data attributes
        it('should apply PT object attributes', async () => {
            component.pt = {
                root: {
                    class: 'PT_ROOT_CLASS',
                    style: { 'background-color': 'yellow' },
                    'data-test-id': 'host-test',
                    'aria-label': 'Host Aria Label'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;

            expect(tooltipContainer?.classList.contains('PT_ROOT_CLASS')).toBeTruthy();
            expect(tooltipContainer?.style.backgroundColor).toBe('yellow');
            expect(tooltipContainer?.getAttribute('data-test-id')).toBe('host-test');
            expect(tooltipContainer?.getAttribute('aria-label')).toBe('Host Aria Label');

            tooltipDirective.deactivate();
        });

        it('should apply PT object to dynamic elements', async () => {
            component.pt = {
                root: {
                    class: 'ROOT_PT_CLASS',
                    style: { border: '2px solid blue' },
                    'data-root-id': 'root-test'
                },
                text: {
                    class: 'TEXT_PT_CLASS',
                    'aria-label': 'Tooltip Text'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;
            const tooltipText = document.querySelector('.p-tooltip-text') as HTMLElement;

            expect(tooltipContainer?.classList.contains('ROOT_PT_CLASS')).toBeTruthy();
            expect(tooltipContainer?.style.border).toBe('2px solid blue');
            expect(tooltipContainer?.getAttribute('data-root-id')).toBe('root-test');
            expect(tooltipText?.classList.contains('TEXT_PT_CLASS')).toBeTruthy();
            expect(tooltipText?.getAttribute('aria-label')).toBe('Tooltip Text');

            tooltipDirective.deactivate();
        });

        // Case 3: Mixed object and string values
        it('should handle mixed PT values', async () => {
            component.pt = {
                root: 'SIMPLE_ROOT_CLASS',
                arrow: {
                    class: 'OBJECT_ARROW_CLASS'
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip');
            const tooltipArrow = document.querySelector('.p-tooltip-arrow');

            expect(tooltipContainer?.classList.contains('SIMPLE_ROOT_CLASS')).toBeTruthy();
            expect(tooltipArrow?.classList.contains('OBJECT_ARROW_CLASS')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Case 5: Event binding
        it('should handle PT event bindings', async () => {
            let clicked = false;
            component.pt = {
                root: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            tooltipDirective.activate();
            await fixture.whenStable();

            const tooltipContainer = document.querySelector('.p-tooltip') as HTMLElement;
            tooltipContainer.click();
            expect(clicked).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Additional test: PT on all tooltip sections
        it('should apply PT to all tooltip sections', async () => {
            component.pt = {
                root: 'ROOT_PT',
                arrow: 'ARROW_PT',
                text: 'TEXT_PT'
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await fixture.whenStable();

            tooltipDirective.activate();
            await fixture.whenStable();

            const container = document.querySelector('.p-tooltip');
            const arrow = document.querySelector('.p-tooltip-arrow');
            const text = document.querySelector('.p-tooltip-text');

            expect(container?.classList.contains('ROOT_PT')).toBeTruthy();
            expect(arrow?.classList.contains('ARROW_PT')).toBeTruthy();
            expect(text?.classList.contains('TEXT_PT')).toBeTruthy();

            tooltipDirective.deactivate();
        });

        // Test PT attribute removal
        it('should remove attributes when PT value is null', async () => {
            const container = document.querySelector('.p-tooltip');
            component.pt = {
                root: {
                    'data-test': null
                }
            };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
            await fixture.whenStable();

            expect(container?.hasAttribute('data-test')).toBeFalsy();
        });
    });
});

@Component({
    imports: [Tooltip],
    template: `
        <button id="th-a" type="button" [aglTooltip]="tipA" [autoHide]="false" tooltipEvent="hover">Shipping</button>
        <button id="th-a-after" type="button">After shipping</button>
        <ng-template #tipA>
            <a id="th-a-link" href="#th-a">Rates</a>
            <span hidden><a id="th-a-more" href="#th-a">More rates</a></span>
        </ng-template>

        <button id="th-b" type="button" [aglTooltip]="tipB" [autoHide]="false" tooltipEvent="hover">Returns</button>
        <ng-template #tipB>
            <span hidden><a id="th-b-gone" href="#th-b">Old policy</a></span>
            <a id="th-b-link" href="#th-b">Policy</a>
        </ng-template>

        <button id="th-c" type="button" [aglTooltip]="tipC" [autoHide]="false" tooltipEvent="hover">Warranty</button>
        <div hidden><button id="th-c-gone" type="button">Hidden extra</button></div>
        <button id="th-c-after" type="button">After warranty</button>
        <ng-template #tipC>
            <a id="th-c-link" href="#th-c">Warranty</a>
        </ng-template>
    `
})
class HiddenWrapperTooltipHost {}

// A persistent tooltip moves focus among its links, and on to the control after its target, as the
// helper of the utils package found them, and it counted a control inside a hidden wrapper: focus went
// to an element that cannot take it.
describe('Tooltip: Tab in a persistent tooltip, past controls inside a hidden wrapper', () => {
    let fixture: ComponentFixture<HiddenWrapperTooltipHost>;
    const byId = (id: string) => document.getElementById(id) as HTMLElement;
    const tab = (id: string) => {
        const event = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', bubbles: true, cancelable: true });
        byId(id).focus();
        byId(id).dispatchEvent(event);
        return event;
    };
    const show = (index: number, target: string, inside: string) => {
        byId(target).focus();
        (fixture.debugElement.queryAll(By.directive(Tooltip))[index].injector.get(Tooltip) as Tooltip).show();
        expect(byId(inside)).withContext('the tooltip is shown').not.toBeNull();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [HiddenWrapperTooltipHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(HiddenWrapperTooltipHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('Tab from the target goes to its first shown link when a hidden one comes first', () => {
        show(1, 'th-b', 'th-b-link');
        tab('th-b');

        expect(document.activeElement?.id).toBe('th-b-link');
    });

    it('Tab past its last shown link goes on to the control after the target', () => {
        show(0, 'th-a', 'th-a-link');
        const event = tab('th-a-link');

        expect(event.defaultPrevented).toBeTrue();
        expect(document.activeElement?.id).toBe('th-a-after');
    });

    it('Tab past its last link passes over a hidden control after the target', () => {
        show(2, 'th-c', 'th-c-link');
        tab('th-c-link');

        expect(document.activeElement?.id).toBe('th-c-after');
    });
});

@Component({
    imports: [Tooltip],
    template: `<button id="hv-save" type="button" aglTooltip="Save the draft" tooltipPosition="bottom">Save</button>`
})
class HoverableTooltipHost {}

// A tooltip closed as the pointer moved onto it, so its text could not be read at leisure (WCAG 1.4.13
// Content on Hover or Focus): autoHide was true unless the app set it to false.
describe('Tooltip: the pointer can move onto a tooltip', () => {
    let fixture: ComponentFixture<HoverableTooltipHost>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [HoverableTooltipHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(HoverableTooltipHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('keeps a tooltip open while the pointer is over it, and closes it when the pointer leaves it', async () => {
        const button = document.getElementById('hv-save') as HTMLElement;
        const tooltip = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);
        button.dispatchEvent(new MouseEvent('mouseenter'));
        await waitUntil(() => !!tooltip.container, fixture);
        const container = tooltip.container as HTMLElement;

        expect(container.style.pointerEvents).withContext('the tooltip takes the pointer').not.toBe('none');
        button.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: container }));
        expect(tooltip.active).withContext('the pointer moved onto the tooltip').toBeTrue();

        container.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: document.body }));
        expect(tooltip.active).withContext('the pointer left the tooltip').toBeFalse();
    });
});

@Component({
    imports: [Tooltip],
    template: `<span id="fx-host" aglTooltip="Up" tooltipPosition="left"><button id="fx-button" type="button" style="position: fixed; right: 20px; bottom: 20px; width: 40px; height: 40px">Up</button></span>`
})
class FixedTooltipHost {}

describe('Tooltip on a host that takes no room itself', () => {
    it('stands beside what is in the host', async () => {
        await TestBed.configureTestingModule({ imports: [FixedTooltipHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(FixedTooltipHost);

        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        const tooltip = fixture.debugElement.query(By.directive(Tooltip)).injector.get(Tooltip);

        document.getElementById('fx-host')!.dispatchEvent(new MouseEvent('mouseenter'));
        await waitUntil(() => !!tooltip.container, fixture);
        const [words, button] = [(tooltip.container as HTMLElement).getBoundingClientRect(), document.getElementById('fx-button')!.getBoundingClientRect()];

        expect(Math.abs(button.left - words.right)).toBeLessThanOrEqual(1);
        expect(Math.abs(words.top + words.height / 2 - button.top - 20)).toBeLessThanOrEqual(1);
        fixture.destroy();
    });
});
