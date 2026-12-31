import { ChangeDetectionStrategy, Component, DebugElement, Input, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { StepperPassThrough } from '@anguless/angulux/types/stepper';
import { Step, StepItem, StepList, StepPanel, StepPanels, Stepper } from './stepper';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Stepper, StepList, StepPanels, StepPanel, Step],
    template: `
        <agl-stepper [(value)]="value" [linear]="linear" [transitionOptions]="transitionOptions">
            <agl-step-list>
                <agl-step [value]="1">Step 1</agl-step>
                <agl-step [value]="2">Step 2</agl-step>
                <agl-step [value]="3" [disabled]="step3Disabled">Step 3</agl-step>
            </agl-step-list>
            <agl-step-panels>
                <agl-step-panel [value]="1">
                    <div class="panel-content-1">Content for Step 1</div>
                </agl-step-panel>
                <agl-step-panel [value]="2">
                    <div class="panel-content-2">Content for Step 2</div>
                </agl-step-panel>
                <agl-step-panel [value]="3">
                    <div class="panel-content-3">Content for Step 3</div>
                </agl-step-panel>
            </agl-step-panels>
        </agl-stepper>
    `
})
class TestStepperComponent {
    value: number | undefined = 1;
    linear = false;
    transitionOptions = '400ms cubic-bezier(0.86, 0, 0.07, 1)';
    step3Disabled = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Stepper, StepPanel, StepItem, Step],
    template: `
        <agl-stepper [value]="1">
            <agl-step-item [value]="1">
                <agl-step [value]="1">Vertical Step 1</agl-step>
                <agl-step-panel [value]="1">
                    <div class="vertical-content-1">Vertical Content 1</div>
                </agl-step-panel>
            </agl-step-item>
            <agl-step-item [value]="2">
                <agl-step [value]="2">Vertical Step 2</agl-step>
                <agl-step-panel [value]="2">
                    <div class="vertical-content-2">Vertical Content 2</div>
                </agl-step-panel>
            </agl-step-item>
        </agl-stepper>
    `
})
class TestVerticalStepperComponent {
    value = 1;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Stepper, StepList, StepPanels, StepPanel, Step],
    template: `
        <agl-stepper [(value)]="value">
            <agl-step-list>
                <agl-step [value]="1">
                    <ng-template #content let-activateCallback="activateCallback" let-value="value" let-active="active">
                        <button type="button" class="custom-step" (click)="activateCallback()">Custom Step {{ value }} - {{ active ? 'Active' : 'Inactive' }}</button>
                    </ng-template>
                </agl-step>
                <agl-step [value]="2">Regular Step 2</agl-step>
            </agl-step-list>
            <agl-step-panels>
                <agl-step-panel [value]="1">
                    <ng-template #content let-activateCallback="activateCallback" let-value="value" let-active="active">
                        <div class="custom-panel">
                            Custom Panel {{ value }}
                            <button type="button" (click)="activateCallback(2)">Next</button>
                        </div>
                    </ng-template>
                </agl-step-panel>
                <agl-step-panel [value]="2">
                    <div class="regular-panel">Regular Panel Content</div>
                </agl-step-panel>
            </agl-step-panels>
        </agl-stepper>
    `
})
class TestTemplateStepperComponent {
    value = 1;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Stepper, StepList, StepPanels, StepPanel, Step],
    template: `
        <agl-stepper [value]="1" [pt]="pt">
            <agl-step-list>
                <agl-step [value]="1">PT Test Step 1</agl-step>
                <agl-step [value]="2">PT Test Step 2</agl-step>
            </agl-step-list>
            <agl-step-panels>
                <agl-step-panel [value]="1">
                    <div>PT Test Panel 1</div>
                </agl-step-panel>
                <agl-step-panel [value]="2">
                    <div>PT Test Panel 2</div>
                </agl-step-panel>
            </agl-step-panels>
        </agl-stepper>
    `
})
class TestPTStepperComponent {
    @Input() pt: StepperPassThrough<Stepper>;
}

/** Steppers the way applications write them: what the tests of upstream had no example of. */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Stepper, StepList, StepPanels, StepPanel, StepItem, Step],
    template: `
        <agl-stepper id="row" [(value)]="value" [linear]="linear()">
            <agl-step-list>
                <agl-step [value]="1">
                    <ng-template #content let-activateCallback="activateCallback" let-disabled="disabled">
                        <button type="button" class="own" [disabled]="lock() && disabled" (click)="activateCallback()">Cart</button>
                    </ng-template>
                </agl-step>
                <agl-step [value]="2">Address</agl-step>
                <agl-step [value]="3">No panel</agl-step>
            </agl-step-list>
            <agl-step-panels>
                <agl-step-panel [value]="1"><input class="first" /></agl-step-panel>
                <agl-step-panel [value]="2">
                    <ng-template #content let-activateCallback="activateCallback"><button type="button" class="back" (click)="activateCallback(1)">Back</button></ng-template>
                </agl-step-panel>
            </agl-step-panels>
        </agl-stepper>
        <button type="button" class="outside" (click)="value.set(2)">Next</button>

        <agl-stepper id="down" [(value)]="down">
            @for (name of names(); track name) {
                <agl-step-item [value]="$index + 1">
                    <agl-step>{{ name }}</agl-step>
                    @if (name !== 'Alone') {
                        <agl-step-panel>
                            <p>{{ name }}</p>
                            @if ($first) {
                                <agl-stepper id="inner" [value]="1">
                                    <agl-step-list><agl-step [value]="1">Inside</agl-step><agl-step [value]="2">Inside too</agl-step></agl-step-list>
                                    <agl-step-panels><agl-step-panel [value]="1">In the panel</agl-step-panel></agl-step-panels>
                                </agl-stepper>
                            }
                        </agl-step-panel>
                    }
                </agl-step-item>
            }
        </agl-stepper>
    `
})
class TestStepsInUse {
    value = signal<number | undefined>(1);
    linear = signal(false);
    lock = signal(true);
    down = signal<number | undefined>(1);
    names = signal(['Company', 'People']);
}

describe('Stepper', () => {
    let fixture: ComponentFixture<TestStepperComponent>;
    let component: TestStepperComponent;
    let stepperEl: DebugElement;
    let stepper: Stepper;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TestStepperComponent, TestVerticalStepperComponent, TestTemplateStepperComponent, TestPTStepperComponent, TestStepsInUse],
            providers: [provideZonelessChangeDetection()]
        });

        fixture = TestBed.createComponent(TestStepperComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        stepperEl = fixture.debugElement.query(By.directive(Stepper));
        stepper = stepperEl.componentInstance;
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(stepper).toBeTruthy();
        });

        it('should have default values', () => {
            const fixture = TestBed.createComponent(Stepper);
            const stepperInstance = fixture.componentInstance;

            expect(stepperInstance.value()).toBeUndefined();
            expect(stepperInstance.linear()).toBe(false);
            expect(stepperInstance.transitionOptions()).toBe('400ms cubic-bezier(0.86, 0, 0.07, 1)');
        });

        it('should accept custom values', async () => {
            component.value = 2;
            component.linear = true;
            component.transitionOptions = '500ms ease-in-out';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.value()).toBe(2);
            expect(stepper.linear()).toBe(true);
            expect(stepper.transitionOptions()).toBe('500ms ease-in-out');
        });

        it('should generate unique ID', () => {
            expect(stepper.id()).toBeTruthy();
            expect(stepper.id()).toContain('pn_id_');
        });
    });

    describe('Step List Rendering', () => {
        it('should render step list', () => {
            const stepList = fixture.debugElement.query(By.css('agl-step-list'));
            expect(stepList).toBeTruthy();
        });

        it('should render all steps', () => {
            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            expect(steps.length).toBe(3);
        });

        it('should render step content', () => {
            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            expect(steps[0].nativeElement.textContent).toContain('Step 1');
            expect(steps[1].nativeElement.textContent).toContain('Step 2');
            expect(steps[2].nativeElement.textContent).toContain('Step 3');
        });

        it('should render step numbers', () => {
            const stepNumbers = fixture.debugElement.queryAll(By.css('span.p-step-number'));
            expect(stepNumbers.length).toBe(3);
        });

        it('should render step separators', () => {
            const separators = fixture.debugElement.queryAll(By.css('agl-stepper-separator'));
            // Each step can have separators, so count varies based on layout
            expect(separators.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('Step Panel Rendering', () => {
        it('should render step panels', () => {
            const stepPanels = fixture.debugElement.query(By.css('agl-step-panels'));
            expect(stepPanels).toBeTruthy();
        });

        it('should render all step panels', () => {
            const panels = fixture.debugElement.queryAll(By.css('agl-step-panel'));
            expect(panels.length).toBe(3);
        });

        it('should render active panel content', async () => {
            component.value = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Check that step panel is active
            const stepPanels = fixture.debugElement.queryAll(By.directive(StepPanel));
            const panel1Instance = stepPanels[0].componentInstance;
            expect(panel1Instance.active()).toBe(true);
        });

        it('should switch panel content on value change', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            // Check that correct panel is active
            const stepPanels = fixture.debugElement.queryAll(By.directive(StepPanel));
            const panel2Instance = stepPanels[1].componentInstance;
            expect(panel2Instance.active()).toBe(true);
            expect(panel2Instance.value()).toBe(2);
        });
    });

    describe('Step Navigation', () => {
        it('should activate step on click', () => {
            const step2Button = fixture.debugElement.queryAll(By.css('agl-step button'))[1];

            step2Button.nativeElement.click();
            fixture.detectChanges();

            expect(component.value).toBe(2);
        });

        it('should update active step state', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            expect(steps[1].nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(steps[0].nativeElement.getAttribute('data-p-active')).toBe('false');
        });

        it('should handle programmatic value update', async () => {
            stepper.updateValue(3);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(component.value).toBe(3);
        });

        it('should check if step is active', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.isStepActive(2)).toBe(true);
            expect(stepper.isStepActive(1)).toBe(false);
        });
    });

    describe('Linear Navigation', () => {
        beforeEach(async () => {
            component.linear = true;
            component.value = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();
        });

        it('should disable non-active steps in linear mode', () => {
            const stepButtons = fixture.debugElement.queryAll(By.css('agl-step button'));
            const steps = fixture.debugElement.queryAll(By.directive(Step));

            // In linear mode, non-active steps should be disabled
            const step2Instance = steps[1].componentInstance;
            const step3Instance = steps[2].componentInstance;

            expect(step2Instance.isStepDisabled()).toBe(true);
            expect(step3Instance.isStepDisabled()).toBe(true);
        });

        it('should enable active step', () => {
            const steps = fixture.debugElement.queryAll(By.directive(Step));
            const step1Instance = steps[0].componentInstance;

            expect(step1Instance.isStepDisabled()).toBe(false);
        });
    });

    describe('Disabled Steps', () => {
        it('should disable specific steps', async () => {
            component.step3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const step3Button = fixture.debugElement.queryAll(By.css('agl-step button'))[2];
            expect(step3Button.nativeElement.disabled).toBe(true);
        });

        it('should not activate disabled steps', async () => {
            component.step3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const step3Button = fixture.debugElement.queryAll(By.css('agl-step button'))[2];
            step3Button.nativeElement.click();
            fixture.detectChanges();

            expect(component.value).not.toBe(3);
        });

        it('should set correct data attributes for disabled steps', async () => {
            component.step3Disabled = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const step3 = fixture.debugElement.queryAll(By.css('agl-step'))[2];
            expect(step3.nativeElement.getAttribute('data-p-disabled')).toBe('true');
        });
    });

    describe('Vertical Stepper', () => {
        let verticalFixture: ComponentFixture<TestVerticalStepperComponent>;
        let verticalComponent: TestVerticalStepperComponent;

        beforeEach(() => {
            verticalFixture = TestBed.createComponent(TestVerticalStepperComponent);
            verticalComponent = verticalFixture.componentInstance;
            verticalFixture.detectChanges();
        });

        it('should render vertical step items', () => {
            const stepItems = verticalFixture.debugElement.queryAll(By.css('agl-step-item'));
            expect(stepItems.length).toBe(2);
        });

        it('should render vertical content', () => {
            // In vertical layout, step panels are visible based on their visibility logic
            const stepPanels = verticalFixture.debugElement.queryAll(By.directive(StepPanel));
            expect(stepPanels.length).toBeGreaterThan(0);

            // Check if content is accessible through step panel instance
            const panel1Instance = stepPanels[0].componentInstance;
            expect(panel1Instance.value()).toBe(1);
        });

        it('should show separators in vertical layout', () => {
            const separators = verticalFixture.debugElement.queryAll(By.css('agl-stepper-separator'));
            expect(separators.length).toBeGreaterThan(0);
        });
    });

    describe('Templates', () => {
        let templateFixture: ComponentFixture<TestTemplateStepperComponent>;
        let templateComponent: TestTemplateStepperComponent;

        beforeEach(() => {
            templateFixture = TestBed.createComponent(TestTemplateStepperComponent);
            templateComponent = templateFixture.componentInstance;
            templateFixture.detectChanges();
        });

        it('should render custom step template', () => {
            const customStep = templateFixture.debugElement.query(By.css('.custom-step'));
            expect(customStep).toBeTruthy();
            expect(customStep.nativeElement.textContent).toContain('Custom Step 1');
        });

        it('should render custom panel template', () => {
            const customPanel = templateFixture.debugElement.query(By.css('.custom-panel'));
            expect(customPanel).toBeTruthy();
            expect(customPanel.nativeElement.textContent).toContain('Custom Panel 1');
        });

        it('should provide correct template context', () => {
            expect(templateFixture.nativeElement.querySelector('.custom-step').textContent).toBe('Custom Step 1 - Active');
        });

        it('should handle template callback functions', async () => {
            templateFixture.nativeElement.querySelector('.custom-panel button').click();
            await templateFixture.whenStable();

            expect(templateComponent.value).toBe(2);
            expect(templateFixture.nativeElement.querySelector('.custom-step').textContent).toBe('Custom Step 1 - Inactive');

            templateFixture.nativeElement.querySelector('.custom-step').click();
            await templateFixture.whenStable();
            expect(templateComponent.value).toBe(1);
        });
    });

    describe('Accessibility', () => {
        it('should have correct ARIA roles', () => {
            const role = (selector: string) => fixture.debugElement.queryAll(By.css(selector)).map((element) => element.nativeElement.getAttribute('role'));

            expect(role('agl-stepper')).toEqual(['group']);
            expect(role('agl-step-list')).toEqual(['list']);
            expect(role('agl-step')).toEqual(['listitem', 'listitem', 'listitem']);
            expect(role('agl-step button')).toEqual([null, null, null]);
            expect(role('agl-step-panel')).withContext('a closed panel is empty, and not a place to go to').toEqual(['region', null, null]);
        });

        it('should have correct ARIA attributes', () => {
            const buttons = fixture.debugElement.queryAll(By.css('agl-step button')).map((element) => element.nativeElement as HTMLElement);
            const panels = fixture.debugElement.queryAll(By.css('agl-step-panel')).map((element) => element.nativeElement as HTMLElement);

            expect(buttons.map((button) => button.getAttribute('aria-controls'))).toEqual(panels.map((panel) => panel.id));
            expect(new Set(panels.map((panel) => panel.id)).size).toBe(3);
            expect(panels[0].getAttribute('aria-labelledby')).toBe(buttons[0].id);
            expect(buttons[0].hasAttribute('aria-expanded')).withContext('the steps of a row do not open and close').toBe(false);
        });

        it('should set aria-current for active step', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const steps = fixture.debugElement.queryAll(By.css('agl-step button'));
            expect(steps.map((step) => step.nativeElement.getAttribute('aria-current'))).toEqual([null, 'step', null]);
        });

        it('should take disabled steps out of the tab order', async () => {
            component.linear = true;
            component.value = 1;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(fixture.debugElement.queryAll(By.css('agl-step button')).map((button) => button.nativeElement.disabled)).toEqual([false, true, true]);
        });
    });

    describe('Public Methods', () => {
        it('should update value programmatically', async () => {
            stepper.updateValue(3);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.value()).toBe(3);
            expect(component.value).toBe(3);
        });

        it('should check if step is active', async () => {
            stepper.updateValue(2);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.isStepActive(2)).toBe(true);
            expect(stepper.isStepActive(1)).toBe(false);
            expect(stepper.isStepActive(3)).toBe(false);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply correct CSS classes', () => {
            const stepperElement = fixture.debugElement.query(By.css('agl-stepper'));
            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            const panels = fixture.debugElement.queryAll(By.css('agl-step-panel'));

            expect(stepperElement.nativeElement.className).toContain('p-stepper');
            expect(steps[0].nativeElement.className).toContain('p-step');
            expect(panels[0].nativeElement.className).toContain('p-steppanel');
        });

        it('should apply active state classes', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            const panels = fixture.debugElement.queryAll(By.css('agl-step-panel'));

            expect(steps[1].nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(panels[1].nativeElement.getAttribute('data-p-active')).toBe('true');
        });
    });

    describe('Data Attributes', () => {
        it('should have correct data-pc-name attributes', () => {
            const stepperElement = fixture.debugElement.query(By.css('agl-stepper'));
            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            const panels = fixture.debugElement.queryAll(By.css('agl-step-panel'));

            expect(steps[0].nativeElement.getAttribute('data-pc-name')).toBe('step');
            expect(panels[0].nativeElement.getAttribute('data-pc-name')).toBe('steppanel');
        });

        it('should update data attributes on state change', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const step2 = fixture.debugElement.queryAll(By.css('agl-step'))[1];
            const panel2 = fixture.debugElement.queryAll(By.css('agl-step-panel'))[1];

            expect(step2.nativeElement.getAttribute('data-p-active')).toBe('true');
            expect(panel2.nativeElement.getAttribute('data-p-active')).toBe('true');
        });
    });

    describe('Edge Cases', () => {
        it('should handle undefined value', async () => {
            component.value = undefined;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(stepper.value()).toBeUndefined();
        });

        it('should handle non-existent step value', async () => {
            stepper.updateValue(999);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.value()).toBe(999);
            expect(stepper.isStepActive(999)).toBe(true);
        });

        it('should handle rapid step changes', async () => {
            stepper.updateValue(1);
            stepper.updateValue(2);
            stepper.updateValue(3);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.value()).toBe(3);
        });

        it('should handle boolean transform for linear input', async () => {
            component.linear = 'true' as unknown as boolean;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.linear()).toBe(true);
        });

        it('should handle empty transition options', async () => {
            component.transitionOptions = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            expect(stepper.transitionOptions()).toBe('');
        });
    });

    describe('Memory Management', () => {
        it('should handle component cleanup', () => {
            expect(() => {
                fixture.destroy();
            }).not.toThrow();
        });

        it('should cleanup step items properly', () => {
            const stepItems = stepper.stepItems();
            expect(stepItems).toBeDefined();

            fixture.destroy();
            expect(() => stepItems.length).not.toThrow();
        });
    });

    describe('Step Item Behavior', () => {
        let verticalFixture: ComponentFixture<TestVerticalStepperComponent>;

        beforeEach(() => {
            verticalFixture = TestBed.createComponent(TestVerticalStepperComponent);
            verticalFixture.detectChanges();
        });

        it('should sync step item value with step', () => {
            const stepItems = verticalFixture.debugElement.queryAll(By.directive(StepItem));
            const stepItem = stepItems[0].componentInstance;

            expect(stepItem.value()).toBeDefined();
        });

        it('should determine active state correctly', () => {
            const stepItems = verticalFixture.debugElement.queryAll(By.directive(StepItem));
            const stepItem1 = stepItems[0].componentInstance;
            const stepItem2 = stepItems[1].componentInstance;

            expect(stepItem1.isActive()).toBe(true);
            expect(stepItem2.isActive()).toBe(false);
        });
    });

    describe('Separator Visibility', () => {
        it('should show separators between steps', () => {
            const separators = fixture.debugElement.queryAll(By.css('agl-stepper-separator'));
            expect(separators.length).toBeGreaterThanOrEqual(2); // Should have separators
        });

        it('should not show separator after last step', () => {
            const steps = fixture.debugElement.queryAll(By.css('agl-step'));
            const lastStep = steps[steps.length - 1];
            const separatorAfterLast = lastStep.query(By.css('agl-stepper-separator'));

            expect(separatorAfterLast).toBeNull();
        });
    });

    describe('Panel Visibility Logic', () => {
        it('should show active panel in horizontal layout', async () => {
            component.value = 2;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            fixture.detectChanges();

            const panels = fixture.debugElement.queryAll(By.directive(StepPanel));
            const panel2Instance = panels[1].componentInstance;

            expect(panel2Instance.active()).toBe(true);
            // In horizontal layout, visibility is controlled by p-motion directive based on active() state
            expect(panel2Instance.isVertical()).toBe(false);
        });

        it('should handle panel visibility in vertical layout', () => {
            const verticalFixture = TestBed.createComponent(TestVerticalStepperComponent);
            verticalFixture.detectChanges();

            const panels = verticalFixture.debugElement.queryAll(By.directive(StepPanel));
            const panel1Instance = panels[0].componentInstance;

            expect(panel1Instance.isVertical()).toBe(true);
            // In vertical layout, visibility is controlled by p-motion directive based on active() state
            expect(panel1Instance.active()).toBe(true);
        });
    });

    describe('PassThrough', () => {
        let ptFixture: ComponentFixture<TestPTStepperComponent>;
        let ptStepper: Stepper;

        beforeEach(() => {
            ptFixture = TestBed.createComponent(TestPTStepperComponent);
        });

        it('should apply simple string classes to PT sections', async () => {
            ptFixture.componentRef.setInput('pt', {
                root: 'ROOT_CLASS',
                host: 'HOST_CLASS'
            });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));
            const classList = stepperEl.nativeElement.className;

            expect(classList).toContain('ROOT_CLASS');
            expect(classList).toContain('HOST_CLASS');
        });

        it('should apply object-based PT options with class and attributes', async () => {
            ptFixture.componentRef.setInput('pt', {
                root: {
                    class: 'PT_ROOT_CLASS',
                    'data-test': 'stepper-test',
                    'aria-label': 'PT Stepper Label',
                    'data-role': 'stepper-role'
                }
            });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));

            expect(stepperEl.nativeElement.className).toContain('PT_ROOT_CLASS');
            expect(stepperEl.nativeElement.getAttribute('data-test')).toBe('stepper-test');
            expect(stepperEl.nativeElement.getAttribute('aria-label')).toBe('PT Stepper Label');
            expect(stepperEl.nativeElement.getAttribute('data-role')).toBe('stepper-role');
        });

        it('should apply mixed object and string PT values', async () => {
            ptFixture.componentRef.setInput('pt', {
                root: {
                    class: 'PT_ROOT_CLASS'
                },
                host: 'PT_HOST_CLASS'
            });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));
            const classList = stepperEl.nativeElement.className;

            expect(classList).toContain('PT_ROOT_CLASS');
            expect(classList).toContain('PT_HOST_CLASS');
        });

        it('should use instance variables in PT functions', async () => {
            ptFixture.componentRef.setInput('pt', {
                root: ({ instance }: { instance?: Stepper }) => {
                    return {
                        class: instance?.linear() ? 'LINEAR' : 'NON_LINEAR',
                        'data-value': instance?.value()
                    };
                }
            });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));
            ptStepper = ptFixture.debugElement.query(By.directive(Stepper)).componentInstance;

            expect(stepperEl.nativeElement.className).toContain('NON_LINEAR');
            expect(stepperEl.nativeElement.getAttribute('data-value')).toBe('1');
        });

        it('should handle event binding in PT options', async () => {
            let clicked = false;
            ptFixture.componentRef.setInput('pt', {
                root: {
                    onclick: () => {
                        clicked = true;
                    }
                }
            });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));
            stepperEl.nativeElement.click();

            expect(clicked).toBe(true);
        });

        it('should apply PT options using setInput', async () => {
            ptFixture.componentRef.setInput('pt', { root: 'SETINPUT_ROOT_CLASS' });
            ptFixture.detectChanges();
            await ptFixture.whenStable();
            ptFixture.detectChanges();

            const stepperEl = ptFixture.debugElement.query(By.css('agl-stepper'));

            expect(stepperEl.nativeElement.className).toContain('SETINPUT_ROOT_CLASS');
        });
    });

    describe('In use', () => {
        let root: HTMLElement;
        let steps: TestStepsInUse;
        let stable: () => Promise<void>;
        const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));

        beforeEach(async () => {
            const inUse = TestBed.createComponent(TestStepsInUse);

            root = inUse.nativeElement;
            steps = inUse.componentInstance;
            stable = async () => {
                await inUse.whenStable();
                for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
            };
            await stable();
        });

        it('shows the content of a panel written without a template', async () => {
            expect(all('#row .first').length).toBe(1);
            expect(all('#down > agl-step-item')[0].querySelector('p')?.textContent).toBe('Company');
        });

        it('leaves the id that the application gave', () => {
            expect(all('agl-stepper').map((stepper) => stepper.id)).toEqual(['row', 'down', 'inner']);
        });

        it('draws no line in the panel of a step in a row', () => {
            expect(all('#row agl-step-panel agl-stepper-separator').length).toBe(0);
            expect(all('#row agl-step > agl-stepper-separator').length).toBe(2);
        });

        it('takes a step without a panel, and does not point at one', async () => {
            expect(all('#row .p-step-header').map((button) => button.hasAttribute('aria-controls'))).toEqual([true, false]);

            steps.names.set(['Company', 'Alone', 'People']);
            await stable();
            all('#down > agl-step-item > agl-step > button')[1].click();
            await stable();
            expect(steps.down()).toBe(2);
        });

        it('gives a step and a panel the value of the item around them', async () => {
            const buttons = all('#down > agl-step-item > agl-step > button');

            expect(buttons.map((button) => button.textContent?.trim())).toEqual(['1Company', '2People']);
            expect(buttons.map((button) => button.getAttribute('aria-expanded'))).toEqual(['true', 'false']);
            buttons[1].click();
            await stable();
            expect(steps.down()).toBe(2);
            expect(buttons.map((button) => button.getAttribute('aria-expanded'))).toEqual(['false', 'true']);
        });

        it('draws a line in every item but the last, also after one is added', async () => {
            const lines = () => all('#down > agl-step-item > agl-step-panel').map((panel) => !!panel.querySelector(':scope > agl-motion > .p-steppanel-content-wrapper > agl-stepper-separator'));

            steps.down.set(2);
            await stable();
            expect(lines()[1]).withContext('the last').toBe(false);
            steps.names.set(['Company', 'People', 'Rights']);
            await stable();
            expect(lines()[1]).withContext('not the last any more').toBe(true);
        });

        it('knows its own list and items from those of a stepper around it', () => {
            expect(all('#inner button').some((button) => button.hasAttribute('aria-expanded'))).toBe(false);
            expect(all('#inner agl-step').map((step) => step.textContent?.trim())).toEqual(['1Inside', '2Inside too']);
            expect(all('agl-stepper').map((stepper) => stepper.getAttribute('role'))).toEqual(['group', 'list', 'group']);
        });

        it('names a panel by what the application draws in place of its step', () => {
            const label = all('#row agl-step-panel')[0].getAttribute('aria-labelledby');

            expect(document.getElementById(label!)?.textContent).toBe('Cart');
            expect(all('#row agl-step')[0].getAttribute('aria-current')).toBe('step');
        });

        it('keeps a step of the application’s own shut while the stepper is linear', async () => {
            steps.linear.set(true);
            steps.value.set(2);
            await stable();
            expect((all('.own')[0] as HTMLButtonElement).disabled).withContext('the template is told').toBe(true);

            steps.lock.set(false);
            await stable();
            all('.own')[0].click();
            expect(steps.value()).withContext('and it cannot be passed').toBe(2);
            all('.back')[0].click();
            expect(steps.value()).withContext('a button of a panel goes on').toBe(1);
        });

        it('takes focus to the panel that comes from a button that goes, and only then', async () => {
            steps.value.set(2);
            await stable();
            all('.back')[0].focus();
            all('.back')[0].click();
            await stable();
            expect(document.activeElement).toBe(all('#row agl-step-panel')[0]);

            all('.outside')[0].focus();
            all('.outside')[0].click();
            await stable();
            expect(steps.value()).toBe(2);
            expect(document.activeElement).toBe(all('.outside')[0]);
        });

        it('writes a page on the server', async () => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({ imports: [TestStepsInUse], providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }] });

            const server = TestBed.createComponent(TestStepsInUse);

            await server.whenStable();
            expect(server.nativeElement.querySelector('#row .first')).not.toBeNull();
            expect(server.nativeElement.querySelector('#down agl-step-item + agl-step-item p')).toBeNull();
        });
    });
});
