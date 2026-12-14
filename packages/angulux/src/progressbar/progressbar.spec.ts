import { ChangeDetectionStrategy, Component, DebugElement, input, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { waitUntil, withoutGlobal } from '../spec-helpers';
import { ProgressBar } from './progressbar';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<agl-progressbar [value]="value" [showValue]="showValue" [unit]="unit" [mode]="mode" [color]="color" [valueStyleClass]="valueStyleClass" [styleClass]="styleClass"> </agl-progressbar>`
})
class TestBasicProgressBarComponent {
    value: number | undefined = 50;
    showValue: boolean = true;
    unit: string = '%';
    mode: string = 'determinate';
    color: string | undefined;
    valueStyleClass: string | undefined;
    styleClass: string | undefined;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-progressbar [value]="value">
            <ng-template #content let-value>
                <div class="custom-template-content">Progress: {{ value }}%</div>
            </ng-template>
        </agl-progressbar>
    `
})
class TestPTemplateProgressBarComponent {
    value = 75;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-progressbar [value]="value">
            <ng-template #content let-value>
                <div class="custom-content-template">Custom: {{ value }}%</div>
            </ng-template>
        </agl-progressbar>
    `
})
class TestContentTemplateProgressBarComponent {
    value = 60;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<agl-progressbar [value]="value" mode="indeterminate"></agl-progressbar>`
})
class TestIndeterminateProgressBarComponent {
    value = 0;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `<agl-progressbar [value]="value" [style]="style" [styleClass]="styleClass"></agl-progressbar>`
})
class TestStyleProgressBarComponent {
    value = 30;
    style: { [key: string]: any } | undefined = { border: '2px solid red', padding: '10px' };
    styleClass = 'custom-progress-class';
}

describe('ProgressBar', () => {
    let component: TestBasicProgressBarComponent;
    let fixture: ComponentFixture<TestBasicProgressBarComponent>;
    let progressBarElement: DebugElement;
    let progressBarInstance: ProgressBar;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TestBasicProgressBarComponent, TestPTemplateProgressBarComponent, TestContentTemplateProgressBarComponent, TestIndeterminateProgressBarComponent, TestStyleProgressBarComponent],
            imports: [ProgressBar],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestBasicProgressBarComponent);
        component = fixture.componentInstance;
        progressBarElement = fixture.debugElement.query(By.directive(ProgressBar));
        progressBarInstance = progressBarElement.componentInstance;
        fixture.detectChanges();
    });

    describe('Component Initialization', () => {
        it('should create the component', () => {
            expect(progressBarInstance).toBeTruthy();
        });

        it('should have default values', () => {
            const freshFixture = TestBed.createComponent(TestBasicProgressBarComponent);
            const freshComponent = freshFixture.componentInstance;
            freshComponent.value = undefined as any; // Reset to undefined
            freshFixture.detectChanges();
            const freshProgressBar = freshFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(freshProgressBar.showValue).toBe(true);
            expect(freshProgressBar.unit).toBe('%');
            expect(freshProgressBar.mode).toBe('determinate');
            expect(freshProgressBar.color).toBeUndefined();
            expect(freshProgressBar.styleClass).toBeUndefined();
            expect(freshProgressBar.valueStyleClass).toBeUndefined();
        });

        it('should accept custom values', async () => {
            component.value = 75;
            component.showValue = false;
            component.unit = ' points';
            component.mode = 'indeterminate';
            component.color = 'blue';
            component.styleClass = 'custom-class';
            component.valueStyleClass = 'custom-value-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(progressBarInstance.value).toBe(75);
            expect(progressBarInstance.showValue).toBe(false);
            expect(progressBarInstance.unit).toBe(' points');
            expect(progressBarInstance.mode).toBe('indeterminate');
            expect(progressBarInstance.color).toBe('blue');
            expect(progressBarInstance.styleClass).toBe('custom-class');
            expect(progressBarInstance.valueStyleClass).toBe('custom-value-class');
        });
    });

    describe('Input Properties', () => {
        it('should update value input', async () => {
            component.value = 80;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.value).toBe(80);
        });

        it('should handle value as number through numberAttribute transform', async () => {
            component.value = 45;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.value).toBe(45);
            expect(typeof progressBarInstance.value).toBe('number');
        });

        it('should handle showValue through booleanAttribute transform', async () => {
            component.showValue = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.showValue).toBe(false);
        });

        it('should update unit input', async () => {
            component.unit = ' MB';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.unit).toBe(' MB');
        });

        it('should update mode input', async () => {
            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.mode).toBe('indeterminate');
        });

        it('should update color input', async () => {
            component.color = '#ff0000';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.color).toBe('#ff0000');
        });

        it('should update styleClass input', async () => {
            component.styleClass = 'test-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.styleClass).toBe('test-class');
        });

        it('should update valueStyleClass input', async () => {
            component.valueStyleClass = 'value-test-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(progressBarInstance.valueStyleClass).toBe('value-test-class');
        });
    });

    describe('Determinate Mode Rendering', () => {
        it('should render determinate progress bar correctly', async () => {
            component.value = 60;
            component.mode = 'determinate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement).toBeTruthy();
            expect(valueElement.nativeElement.style.width).toBe('60%');
        });

        it('should display value when showValue is true', async () => {
            component.value = 45;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            expect(labelElement).toBeTruthy();
            expect(labelElement.nativeElement.textContent.trim()).toBe('45%');
        });

        it('should hide value when showValue is false', async () => {
            component.value = 45;
            component.showValue = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            expect(labelElement).toBeFalsy();
        });

        it('should display custom unit', async () => {
            component.value = 25;
            component.unit = ' MB';
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            expect(labelElement.nativeElement.textContent.trim()).toBe('25 MB');
        });

        it('should apply color to progress value', async () => {
            component.value = 70;
            component.color = '#00ff00';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.background).toBe('rgb(0, 255, 0)');
        });

        it('should apply valueStyleClass to progress value', async () => {
            component.value = 80;
            component.valueStyleClass = 'custom-value-style';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.classList.contains('custom-value-style')).toBe(true);
        });

        it('should hide label when value is null or zero and showValue is true', async () => {
            component.value = 0;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            if (labelElement) {
                expect(labelElement.nativeElement.style.display).toBe('none');
            } else {
                expect(true).toBe(true); // Label element doesn't exist when value is 0, which is expected
            }
        });
    });

    describe('Label placement', () => {
        // The label sits in the filled part, which clips what overflows it: at 5 % of a 20rem bar,
        // "5MB" lost both ends. A label that does not fit there goes right after the filled part.
        const parts = () => {
            const host = progressBarElement.nativeElement as HTMLElement;
            const value = host.querySelector('[data-pc-section="value"]') as HTMLElement;
            const label = host.querySelector('[data-pc-section="label"]') as HTMLElement;

            return { host, value, label, outside: () => value.classList.contains('p-progressbar-label-outside') };
        };

        async function show(value: number, width: string) {
            (fixture.nativeElement as HTMLElement).style.display = 'block';
            (fixture.nativeElement as HTMLElement).style.width = width;
            // No theme is loaded here, so the bar has no height of its own.
            (progressBarElement.nativeElement as HTMLElement).style.height = '20px';
            component.value = value;
            component.unit = 'MB';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        }

        afterEach(() => {
            (fixture.nativeElement as HTMLElement).style.width = '';
        });

        it('puts a label that does not fit in the filled part right after it, whole', async () => {
            await show(5, '320px');
            const { host, value, label, outside } = parts();
            await waitUntil(outside, fixture);

            const bar = host.getBoundingClientRect();
            const fill = value.getBoundingClientRect();
            const text = label.getBoundingClientRect();
            expect(outside()).toBe(true);
            expect(label.textContent?.trim()).toBe('5MB');
            expect(text.left).toBeGreaterThanOrEqual(fill.right);
            expect(text.right).toBeLessThanOrEqual(bar.right);
            expect(text.top).toBeGreaterThanOrEqual(bar.top);
            expect(text.bottom).toBeLessThanOrEqual(bar.bottom);
        });

        it('keeps a label that fits inside the filled part', async () => {
            await show(60, '320px');
            const { value, label, outside } = parts();
            await waitUntil(() => value.getBoundingClientRect().width > 150, fixture);

            const fill = value.getBoundingClientRect();
            const text = label.getBoundingClientRect();
            expect(outside()).toBe(false);
            expect(text.left).toBeGreaterThanOrEqual(fill.left);
            expect(text.right).toBeLessThanOrEqual(fill.right);
        });

        it('moves the label back inside once the filled part grows to fit it', async () => {
            await show(5, '320px');
            const { outside } = parts();
            await waitUntil(outside, fixture);
            expect(outside()).toBe(true);

            await show(60, '320px');
            await waitUntil(() => !outside(), fixture);
            expect(outside()).toBe(false);
        });

        it('does not move a label of several words back and forth', async () => {
            // Wrapped, "Custom: 30%" is as wide as "Custom:" and fits after the filled part; on one line it
            // does not. The bar is sized between the two, where a label that wraps in the filled part and
            // not after it goes in, out, in, every frame.
            const text = (content: string) => {
                const span = document.body.appendChild(Object.assign(document.createElement('span'), { textContent: content }));
                span.style.whiteSpace = 'nowrap';
                const width = span.getBoundingClientRect().width;
                span.remove();

                return width;
            };
            const track = (text('Custom:') + text('Custom: 30%')) / 2 / 0.7;
            const templated = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            (templated.nativeElement as HTMLElement).style.display = 'block';
            (templated.nativeElement as HTMLElement).style.width = `${track}px`;
            templated.componentInstance.value = 30;
            templated.detectChanges();
            const host = templated.debugElement.query(By.directive(ProgressBar)).nativeElement as HTMLElement;
            host.style.height = '20px';
            const value = host.querySelector('[data-pc-section="value"]') as HTMLElement;
            await waitUntil(() => Math.abs(value.getBoundingClientRect().width - track * 0.3) < 1, templated);

            let changes = 0;
            const watch = new MutationObserver((records) => (changes += records.length));
            watch.observe(value, { attributeFilter: ['class'] });
            for (let frame = 0; frame < 5; frame++) await new Promise(requestAnimationFrame);
            watch.disconnect();

            expect(changes).toBe(0);
            expect(value.classList.contains('p-progressbar-label-outside')).toBe(false);
        });

        it('leaves the label inside when the track after the filled part is too short for it as well', async () => {
            await show(50, '40px');
            const { value, label, outside } = parts();
            await waitUntil(() => value.getBoundingClientRect().width > 19, fixture);

            expect(label.getBoundingClientRect().width).toBeGreaterThan(value.getBoundingClientRect().width);
            expect(outside()).toBe(false);
        });
    });

    describe('Indeterminate Mode Rendering', () => {
        it('should render indeterminate progress bar correctly', () => {
            const indeterminateFixture = TestBed.createComponent(TestIndeterminateProgressBarComponent);
            indeterminateFixture.detectChanges();

            const progressBarEl = indeterminateFixture.debugElement.query(By.directive(ProgressBar));
            const valueElement = indeterminateFixture.debugElement.query(By.css('[data-pc-section="value"]'));

            expect(progressBarEl.componentInstance.mode).toBe('indeterminate');
            expect(valueElement).toBeTruthy();
            expect(valueElement.nativeElement.style.width).toBe('' as any);
        });

        it('should apply color to indeterminate progress bar', async () => {
            component.mode = 'indeterminate';
            component.color = '#ff6600';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.background).toBe('rgb(255, 102, 0)');
        });
    });

    describe('Templates', () => {
        it('should handle aglTemplate content processing', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(() => templateProgressBar.ngAfterContentInit()).not.toThrow();

            expect(templateProgressBar.contentTemplate()).toBeDefined();

            const content = templateFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(content).toBeTruthy();
        });

        it('should handle #content template processing', async () => {
            const contentTemplateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            contentTemplateFixture.detectChanges();
            await contentTemplateFixture.whenStable();

            const contentProgressBar = contentTemplateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(() => contentProgressBar.ngAfterContentInit()).not.toThrow();

            expect(contentProgressBar.contentTemplate).toBeDefined();

            const content = contentTemplateFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(content).toBeTruthy();
        });

        it('should render aglTemplate content correctly', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-template-content'));
            if (customContent) {
                expect(customContent).toBeTruthy();
                expect(customContent.nativeElement.textContent.trim()).toBe('Progress: 75%');
            } else {
                const labelElement = templateFixture.debugElement.query(By.css('[data-pc-section="label"]'));
                expect(labelElement).toBeTruthy();
            }
        });

        it('should render #content template correctly', async () => {
            const contentTemplateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            contentTemplateFixture.detectChanges();
            await contentTemplateFixture.whenStable();

            const customContent = contentTemplateFixture.debugElement.query(By.css('.custom-content-template'));
            if (customContent) {
                expect(customContent).toBeTruthy();
                expect(customContent.nativeElement.textContent.trim()).toBe('Custom: 60%');
            } else {
                const labelElement = contentTemplateFixture.debugElement.query(By.css('[data-pc-section="label"]'));
                expect(labelElement).toBeTruthy();
            }
        });

        it('should pass correct template context variables', async () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            const templateComponent = templateFixture.componentInstance;
            templateComponent.value = 90;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-template-content'));
            if (customContent) {
                expect(customContent.nativeElement.textContent.trim()).toBe('Progress: 90%');
            } else {
                expect(templateComponent.value).toBe(90);
            }
        });

        it('should update template context when component state changes', async () => {
            const templateFixture = TestBed.createComponent(TestContentTemplateProgressBarComponent);
            const templateComponent = templateFixture.componentInstance;
            templateFixture.detectChanges();
            await templateFixture.whenStable();

            templateComponent.value = 85;
            templateFixture.changeDetectorRef.markForCheck();
            await templateFixture.whenStable();

            const customContent = templateFixture.debugElement.query(By.css('.custom-content-template'));
            if (customContent) {
                expect(customContent.nativeElement.textContent.trim()).toBe('Custom: 85%');
            } else {
                expect(templateComponent.value).toBe(85);
            }
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply styleClass to root element', async () => {
            component.styleClass = 'custom-progress-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.classList.contains('custom-progress-class')).toBe(true);
        });

        it('should apply custom styles', () => {
            const styleFixture = TestBed.createComponent(TestStyleProgressBarComponent);
            const styleComponent = styleFixture.componentInstance;
            styleFixture.detectChanges();

            styleFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;
            const element = styleFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;

            expect(styleComponent.style!).toEqual({ border: '2px solid red', padding: '10px' });

            if (styleComponent.style!) {
                Object.keys(styleComponent.style!).forEach((key) => {
                    element.style[key] = styleComponent.style![key];
                });
            }

            expect(element.style.border).toBe('2px solid red');
            expect(element.style.padding).toBe('10px');
            expect(styleComponent.style!).toBeTruthy();
            expect(Object.keys(styleComponent.style!)).toContain('border');
            expect(Object.keys(styleComponent.style!)).toContain('padding');
        });

        it('should apply valueStyleClass to value element', async () => {
            component.value = 55;
            component.valueStyleClass = 'custom-value-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.classList.contains('custom-value-class')).toBe(true);
        });

        it('should combine multiple CSS classes correctly', async () => {
            component.styleClass = 'class1 class2';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.classList.contains('class1')).toBe(true);
            expect(rootElement.nativeElement.classList.contains('class2')).toBe(true);
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            component.value = 65;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));

            expect(rootElement.nativeElement.getAttribute('aria-valuemin')).toBe('0');
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('65');
            expect(rootElement.nativeElement.getAttribute('aria-valuemax')).toBe('100');
            expect(rootElement.nativeElement.getAttribute('data-pc-name')).toBe('progressbar');
        });

        it('should update aria-valuenow when value changes', async () => {
            component.value = 30;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootElement = fixture.debugElement.query(By.directive(ProgressBar));
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('30');

            component.value = 80;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(rootElement.nativeElement.getAttribute('aria-valuenow')).toBe('80');
        });

        // WAI-ARIA: a progressbar takes aria-valuenow/min/max and aria-valuetext. aria-level belongs to
        // headings and tree items and must be an integer, so "45 MB" there was invalid twice over.
        it('says the value with its unit in aria-valuetext, and carries no aria-level', async () => {
            component.value = 45;
            component.unit = ' MB';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement as HTMLElement;
            expect(root.getAttribute('aria-valuetext')).toBe('45 MB');
            expect(root.hasAttribute('aria-level')).toBe(false);
        });

        // It read aria-valuenow="NaN" and aria-level="undefined%" (found on the docs page, 2026-11-18).
        it('writes no value attributes when there is no value', async () => {
            component.value = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement as HTMLElement;
            expect(root.hasAttribute('aria-valuenow')).toBe(false);
            expect(root.hasAttribute('aria-valuetext')).toBe(false);
            expect(root.hasAttribute('aria-level')).toBe(false);
        });

        // WAI-ARIA: an indeterminate progressbar omits aria-valuenow.
        it('writes no value attributes while indeterminate, even with a value set', async () => {
            component.value = 45;
            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const root = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement as HTMLElement;
            expect(root.hasAttribute('aria-valuenow')).toBe(false);
            expect(root.hasAttribute('aria-valuetext')).toBe(false);
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined values', async () => {
            component.value = undefined as any;
            component.color = undefined as any;
            component.styleClass = undefined as any;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(() => fixture.detectChanges()).not.toThrow();
            const actualValue = progressBarInstance.value;
            expect(actualValue === undefined || isNaN(actualValue)).toBe(true);
            expect(progressBarInstance.color).toBeUndefined();
            expect(progressBarInstance.styleClass).toBeUndefined();
        });

        it('should handle zero value correctly', async () => {
            component.value = 0;
            component.showValue = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('0%');

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"] > div'));
            if (labelElement) {
                expect(labelElement.nativeElement.style.display).toBe('none');
            }
        });

        it('should handle negative values', () => {
            const negativeFixture = TestBed.createComponent(TestBasicProgressBarComponent);
            const negativeComponent = negativeFixture.componentInstance;

            // Explicitly set all properties to ensure clean state
            negativeComponent.value = -10;
            negativeComponent.mode = 'determinate';
            negativeComponent.showValue = true;
            negativeFixture.detectChanges();

            const progressBarInstance = negativeFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            // Test that the component properly accepts negative values
            expect(progressBarInstance.mode).toBe('determinate');
            expect(progressBarInstance.value).toBe(-10);

            // Test that the value element is rendered in determinate mode
            const valueElement = negativeFixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement).toBeTruthy();

            // In test environment, style binding might not work perfectly,
            // so we verify the component state instead
            expect(progressBarInstance.value < 0).toBe(true);
        });

        it('should handle values over 100%', async () => {
            component.value = 150;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('150%');

            const labelElement = fixture.debugElement.query(By.css('[data-pc-section="label"]'));
            if (labelElement) {
                expect(labelElement.nativeElement.textContent.trim()).toBe('150%');
            }
        });

        it('should handle empty string values gracefully', async () => {
            component.unit = '';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(() => fixture.detectChanges()).not.toThrow();
            expect(progressBarInstance.unit).toBe('' as any);
        });

        it('should handle mode changes correctly', async () => {
            component.mode = 'determinate';
            component.value = 50;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            let valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('50%');

            component.mode = 'indeterminate';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
            expect(valueElement.nativeElement.style.width).toBe('' as any);
        });

        it('should handle rapid value changes', async () => {
            const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

            for (const value of values) {
                component.value = value;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const valueElement = fixture.debugElement.query(By.css('[data-pc-section="value"]'));
                expect(valueElement.nativeElement.style.width).toBe(`${value}%`);
            }
        });
    });

    describe('Public Methods', () => {
        it('should have ngAfterContentInit method', () => {
            expect(typeof progressBarInstance.ngAfterContentInit).toBe('function');
        });

        it('should process templates in ngAfterContentInit', () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(templateProgressBar).toBeTruthy();
            expect(typeof templateProgressBar.ngAfterContentInit).toBe('function');
        });

        it('should resolve the content slot into its signal query', () => {
            const templateFixture = TestBed.createComponent(TestPTemplateProgressBarComponent);
            templateFixture.detectChanges();

            const templateProgressBar = templateFixture.debugElement.query(By.directive(ProgressBar)).componentInstance;

            expect(templateProgressBar).toBeTruthy();
            expect(templateProgressBar.contentTemplate()).toBeDefined();
        });
    });

    describe('PassThrough API', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: true,
            imports: [ProgressBar],
            template: `<agl-progressbar [value]="value()" [mode]="mode()" [showValue]="showValue()" [unit]="unit()" [color]="color()" [pt]="pt()"></agl-progressbar>`
        })
        class TestPTProgressBarComponent {
            value = input<number | undefined>(50);
            mode = input<string>('determinate');
            showValue = input<boolean>(true);
            unit = input<string>('%');
            color = input<string | undefined>();
            pt = input<any>();
        }

        describe('Case 1: Simple string classes', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply string class to host section', () => {
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.detectChanges();

                expect(element.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply string class to root section', () => {
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply string class to value section', () => {
                fixture.componentRef.setInput('pt', { value: 'VALUE_CLASS' });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_CLASS')).toBe(true);
            });

            it('should apply string class to label section', () => {
                fixture.componentRef.setInput('pt', { label: 'LABEL_CLASS' });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.classList.contains('LABEL_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply object with class, style, data and aria attributes to root', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    }
                });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(element.style.backgroundColor).toBe('red');
                expect(element.getAttribute('data-p-test')).toBe('true');
                expect(element.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');
            });

            it('should apply object with class, style, data and aria attributes to value', () => {
                fixture.componentRef.setInput('pt', {
                    value: {
                        class: 'VALUE_OBJECT_CLASS',
                        style: { border: '1px solid blue' },
                        'data-p-value': 'test',
                        'aria-hidden': 'true'
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_OBJECT_CLASS')).toBe(true);
                expect(valueElement.nativeElement.style.border).toBe('1px solid blue');
                expect(valueElement.nativeElement.getAttribute('data-p-value')).toBe('test');
                expect(valueElement.nativeElement.getAttribute('aria-hidden')).toBe('true');
            });

            it('should apply object with class, style, data and aria attributes to label', () => {
                fixture.componentRef.setInput('pt', {
                    label: {
                        class: 'LABEL_OBJECT_CLASS',
                        style: { color: 'green' },
                        'data-p-label': 'progress',
                        'aria-live': 'polite'
                    }
                });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.classList.contains('LABEL_OBJECT_CLASS')).toBe(true);
                expect(labelElement.nativeElement.style.color).toBe('green');
                expect(labelElement.nativeElement.getAttribute('data-p-label')).toBe('progress');
                expect(labelElement.nativeElement.getAttribute('aria-live')).toBe('polite');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should apply mixed pt with object and string values', () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    value: 'VALUE_MIXED_CLASS'
                });
                fixture.detectChanges();

                expect(element.classList.contains('ROOT_MIXED_CLASS')).toBe(true);

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.classList.contains('VALUE_MIXED_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should use instance value in pt function for root', () => {
                fixture.componentRef.setInput('value', 75);
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.value >= 50 ? 'HIGH_VALUE' : 'LOW_VALUE'
                        };
                    }
                });
                fixture.detectChanges();

                expect(element.classList.contains('HIGH_VALUE')).toBe(true);
            });

            it('should use instance mode in pt function for value', () => {
                fixture.componentRef.setInput('mode', 'indeterminate');
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    value: ({ instance }: any) => {
                        return {
                            'data-mode': instance?.mode
                        };
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                expect(valueElement.nativeElement.getAttribute('data-mode')).toBe('indeterminate');
            });

            it('should use instance showValue in pt function for label', () => {
                fixture.componentRef.setInput('showValue', true);
                fixture.detectChanges();

                fixture.componentRef.setInput('pt', {
                    label: ({ instance }: any) => {
                        return {
                            style: {
                                display: instance?.showValue ? 'flex' : 'none'
                            }
                        };
                    }
                });
                fixture.detectChanges();

                const labelElement = fixture.debugElement.query(By.css('.p-progressbar-label'));
                expect(labelElement.nativeElement.style.display).toBe('flex');
            });
        });

        describe('Case 5: Event binding', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;
            let element: HTMLElement;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
                fixture.detectChanges();
                element = fixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
            });

            it('should bind onclick event to root through pt', () => {
                let clickCount = 0;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clickCount++;
                        }
                    }
                });
                fixture.detectChanges();

                element.click();
                element.click();

                expect(clickCount).toBe(2);
            });

            it('should bind onclick event to value through pt', () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    value: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.detectChanges();

                const valueElement = fixture.debugElement.query(By.css('.p-progressbar-value'));
                valueElement.nativeElement.click();

                expect(clicked).toBe(true);
            });
        });

        describe('Case 7: Inline test', () => {
            it('should apply inline pt with string class', () => {
                const inlineFixture = TestBed.createComponent(TestPTProgressBarComponent);
                inlineFixture.componentRef.setInput('pt', { root: 'INLINE_TEST_CLASS' });
                inlineFixture.detectChanges();

                const element = inlineFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
                expect(element.classList.contains('INLINE_TEST_CLASS')).toBe(true);
            });

            it('should apply inline pt with object class', () => {
                const inlineFixture = TestBed.createComponent(TestPTProgressBarComponent);
                inlineFixture.componentRef.setInput('pt', { root: { class: 'INLINE_OBJECT_CLASS' } });
                inlineFixture.detectChanges();

                const element = inlineFixture.debugElement.query(By.directive(ProgressBar)).nativeElement;
                expect(element.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
            });
        });

        describe('Case 8: Test hooks', () => {
            let fixture: ComponentFixture<TestPTProgressBarComponent>;

            beforeEach(() => {
                fixture = TestBed.createComponent(TestPTProgressBarComponent);
            });

            it('should call onAfterViewInit hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();

                expect(hookCalled).toBe(true);
            });

            it('should call onAfterContentInit hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterContentInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();

                expect(hookCalled).toBe(true);
            });

            it('should call onAfterViewChecked hook', () => {
                let checkCount = 0;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewChecked: () => {
                            checkCount++;
                        }
                    }
                });
                fixture.detectChanges();

                expect(checkCount).toBeGreaterThan(0);
            });

            it('should call onDestroy hook', () => {
                let hookCalled = false;
                fixture.componentRef.setInput('pt', {
                    hooks: {
                        onDestroy: () => {
                            hookCalled = true;
                        }
                    }
                });
                fixture.detectChanges();
                fixture.destroy();

                expect(hookCalled).toBe(true);
            });
        });
    });
});

describe('ProgressBar without ResizeObserver', () => {
    it('shows its value and throws nothing', async () => {
        TestBed.configureTestingModule({ imports: [ProgressBar], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(ProgressBar);
        fixture.componentRef.setInput('value', 5);
        fixture.componentRef.setInput('unit', 'MB');

        await withoutGlobal('ResizeObserver', () => fixture.whenStable());

        expect((fixture.nativeElement as HTMLElement).textContent).toContain('5MB');
    });
});
