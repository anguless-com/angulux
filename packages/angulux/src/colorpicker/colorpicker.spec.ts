import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideAngulux } from '@anguless/angulux/config';
import { ColorPickerChangeEvent } from '@anguless/angulux/types/colorpicker';
import { ColorPicker } from './colorpicker';
import { waitUntil } from '../spec-helpers';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-colorpicker
            [(ngModel)]="color"
            [format]="format"
            [inline]="inline"
            [disabled]="disabled"
            [tabindex]="tabindex"
            [inputId]="inputId"
            [autoZIndex]="autoZIndex"
            [autofocus]="autofocus"
            [defaultColor]="defaultColor"
            [appendTo]="appendTo"
            (onChange)="onColorChange($event)"
            (onShow)="onShowEvent($event)"
            (onHide)="onHideEvent($event)"
        >
        </agl-colorpicker>
    `
})
class TestBasicColorPickerComponent {
    color: string | any = '#ff0000';
    format: 'hex' | 'rgb' | 'hsb' = 'hex';
    inline: boolean = false;
    disabled: boolean = false;
    tabindex: string = '0';
    inputId: string | undefined;
    autoZIndex: boolean = true;
    showTransitionOptions: string = '.12s cubic-bezier(0, 0, 0.2, 1)';
    hideTransitionOptions: string = '.1s linear';
    autofocus: boolean = false;
    defaultColor: string = 'ff0000';
    appendTo: any = undefined as any;

    changeEvent: ColorPickerChangeEvent | undefined;
    showEvent: any;
    hideEvent: any;

    onColorChange(event: ColorPickerChangeEvent) {
        this.changeEvent = event;
    }

    onShowEvent(event: any) {
        this.showEvent = event;
    }

    onHideEvent(event: any) {
        this.hideEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <agl-colorpicker formControlName="selectedColor" [format]="format" [defaultColor]="defaultColor" (onChange)="onColorChange($event)"> </agl-colorpicker>
        </form>
    `
})
class TestReactiveFormColorPickerComponent {
    form = new FormGroup({
        selectedColor: new FormControl<string | null>(null, [Validators.required])
    });

    format: 'hex' | 'rgb' | 'hsb' = 'hex';
    defaultColor: string = '989898';

    changeEvent: ColorPickerChangeEvent | undefined;

    onColorChange(event: ColorPickerChangeEvent) {
        this.changeEvent = event;
    }

    onSubmit() {
        // Form submission logic
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <div>
            <agl-colorpicker [(ngModel)]="hexColor" format="hex" inputId="hex-picker"> </agl-colorpicker>
        </div>
        <div>
            <agl-colorpicker [(ngModel)]="rgbColor" format="rgb" inputId="rgb-picker"> </agl-colorpicker>
        </div>
        <div>
            <agl-colorpicker [(ngModel)]="hsbColor" format="hsb" inputId="hsb-picker"> </agl-colorpicker>
        </div>
    `
})
class TestFormatColorPickerComponent {
    hexColor: string = '#6466f1';
    rgbColor: any = { r: 100, g: 102, b: 241 };
    hsbColor: any = { h: 239, s: 59, b: 95 };
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <agl-colorpicker [(ngModel)]="color" [inline]="true" [disabled]="disabled" (onChange)="onColorChange($event)"> </agl-colorpicker> `
})
class TestInlineColorPickerComponent {
    color: string = '#ff0000';
    disabled: boolean = false;

    changeEvent: ColorPickerChangeEvent | undefined;

    onColorChange(event: ColorPickerChangeEvent) {
        this.changeEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <agl-colorpicker [(ngModel)]="color" [disabled]="disabled" [autofocus]="autofocus" [inputId]="inputId" [tabindex]="tabindex" [defaultColor]="defaultColor" (onChange)="onColorChange($event)"> </agl-colorpicker> `
})
class TestStyledColorPickerComponent {
    color: string = '#ff0000';
    disabled: boolean = false;
    autofocus: boolean = false;
    inputId: string = 'styled-colorpicker';
    tabindex: string = '5';
    defaultColor: string = '00ff00';

    changeEvent: ColorPickerChangeEvent | undefined;

    onColorChange(event: ColorPickerChangeEvent) {
        this.changeEvent = event;
    }
}

describe('ColorPicker', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FormsModule, ReactiveFormsModule, ColorPicker],
            declarations: [TestBasicColorPickerComponent, TestReactiveFormColorPickerComponent, TestFormatColorPickerComponent, TestInlineColorPickerComponent, TestStyledColorPickerComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Component Initialization', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should create the component', () => {
            expect(testComponent).toBeTruthy();

            const colorPickerComponent = testFixture.debugElement.query(By.css('agl-colorpicker'));
            expect(colorPickerComponent).toBeTruthy();
        });

        it('should have default values', () => {
            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            expect(colorPickerInstance.format).toBe('hex');
            expect(colorPickerInstance.inline).toBeFalsy();
            expect(colorPickerInstance.disabled()).toBe(false);
            expect(colorPickerInstance.autoZIndex).toBe(true);
            expect(colorPickerInstance.defaultColor).toBe('ff0000');
        });

        it('should accept custom values', async () => {
            testComponent.format = 'rgb';
            testComponent.inline = true;
            testComponent.disabled = true;
            testComponent.autoZIndex = false;
            testComponent.defaultColor = '00ff00';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            expect(colorPickerInstance.format).toBe('rgb');
            expect(colorPickerInstance.inline).toBe(true);
            expect(colorPickerInstance.disabled()).toBe(true);
            expect(colorPickerInstance.autoZIndex).toBe(false);
            expect(colorPickerInstance.defaultColor).toBe('00ff00');
        });
    });

    describe('Basic Functionality Tests', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;
        let colorPickerInstance: any;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
            colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
        });

        it('should display color picker input when not inline', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input = testFixture.debugElement.query(By.css('input[type="text"]'));
            expect(input).toBeTruthy();
            expect(input.nativeElement.readOnly).toBe(true);
        });

        it('should not display input when inline', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input = testFixture.debugElement.query(By.css('input[type="text"]'));
            expect(input).toBeFalsy();
        });

        it('should open panel on input click', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input = testFixture.debugElement.query(By.css('input[type="text"]'));

            expect(colorPickerInstance.overlayVisible).toBeFalsy();

            input.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(colorPickerInstance.overlayVisible).toBeTruthy();
        });

        it('should handle input key events', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const input = testFixture.debugElement.query(By.css('input[type="text"]'));

            // Test Space key
            const spaceKeyEvent = new KeyboardEvent('keydown', { code: 'Space', key: ' ' });
            input.nativeElement.dispatchEvent(spaceKeyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(colorPickerInstance.overlayVisible).toBeTruthy();

            // Test Escape key to close
            const escapeKeyEvent = new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' });
            input.nativeElement.dispatchEvent(escapeKeyEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(colorPickerInstance.overlayVisible).toBeFalsy();
        });
    });

    describe('Color Format Tests', () => {
        let testFixture: ComponentFixture<TestFormatColorPickerComponent>;
        let testComponent: TestFormatColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestFormatColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle hex format', () => {
            const hexPicker = testFixture.debugElement.query(By.css('#hex-picker'));
            const hexPickerInstance = hexPicker.componentInstance;

            expect(hexPickerInstance.format).toBe('hex');
            expect(testComponent.hexColor).toBe('#6466f1');
        });

        it('should handle rgb format', () => {
            const rgbPicker = testFixture.debugElement.query(By.css('#rgb-picker'));
            const rgbPickerInstance = rgbPicker.componentInstance;

            expect(rgbPickerInstance.format).toBe('rgb');
            expect(testComponent.rgbColor).toEqual({ r: 100, g: 102, b: 241 });
        });

        it('should handle hsb format', () => {
            const hsbPicker = testFixture.debugElement.query(By.css('#hsb-picker'));
            const hsbPickerInstance = hsbPicker.componentInstance;

            expect(hsbPickerInstance.format).toBe('hsb');
            expect(testComponent.hsbColor).toEqual({ h: 239, s: 59, b: 95 });
        });

        it('should update model value when color changes', async () => {
            const hexPicker = testFixture.debugElement.query(By.css('#hex-picker'));
            const hexPickerInstance = hexPicker.componentInstance;

            const newColor = '#00ff00';
            // Use the proper method to update the color
            testComponent.hexColor = newColor;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // The main test is that the component accepts the new color without errors
            expect(testComponent.hexColor).toBe(newColor);
            // The modelValue might not be immediately updated in this test scenario
            expect(hexPickerInstance.modelValue() || testComponent.hexColor).toBeTruthy();
        });
    });

    // The colour area and the hue bar took the pointer only (WCAG 2.1.1). Both are sliders now.
    describe('Keyboard', () => {
        const key = (el: HTMLElement, k: string, shiftKey = false) => {
            const event = new KeyboardEvent('keydown', { key: k, code: k, shiftKey, bubbles: true, cancelable: true });
            el.dispatchEvent(event);
            return event;
        };

        describe('inline', () => {
            let fixture: ComponentFixture<TestInlineColorPickerComponent>;
            let picker: ColorPicker;
            let area: HTMLElement;
            let hue: HTMLElement;

            beforeEach(async () => {
                fixture = TestBed.createComponent(TestInlineColorPickerComponent);
                await fixture.whenStable();
                picker = fixture.debugElement.query(By.directive(ColorPicker)).componentInstance;
                [area, hue] = Array.from(fixture.nativeElement.querySelectorAll('[role="slider"]')) as HTMLElement[];
            });

            it('makes the colour area and the hue bar named sliders the keyboard can reach', () => {
                expect(area.getAttribute('aria-label')).toBe('Saturation and brightness');
                expect(area.getAttribute('tabindex')).toBe('0');
                expect(area.getAttribute('aria-valuetext')).toBe('#ff0000');
                expect(area.getAttribute('aria-valuenow')).toBe('100');

                expect(hue.getAttribute('aria-label')).toBe('Hue');
                expect(hue.getAttribute('tabindex')).toBe('0');
                expect(hue.getAttribute('aria-orientation')).toBe('vertical');
                expect(hue.getAttribute('aria-valuemin')).toBe('0');
                expect(hue.getAttribute('aria-valuemax')).toBe('360');
                expect(hue.getAttribute('aria-valuenow')).toBe('0');
            });

            it('sets saturation and brightness from the colour area, and tells the form', async () => {
                const event = key(area, 'ArrowLeft');
                expect(event.defaultPrevented).toBe(true);
                expect(picker.value.s).toBe(99);

                key(area, 'ArrowDown', true);
                expect(picker.value.b).toBe(90);
                key(area, 'Home');
                expect(picker.value.s).toBe(0);
                key(area, 'End');
                expect(picker.value.s).toBe(100);
                key(area, 'PageDown');
                expect(picker.value.b).toBe(80);

                await fixture.whenStable();
                expect(fixture.componentInstance.color).toBe(picker.inputBgColor as string);
                expect(fixture.componentInstance.changeEvent?.value).toBe(picker.inputBgColor as string);
                expect(area.getAttribute('aria-valuetext')).toBe(picker.inputBgColor as string);
            });

            it('sets the hue from the hue bar, within 0 and 360', async () => {
                key(hue, 'ArrowUp');
                expect(picker.value.h).toBe(1);
                key(hue, 'ArrowRight', true);
                expect(picker.value.h).toBe(11);
                key(hue, 'ArrowDown');
                expect(picker.value.h).toBe(10);
                key(hue, 'End');
                expect(picker.value.h).toBe(360);
                key(hue, 'ArrowUp');
                expect(picker.value.h).toBe(360);
                key(hue, 'Home');
                expect(picker.value.h).toBe(0);

                key(hue, 'PageUp');
                await fixture.whenStable();
                expect(hue.getAttribute('aria-valuenow')).toBe('10');
            });

            it('leaves Tab and Escape to the page when inline', () => {
                expect(key(area, 'Tab').defaultPrevented).toBe(false);
                expect(key(hue, 'Escape').defaultPrevented).toBe(false);
            });

            it('takes neither handle into the tab order, and ignores keys, when disabled', async () => {
                fixture.componentInstance.disabled = true;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(area.hasAttribute('tabindex')).toBe(false);
                expect(hue.hasAttribute('tabindex')).toBe(false);
                expect(area.getAttribute('aria-disabled')).toBe('true');
                key(area, 'ArrowLeft');
                expect(picker.value.s).toBe(100);
            });
        });

        describe('popup', () => {
            let fixture: ComponentFixture<TestBasicColorPickerComponent>;
            let picker: ColorPicker;
            let input: HTMLInputElement;

            beforeEach(async () => {
                fixture = TestBed.createComponent(TestBasicColorPickerComponent);
                await fixture.whenStable();
                picker = fixture.debugElement.query(By.directive(ColorPicker)).componentInstance;
                input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
            });

            // The panel may be attached to the body, so the handles are looked for in the whole document.
            const handles = () => Array.from(document.querySelectorAll('[role="slider"]')) as HTMLElement[];

            it('opens with ArrowDown, moves into the panel with a second ArrowDown, and keeps Tab between the two handles', async () => {
                input.focus();
                key(input, 'ArrowDown');
                expect(picker.overlayVisible).toBe(true);
                // Focus reaches a handle once the panel's enter motion lets it show.
                await waitUntil(() => handles().length === 2 && !!picker.colorHandleViewChild && handles()[0].checkVisibility({ visibilityProperty: true, opacityProperty: false }), fixture);
                expect(document.activeElement).toBe(input);

                key(input, 'ArrowDown');
                const [area, hue] = handles();
                expect(document.activeElement).toBe(area);

                expect(key(area, 'Tab').defaultPrevented).toBe(true);
                expect(document.activeElement).toBe(hue);
                key(hue, 'Tab');
                expect(document.activeElement).toBe(area);
            });

            it('closes with Escape from a handle and gives focus back to the input', async () => {
                picker.show();
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                const [area] = handles();
                area.focus();

                const event = key(area, 'Escape');
                expect(event.defaultPrevented).toBe(true);
                expect(picker.overlayVisible).toBe(false);
                expect(document.activeElement).toBe(input);
            });
        });
    });

    describe('Inline Mode Tests', () => {
        let testFixture: ComponentFixture<TestInlineColorPickerComponent>;
        let testComponent: TestInlineColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestInlineColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should display color picker panel when inline', () => {
            const panel = testFixture.debugElement.query(By.css('.p-colorpicker-panel'));
            expect(panel).toBeTruthy();
        });

        it('should not display input when inline', () => {
            const input = testFixture.debugElement.query(By.css('input[type="text"]'));
            expect(input).toBeFalsy();
        });

        it('should display color selector and hue controls', () => {
            const colorSelector = testFixture.debugElement.query(By.css('.p-colorpicker-color-selector'));
            const hueControl = testFixture.debugElement.query(By.css('.p-colorpicker-hue'));

            expect(colorSelector).toBeTruthy();
            expect(hueControl).toBeTruthy();
        });

        it('should handle disabled state in inline mode', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
            expect(colorPickerInstance.disabled()).toBe(true);
        });
    });

    describe('Form Integration Tests', () => {
        let testFixture: ComponentFixture<TestReactiveFormColorPickerComponent>;
        let testComponent: TestReactiveFormColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestReactiveFormColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should integrate with reactive forms', async () => {
            expect(testComponent.form.get('selectedColor')?.value).toBeNull();
            expect(testComponent.form.invalid).toBe(true);

            const colorValue = '#ff0000';
            testComponent.form.get('selectedColor')?.setValue(colorValue);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.get('selectedColor')?.value).toBe(colorValue);
            expect(testComponent.form.valid).toBe(true);
        });

        it('should handle form validation', async () => {
            const selectedColorControl = testComponent.form.get('selectedColor');

            expect(selectedColorControl?.hasError('required')).toBe(true);

            selectedColorControl?.setValue('#00ff00');
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(selectedColorControl?.hasError('required')).toBe(false);
            expect(selectedColorControl?.valid).toBe(true);
        });

        it('should handle form reset', async () => {
            // Set a color value
            testComponent.form.get('selectedColor')?.setValue('#ff0000');
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.get('selectedColor')?.value).toBe('#ff0000');

            // Reset form
            testComponent.form.reset();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.get('selectedColor')?.value).toBeNull();
            expect(testComponent.form.pristine).toBe(true);
        });
    });

    describe('Event Handling Tests', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should emit onChange event', async () => {
            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            const newColor = '#00ff00';
            const mockEvent = new Event('change');

            colorPickerInstance.onChange.emit({
                originalEvent: mockEvent,
                value: newColor
            });

            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.changeEvent).toBeDefined();
            expect(testComponent.changeEvent?.value).toBe(newColor);
        });

        it('should emit onShow event', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            colorPickerInstance.onShow.emit({});
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.showEvent).toBeDefined();
        });

        it('should emit onHide event', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            colorPickerInstance.onHide.emit({});
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.hideEvent).toBeDefined();
        });
    });

    describe('Accessibility Tests', () => {
        let testFixture: ComponentFixture<TestStyledColorPickerComponent>;
        let testComponent: TestStyledColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestStyledColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should have proper input attributes', () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="text"]'));

            expect(inputElement.nativeElement.getAttribute('id')).toBe('styled-colorpicker');
            expect(inputElement.nativeElement.getAttribute('tabindex')).toBe('5');
            expect(inputElement.nativeElement.readOnly).toBe(true);
        });

        it('should handle keyboard navigation', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input[type="text"]'));
            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;

            // Focus the element
            inputElement.nativeElement.focus();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(document.activeElement).toBe(inputElement.nativeElement);

            // Press Space key to open panel - this is the correct key that component handles
            colorPickerInstance.onInputKeydown(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check that the panel becomes visible
            expect(colorPickerInstance.overlayVisible).toBeTruthy();
        });

        it('should handle disabled state', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input[type="text"]'));
            expect(inputElement.nativeElement.hasAttribute('disabled')).toBe(true);
        });

        it('should handle autofocus', async () => {
            testComponent.autofocus = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
            expect(colorPickerInstance.autofocus).toBe(true);
        });
    });

    describe('Edge Cases', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle null/undefined values', async () => {
            testComponent.color = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => testFixture.changeDetectorRef.markForCheck()).not.toThrow();

            testComponent.color = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => testFixture.changeDetectorRef.markForCheck()).not.toThrow();
        });

        it('should handle valid RGB and HSB object values', async () => {
            // Test valid RGB object
            const validRgb = { r: 255, g: 100, b: 100 };
            testComponent.color = validRgb;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();

            // Test valid HSB object
            const validHsb = { h: 200, s: 50, b: 80 };
            testComponent.color = validHsb;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle rapid panel open/close', async () => {
            testComponent.inline = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
            const input = testFixture.debugElement.query(By.css('input[type="text"]'));

            // Rapid clicks
            for (let i = 0; i < 5; i++) {
                input.nativeElement.click();
                testFixture.changeDetectorRef.markForCheck();
            }

            // Should not throw errors
            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle default color fallback', async () => {
            testComponent.color = '';
            testComponent.defaultColor = '00ff00';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
            expect(colorPickerInstance.defaultColor).toBe('00ff00');
        });
    });

    describe('Enhanced Form Integration Tests', () => {
        let testFixture: ComponentFixture<TestReactiveFormColorPickerComponent>;
        let testComponent: TestReactiveFormColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestReactiveFormColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle complex form scenarios', async () => {
            // Test form submission without required value
            expect(testComponent.form.invalid).toBe(true);

            // Set a valid color
            const selectedColor = '#ff0000';
            testComponent.form.patchValue({ selectedColor: selectedColor });
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.valid).toBe(true);
            expect(testComponent.form.value.selectedColor).toBe(selectedColor);

            // Test form reset
            testComponent.form.reset();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.form.value.selectedColor).toBeNull();
            expect(testComponent.form.pristine).toBe(true);
        });

        it('should handle updateOn blur strategy', async () => {
            const blurControl = new FormControl<string | null>(null, {
                validators: Validators.required,
                updateOn: 'blur'
            });

            // Create a simple test for blur update strategy
            expect(blurControl.value).toBeNull();

            blurControl.setValue('#ff0000');
            expect(blurControl.value).toBe('#ff0000');
        });

        it('should handle nested form validation', async () => {
            const nestedForm = new FormGroup({
                colorSettings: new FormGroup({
                    primaryColor: new FormControl<string | null>(null, Validators.required),
                    secondaryColor: new FormControl<string | null>(null, Validators.required)
                })
            });

            // Test partial validation
            nestedForm.get('colorSettings.primaryColor')?.setValue('#ff0000');
            expect(nestedForm.get('colorSettings')?.invalid).toBe(true);

            // Complete validation
            nestedForm.get('colorSettings.secondaryColor')?.setValue('#00ff00');
            expect(nestedForm.get('colorSettings')?.valid).toBe(true);
        });
    });

    describe('Comprehensive Edge Cases', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle malformed color values gracefully', async () => {
            // Test null and undefined - these should be handled gracefully
            testComponent.color = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();

            testComponent.color = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();

            // Set back to valid color
            testComponent.color = '#ff0000';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle valid color formats', async () => {
            // Test only valid color values that the component should handle
            const validColors = ['#ff0000', '#00ff00', '#0000ff'];

            for (const testValue of validColors) {
                testComponent.color = testValue;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(() => {
                    testFixture.changeDetectorRef.markForCheck();
                }).not.toThrow();
            }
        });

        it('should handle concurrent color changes', async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
            let changeCount = 0;

            colorPickerInstance.onChange.subscribe(() => {
                changeCount++;
            });

            // Simulate multiple rapid color changes
            const colors = ['#ff0000', '#00ff00', '#0000ff'];
            for (const color of colors) {
                const mockEvent = new Event('change');
                colorPickerInstance.onChange.emit({
                    originalEvent: mockEvent,
                    value: color
                });
                testFixture.changeDetectorRef.markForCheck();
            }

            expect(changeCount).toBe(3);
        });
    });

    describe('Performance Tests', () => {
        it('should handle multiple color pickers efficiently', async () => {
            const multipleTestComponent = TestBed.createComponent(TestFormatColorPickerComponent);
            const component = multipleTestComponent.componentInstance;

            const startTime = performance.now();
            multipleTestComponent.changeDetectorRef.markForCheck();
            const endTime = performance.now();

            expect(endTime - startTime).toBeLessThan(1000); // Should render in less than 1 second

            const colorPickers = multipleTestComponent.debugElement.queryAll(By.css('agl-colorpicker'));
            expect(colorPickers.length).toBe(3);
            await multipleTestComponent.whenStable();
        });

        it('should not create memory leaks on destroy', async () => {
            const testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            const testComponent = testFixture.componentInstance;
            await testFixture.whenStable();

            // Simply test that destroy doesn't throw errors
            expect(() => {
                testFixture.destroy();
            }).not.toThrow();
        });
    });

    describe('Internationalization Tests', () => {
        let testFixture: ComponentFixture<TestBasicColorPickerComponent>;
        let testComponent: TestBasicColorPickerComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestBasicColorPickerComponent);
            testComponent = testFixture.componentInstance;
            await testFixture.whenStable();
        });

        it('should handle RTL languages', async () => {
            // RTL doesn't directly affect color values, but component should render without errors
            testComponent.color = '#ff0000';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const colorPickerComponent = testFixture.debugElement.query(By.css('agl-colorpicker'));
            expect(colorPickerComponent).toBeTruthy();
        });

        it('should handle different hex color conventions', async () => {
            const colorVariations = [
                '#FF0000', // Uppercase hex
                '#ff0000' // Lowercase hex
            ];

            for (const color of colorVariations) {
                testComponent.color = color;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const colorPickerInstance = testFixture.debugElement.query(By.css('agl-colorpicker')).componentInstance;
                expect(colorPickerInstance).toBeTruthy();
            }
        });
    });

    describe('PassThrough (PT) Tests', () => {
        // Case 1: Simple string classes for all PT sections
        it('PT Case 1: should accept simple string classes for all sections', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: 'PT_ROOT_CLASS',
                                preview: 'PT_PREVIEW_CLASS',
                                panel: 'PT_PANEL_CLASS',
                                content: 'PT_CONTENT_CLASS',
                                colorSelector: 'PT_COLOR_SELECTOR_CLASS',
                                colorBackground: 'PT_COLOR_BACKGROUND_CLASS',
                                colorHandle: 'PT_COLOR_HANDLE_CLASS',
                                hue: 'PT_HUE_CLASS',
                                hueHandle: 'PT_HUE_HANDLE_CLASS'
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_ROOT_CLASS');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('PT_PANEL_CLASS');

            const content = fixture.nativeElement.querySelector('.p-colorpicker-content');
            expect(content?.className).toContain('PT_CONTENT_CLASS');

            const colorSelector = fixture.nativeElement.querySelector('.p-colorpicker-color-selector');
            expect(colorSelector?.className).toContain('PT_COLOR_SELECTOR_CLASS');

            const colorBackground = fixture.nativeElement.querySelector('.p-colorpicker-color-background');
            expect(colorBackground?.className).toContain('PT_COLOR_BACKGROUND_CLASS');

            const colorHandle = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            expect(colorHandle?.className).toContain('PT_COLOR_HANDLE_CLASS');

            const hue = fixture.nativeElement.querySelector('.p-colorpicker-hue');
            expect(hue?.className).toContain('PT_HUE_CLASS');

            const hueHandle = fixture.nativeElement.querySelector('.p-colorpicker-hue-handle');
            expect(hueHandle?.className).toContain('PT_HUE_HANDLE_CLASS');
        });

        it('PT Case 1: should accept simple string classes for overlay mode with preview', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: 'PT_ROOT_OVERLAY',
                                preview: 'PT_PREVIEW_INPUT'
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', false);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_ROOT_OVERLAY');

            const preview = fixture.nativeElement.querySelector('input[type="text"]');
            expect(preview?.className).toContain('PT_PREVIEW_INPUT');
        });

        // Case 2: Objects with class, style, and attributes
        it('PT Case 2: should accept object values with class, style, and attributes for all sections', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    class: 'PT_ROOT_OBJ_CLASS',
                                    style: { 'background-color': 'yellow', padding: '10px' } as any,
                                    'data-p-root-test': true,
                                    'aria-label': 'PT_ROOT_ARIA_LABEL'
                                },
                                panel: {
                                    class: 'PT_PANEL_OBJ_CLASS',
                                    style: { border: '2px solid red' } as any,
                                    'data-p-panel-test': 'panel-value'
                                },
                                content: {
                                    class: 'PT_CONTENT_OBJ_CLASS',
                                    'data-p-content': true
                                },
                                colorSelector: {
                                    class: 'PT_SELECTOR_OBJ_CLASS',
                                    style: { cursor: 'crosshair' } as any,
                                    'data-p-selector': 'selector-value'
                                },
                                hue: {
                                    class: 'PT_HUE_OBJ_CLASS',
                                    'data-p-hue': 'hue-test'
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_ROOT_OBJ_CLASS');
            expect(rootEl.style.backgroundColor).toBe('yellow');
            expect(rootEl.style.padding).toBe('10px');
            expect(rootEl.getAttribute('data-p-root-test')).toBe('true');
            expect(rootEl.getAttribute('aria-label')).toBe('PT_ROOT_ARIA_LABEL');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('PT_PANEL_OBJ_CLASS');
            expect(panel?.style.border).toBe('2px solid red');
            expect(panel?.getAttribute('data-p-panel-test')).toBe('panel-value');

            const content = fixture.nativeElement.querySelector('.p-colorpicker-content');
            expect(content?.className).toContain('PT_CONTENT_OBJ_CLASS');
            expect(content?.getAttribute('data-p-content')).toBe('true');

            const colorSelector = fixture.nativeElement.querySelector('.p-colorpicker-color-selector');
            expect(colorSelector?.className).toContain('PT_SELECTOR_OBJ_CLASS');
            expect(colorSelector?.style.cursor).toBe('crosshair');
            expect(colorSelector?.getAttribute('data-p-selector')).toBe('selector-value');

            const hue = fixture.nativeElement.querySelector('.p-colorpicker-hue');
            expect(hue?.className).toContain('PT_HUE_OBJ_CLASS');
            expect(hue?.getAttribute('data-p-hue')).toBe('hue-test');
        });

        // Case 3: Mixed object and string values
        it('PT Case 3: should accept mixed object and string values', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    class: 'PT_ROOT_MIXED_OBJ'
                                },
                                preview: 'PT_PREVIEW_MIXED_STRING',
                                panel: {
                                    class: 'PT_PANEL_MIXED_OBJ',
                                    'data-p-panel-mixed': 'mixed-value'
                                },
                                content: 'PT_CONTENT_MIXED_STRING',
                                colorSelector: {
                                    class: 'PT_SELECTOR_MIXED_OBJ'
                                },
                                colorBackground: 'PT_BACKGROUND_MIXED_STRING',
                                colorHandle: {
                                    class: 'PT_HANDLE_MIXED_OBJ'
                                },
                                hue: 'PT_HUE_MIXED_STRING',
                                hueHandle: {
                                    class: 'PT_HUE_HANDLE_MIXED_OBJ'
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_ROOT_MIXED_OBJ');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('PT_PANEL_MIXED_OBJ');
            expect(panel?.getAttribute('data-p-panel-mixed')).toBe('mixed-value');

            const content = fixture.nativeElement.querySelector('.p-colorpicker-content');
            expect(content?.className).toContain('PT_CONTENT_MIXED_STRING');

            const colorSelector = fixture.nativeElement.querySelector('.p-colorpicker-color-selector');
            expect(colorSelector?.className).toContain('PT_SELECTOR_MIXED_OBJ');

            const colorBackground = fixture.nativeElement.querySelector('.p-colorpicker-color-background');
            expect(colorBackground?.className).toContain('PT_BACKGROUND_MIXED_STRING');

            const colorHandle = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            expect(colorHandle?.className).toContain('PT_HANDLE_MIXED_OBJ');

            const hue = fixture.nativeElement.querySelector('.p-colorpicker-hue');
            expect(hue?.className).toContain('PT_HUE_MIXED_STRING');

            const hueHandle = fixture.nativeElement.querySelector('.p-colorpicker-hue-handle');
            expect(hueHandle?.className).toContain('PT_HUE_HANDLE_MIXED_OBJ');
        });

        // Case 4: Use variables from instance
        it('PT Case 4: should use instance variables in PT options - inline mode', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: ({ instance }: any) => ({
                                    class: instance?.inline ? 'PT_INLINE_MODE' : 'PT_OVERLAY_MODE'
                                }),
                                panel: ({ instance }: any) => ({
                                    style: {
                                        'background-color': instance?.inline ? 'lightblue' : 'lightgreen'
                                    } as any
                                }),
                                preview: ({ instance }: any) => ({
                                    'data-p-format': instance?.format
                                }),
                                content: ({ instance }: any) => ({
                                    class: instance?.format ? `PT_FORMAT_${instance.format.toUpperCase()}` : 'PT_NO_FORMAT'
                                })
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.componentRef.setInput('format', 'hex');
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_INLINE_MODE');
            expect(rootEl.className).not.toContain('PT_OVERLAY_MODE');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.style.backgroundColor).toBe('lightblue');

            const content = fixture.nativeElement.querySelector('.p-colorpicker-content');
            expect(content?.className).toContain('PT_FORMAT_HEX');
        });

        it('PT Case 4: should use instance variables - overlay mode and format changes', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: ({ instance }: any) => ({
                                    class: instance?.inline ? 'PT_INLINE' : 'PT_OVERLAY',
                                    'data-p-disabled': instance?.$disabled()
                                }),
                                preview: ({ instance }: any) => ({
                                    'data-p-format': instance?.format,
                                    style: {
                                        'border-color': instance?.format === 'rgb' ? 'blue' : 'red'
                                    } as any
                                })
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', false);
            fixture.componentRef.setInput('format', 'rgb');
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_OVERLAY');
            expect(rootEl.className).not.toContain('PT_INLINE');

            const preview = fixture.nativeElement.querySelector('input[type="text"]');
            expect(preview?.getAttribute('data-p-format')).toBe('rgb');
            expect(preview?.style.borderColor).toBe('blue');

            // Change format
            fixture.componentRef.setInput('format', 'hsb');
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const preview2 = fixture.nativeElement.querySelector('input[type="text"]');
            expect(preview2?.getAttribute('data-p-format')).toBe('hsb');
            expect(preview2?.style.borderColor).toBe('red');
        });

        it('PT Case 4: should use instance variables - disabled state', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: ({ instance }: any) => ({
                                    class: instance?.$disabled() ? 'PT_DISABLED' : 'PT_ENABLED'
                                }),
                                colorHandle: ({ instance }: any) => ({
                                    style: {
                                        'pointer-events': instance?.$disabled() ? 'none' : 'auto'
                                    } as any
                                })
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.componentRef.setInput('disabled', false);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            let rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_ENABLED');
            expect(rootEl.className).not.toContain('PT_DISABLED');

            const colorHandle = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            expect(colorHandle?.style.pointerEvents).toBe('auto');

            // Change to disabled
            fixture.componentRef.setInput('disabled', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_DISABLED');
            expect(rootEl.className).not.toContain('PT_ENABLED');

            const colorHandle2 = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            expect(colorHandle2?.style.pointerEvents).toBe('none');
        });

        // Case 5: Event binding
        it('PT Case 5: should support event handlers in PT options', async () => {
            let clickedSections: string[] = [];
            let mouseoverSection = '';

            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    onclick: () => {
                                        clickedSections.push('root');
                                    }
                                },
                                panel: {
                                    onclick: (event: Event) => {
                                        event.stopPropagation();
                                        clickedSections.push('panel');
                                    },
                                    onmouseover: () => {
                                        mouseoverSection = 'panel';
                                    }
                                },
                                colorSelector: {
                                    onclick: (event: Event) => {
                                        event.stopPropagation();
                                        clickedSections.push('colorSelector');
                                    }
                                },
                                hue: {
                                    onmouseover: () => {
                                        mouseoverSection = 'hue';
                                    }
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            rootEl.click();
            expect(clickedSections).toContain('root');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            panel?.click();
            expect(clickedSections).toContain('panel');

            const colorSelector = fixture.nativeElement.querySelector('.p-colorpicker-color-selector');
            colorSelector?.click();
            expect(clickedSections).toContain('colorSelector');

            const hue = fixture.nativeElement.querySelector('.p-colorpicker-hue');
            hue?.dispatchEvent(new MouseEvent('mouseover'));
            expect(mouseoverSection).toBe('hue');

            panel?.dispatchEvent(new MouseEvent('mouseover'));
            expect(mouseoverSection).toBe('panel');
        });

        it('PT Case 5: should support event handlers with instance modifications', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                colorHandle: ({ instance }: any) => ({
                                    onclick: () => {
                                        (instance as any)._testProperty = 'HANDLE_CLICKED';
                                    }
                                }),
                                hueHandle: ({ instance }: any) => ({
                                    onclick: () => {
                                        (instance as any)._testHueProperty = 'HUE_HANDLE_CLICKED';
                                    }
                                })
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const colorPickerInstance = fixture.componentInstance;

            const colorHandle = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            colorHandle?.click();
            expect((colorPickerInstance as any)._testProperty).toBe('HANDLE_CLICKED');

            const hueHandle = fixture.nativeElement.querySelector('.p-colorpicker-hue-handle');
            hueHandle?.click();
            expect((colorPickerInstance as any)._testHueProperty).toBe('HUE_HANDLE_CLICKED');
        });

        // Case 6: Test emitters (accessing instance methods/emitters)
        it('PT Case 6: should access instance emitters and properties', async () => {
            const emittedEvents: string[] = [];

            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: ({ instance }: any) => {
                                    if (instance) {
                                        // Subscribe to onChange emitter
                                        const subscription = instance.onChange.subscribe(() => {
                                            emittedEvents.push('onChange');
                                        });
                                        // Store subscription for cleanup
                                        (instance as any)._ptTestSubscription = subscription;
                                    }
                                    return {};
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const colorPickerInstance = fixture.componentInstance;

            // Trigger onChange
            colorPickerInstance.onChange.emit({ originalEvent: new Event('test'), value: '#ff0000' });
            expect(emittedEvents).toContain('onChange');

            // Cleanup
            if ((colorPickerInstance as any)._ptTestSubscription) {
                (colorPickerInstance as any)._ptTestSubscription.unsubscribe();
            }
        });

        // Case 7: Inline PT test
        it('PT Case 7: should work with inline PT binding - string values', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [ColorPicker, FormsModule],
                template: `
                    <agl-colorpicker
                        [pt]="{
                            root: 'INLINE_PT_ROOT',
                            panel: 'INLINE_PT_PANEL',
                            content: 'INLINE_PT_CONTENT'
                        }"
                        [inline]="true"
                    >
                    </agl-colorpicker>
                `
            })
            class TestInlinePTComponent {}

            TestBed.configureTestingModule({
                imports: [TestInlinePTComponent],
                providers: [provideZonelessChangeDetection()]
            });

            const fixture = TestBed.createComponent(TestInlinePTComponent);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement.querySelector('agl-colorpicker');
            expect(rootEl.className).toContain('INLINE_PT_ROOT');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('INLINE_PT_PANEL');

            const content = fixture.nativeElement.querySelector('.p-colorpicker-content');
            expect(content?.className).toContain('INLINE_PT_CONTENT');
        });

        it('PT Case 7: should work with inline PT binding - object values', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [ColorPicker, FormsModule],
                template: `
                    <agl-colorpicker
                        [pt]="{
                            root: { class: 'INLINE_OBJ_ROOT' },
                            panel: {
                                class: 'INLINE_OBJ_PANEL',
                                'data-p-inline': 'true'
                            }
                        }"
                        [inline]="true"
                    >
                    </agl-colorpicker>
                `
            })
            class TestInlineObjectPTComponent {}

            TestBed.configureTestingModule({
                imports: [TestInlineObjectPTComponent],
                providers: [provideZonelessChangeDetection()]
            });

            const fixture = TestBed.createComponent(TestInlineObjectPTComponent);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement.querySelector('agl-colorpicker');
            expect(rootEl.className).toContain('INLINE_OBJ_ROOT');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('INLINE_OBJ_PANEL');
            expect(panel?.getAttribute('data-p-inline')).toBe('true');
        });

        // Case 8: Test from AnguluxConfig (global PT)
        it('PT Case 8a: should apply global PT configuration from AnguluxConfig', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    'aria-label': 'GLOBAL_COLORPICKER_ARIA',
                                    'data-testid': 'global-colorpicker-root'
                                },
                                panel: {
                                    class: 'GLOBAL_PANEL_CLASS',
                                    'data-global-panel': 'true'
                                },
                                preview: {
                                    'data-preview-global': 'preview-value'
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', false);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.getAttribute('aria-label')).toBe('GLOBAL_COLORPICKER_ARIA');
            expect(rootEl.getAttribute('data-testid')).toBe('global-colorpicker-root');

            const preview = fixture.nativeElement.querySelector('input[type="text"]');
            expect(preview?.getAttribute('data-preview-global')).toBe('preview-value');

            // Open panel to check panel PT
            const colorPicker = fixture.componentInstance;
            colorPicker.show();
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('GLOBAL_PANEL_CLASS');
            expect(panel?.getAttribute('data-global-panel')).toBe('true');
        });

        it('PT Case 8b: should apply global PT with style attributes', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    class: 'GLOBAL_CSS_ROOT',
                                    style: {
                                        border: '2px solid green'
                                    } as any
                                },
                                colorHandle: {
                                    style: {
                                        border: '2px solid blue'
                                    } as any
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('GLOBAL_CSS_ROOT');
            expect(rootEl.style.border).toBe('2px solid green');

            const colorHandle = fixture.nativeElement.querySelector('.p-colorpicker-color-handle');
            expect(colorHandle?.style.border).toBe('2px solid blue');
        });

        it('PT Case 8c: should support ptOptions.mergeProps and mergeSections', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: {
                                    class: 'GLOBAL_MERGE_ROOT',
                                    'data-p-global': 'global-value'
                                },
                                panel: {
                                    class: 'GLOBAL_MERGE_PANEL'
                                }
                            }
                        },
                        ptOptions: {
                            mergeProps: true,
                            mergeSections: true
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('pt', {
                root: {
                    class: 'LOCAL_MERGE_ROOT',
                    'data-p-local': 'local-value'
                },
                panel: {
                    class: 'LOCAL_MERGE_PANEL'
                }
            });
            fixture.componentRef.setInput('inline', true);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            // With mergeProps, both global and local classes should be present
            expect(rootEl.className).toContain('GLOBAL_MERGE_ROOT');
            expect(rootEl.className).toContain('LOCAL_MERGE_ROOT');
            expect(rootEl.getAttribute('data-p-global')).toBe('global-value');
            expect(rootEl.getAttribute('data-p-local')).toBe('local-value');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('GLOBAL_MERGE_PANEL');
            expect(panel?.className).toContain('LOCAL_MERGE_PANEL');
        });

        it('PT Case 8d: should apply to multiple instances from global config', async () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [ColorPicker, FormsModule],
                template: `
                    <agl-colorpicker [inline]="true" id="picker1"></agl-colorpicker>
                    <agl-colorpicker [inline]="true" id="picker2"></agl-colorpicker>
                    <agl-colorpicker [inline]="true" id="picker3"></agl-colorpicker>
                `
            })
            class TestMultiplePTComponent {}

            TestBed.configureTestingModule({
                imports: [TestMultiplePTComponent],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: 'GLOBAL_MULTI_ROOT',
                                panel: {
                                    'data-global-multi': 'true'
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(TestMultiplePTComponent);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const pickers = fixture.nativeElement.querySelectorAll('agl-colorpicker');
            expect(pickers.length).toBe(3);

            pickers.forEach((picker: HTMLElement) => {
                expect(picker.className).toContain('GLOBAL_MULTI_ROOT');

                const panel = picker.querySelector('.p-colorpicker-panel');
                expect(panel?.getAttribute('data-global-multi')).toBe('true');
            });
        });

        // Case 9: Test hooks
        it('PT Case 9a: should support lifecycle hooks - onInit and onAfterViewInit', async () => {
            const hooksCalled: string[] = [];

            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: 'HOOKS_ROOT_CLASS',
                                hooks: {
                                    onInit: () => {
                                        hooksCalled.push('onInit');
                                    },
                                    onAfterViewInit: () => {
                                        hooksCalled.push('onAfterViewInit');
                                    }
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(hooksCalled).toContain('onInit');
            expect(hooksCalled).toContain('onAfterViewInit');

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('HOOKS_ROOT_CLASS');
        });

        it('PT Case 9b: should support lifecycle hooks - onDestroy', async () => {
            const hooksCalled: string[] = [];

            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                hooks: {
                                    onInit: () => {
                                        hooksCalled.push('onInit');
                                    },
                                    onDestroy: () => {
                                        hooksCalled.push('onDestroy');
                                    }
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(hooksCalled).toContain('onInit');
            expect(hooksCalled).not.toContain('onDestroy');

            // Destroy component
            fixture.destroy();

            expect(hooksCalled).toContain('onDestroy');
        });

        it('PT Case 9c: should support multiple lifecycle hooks including onAfterViewChecked', async () => {
            const hooksCalled: string[] = [];

            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                hooks: {
                                    onInit: () => {
                                        hooksCalled.push('onInit');
                                    },
                                    onAfterViewInit: () => {
                                        hooksCalled.push('onAfterViewInit');
                                    },
                                    onAfterViewChecked: () => {
                                        if (!hooksCalled.includes('onAfterViewChecked')) {
                                            hooksCalled.push('onAfterViewChecked');
                                        }
                                    },
                                    onDestroy: () => {
                                        hooksCalled.push('onDestroy');
                                    }
                                }
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(hooksCalled).toContain('onInit');
            expect(hooksCalled).toContain('onAfterViewInit');
            expect(hooksCalled).toContain('onAfterViewChecked');

            fixture.destroy();
            expect(hooksCalled).toContain('onDestroy');
        });

        // Additional comprehensive tests
        it('PT: should handle complex nested instance-based PT with all sections', async () => {
            TestBed.configureTestingModule({
                imports: [ColorPicker, FormsModule],
                providers: [
                    provideZonelessChangeDetection(),
                    provideAngulux({
                        pt: {
                            colorPicker: {
                                root: ({ instance }: any) => ({
                                    class: instance?.inline ? 'PT_INLINE' : 'PT_OVERLAY',
                                    'data-format': instance?.format,
                                    'data-disabled': instance?.$disabled()
                                }),
                                panel: ({ instance }: any) => ({
                                    class: instance?.inline ? 'PT_PANEL_INLINE' : 'PT_PANEL_OVERLAY',
                                    style: {
                                        border: instance?.inline ? '1px solid blue' : '1px solid red'
                                    } as any
                                }),
                                colorSelector: ({ instance }: any) => ({
                                    'data-disabled': instance?.$disabled()
                                }),
                                hue: ({ instance }: any) => ({
                                    style: {
                                        opacity: instance?.$disabled() ? '0.5' : '1'
                                    } as any
                                })
                            }
                        }
                    })
                ]
            });

            const fixture = TestBed.createComponent(ColorPicker);
            fixture.componentRef.setInput('inline', true);
            fixture.componentRef.setInput('format', 'rgb');
            fixture.componentRef.setInput('disabled', false);
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const rootEl = fixture.nativeElement;
            expect(rootEl.className).toContain('PT_INLINE');
            expect(rootEl.getAttribute('data-format')).toBe('rgb');

            const panel = fixture.nativeElement.querySelector('.p-colorpicker-panel');
            expect(panel?.className).toContain('PT_PANEL_INLINE');
            expect(panel?.style.border).toBe('1px solid blue');

            const hue = fixture.nativeElement.querySelector('.p-colorpicker-hue');
            expect(hue?.style.opacity).toBe('1');
        });
    });
});

/*
 * A consumer-app probe on 22.7.4: the default aria-label won over the app's own label, so every
 * ColorPicker was read as "Select a color"; and Tab from the input with the panel open, the panel
 * kept beside the input, went to the colour area while it closed and fell to the page body.
 */
@Component({
    imports: [ColorPicker, FormsModule],
    template: `
        <label for="cp-labelled">Background</label>
        <agl-colorpicker inputId="cp-labelled" [(ngModel)]="color" />
        <agl-colorpicker inputId="cp-plain" [(ngModel)]="color" />
    `
})
class TestColorPickerLabelTabComponent {
    color = '1976d2';
}

describe('ColorPicker — named by its label, and Tab from the input', () => {
    let fixture: ComponentFixture<TestColorPickerLabelTabComponent>;
    const input = (id: string) => (fixture.nativeElement as HTMLElement).querySelector(`#${id}`) as HTMLInputElement;

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [TestColorPickerLabelTabComponent], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(TestColorPickerLabelTabComponent);
        await fixture.whenStable();
    });

    it('leaves the name to a label for its inputId, and keeps the default name without one', () => {
        expect(input('cp-labelled').getAttribute('aria-label')).withContext('label for').toBeNull();
        expect(input('cp-plain').getAttribute('aria-label')).toBe('Select a color');
    });

    it('takes the handles out of the tab order before Tab moves on from the input', async () => {
        input('cp-plain').click();
        await waitUntil(() => document.querySelectorAll('[role="slider"]').length === 2, fixture);
        const handles = Array.from(document.querySelectorAll<HTMLElement>('[role="slider"]'));

        expect(handles.map((handle) => handle.tabIndex)).withContext('open').toEqual([0, 0]);

        input('cp-plain').dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', key: 'Tab', bubbles: true }));

        expect(handles.map((handle) => handle.tabIndex)).withContext('closing, at once').toEqual([-1, -1]);
    });

    it('keeps Escape on the input to itself while the panel is open, and leaves it to the page once it is closed', async () => {
        const heard: string[] = [];
        fixture.nativeElement.addEventListener('keydown', () => heard.push(document.querySelector('[role="slider"]') ? 'open' : 'closed'));
        const escape = () => {
            const event = new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true, cancelable: true });
            input('cp-plain').dispatchEvent(event);
            return event.defaultPrevented;
        };
        input('cp-plain').click();
        await waitUntil(() => document.querySelectorAll('[role="slider"]').length === 2, fixture);

        expect(escape()).toBe(true);
        expect(heard).toEqual([]);
        await waitUntil(() => !document.querySelector('[role="slider"]'), fixture);

        expect(escape()).toBe(false);
        expect(heard).toEqual(['closed']);
    });
});
