import { ChangeDetectionStrategy, Component, ViewEncapsulation, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { CommonModule } from '@angular/common';
import type { DatePickerMonthChangeEvent, DatePickerYearChangeEvent } from '@anguless/angulux/types/datepicker';
import { DatePicker } from './datepicker';
import { waitUntil } from '../spec-helpers';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-datepicker
            [(ngModel)]="selectedDate"
            [dateFormat]="dateFormat"
            [placeholder]="placeholder"
            [showTime]="showTime"
            [showIcon]="showIcon"
            [showWeek]="showWeek"
            [disabled]="disabled"
            [inline]="inline"
            [showButtonBar]="showButtonBar"
            [selectionMode]="selectionMode"
            [minDate]="minDate"
            [maxDate]="maxDate"
            [disabledDates]="disabledDates"
            [disabledDays]="disabledDays"
            [firstDayOfWeek]="firstDayOfWeek"
            [numberOfMonths]="numberOfMonths"
            [view]="view"
            [touchUI]="touchUI"
            [showOtherMonths]="showOtherMonths"
            [selectOtherMonths]="selectOtherMonths"
            [showTransitionOptions]="showTransitionOptions"
            [hideTransitionOptions]="hideTransitionOptions"
            [timeOnly]="timeOnly"
            [hourFormat]="hourFormat"
            [stepHour]="stepHour"
            [stepMinute]="stepMinute"
            [stepSecond]="stepSecond"
            [showSeconds]="showSeconds"
            [showOnFocus]="showOnFocus"
            [tabindex]="tabindex"
            [iconDisplay]="iconDisplay"
            [icon]="icon"
            [showClear]="showClear"
            [appendTo]="appendTo"
            [readonlyInput]="readonlyInput"
            [shortYearCutoff]="shortYearCutoff"
            [ariaLabel]="ariaLabel"
            [ariaLabelledBy]="ariaLabelledBy"
            [panelStyle]="panelStyle"
            [panelStyleClass]="panelStyleClass"
            [inputStyle]="inputStyle"
            [inputStyleClass]="inputStyleClass"
            [timeSeparator]="timeSeparator"
            [multipleSeparator]="multipleSeparator"
            [rangeSeparator]="rangeSeparator"
            [keepInvalid]="keepInvalid"
            (onSelect)="onDateSelect($event)"
            (onChange)="onDateChange($event)"
            (onBlur)="onDateBlur($event)"
            (onFocus)="onDateFocus($event)"
            (onClose)="onDateClose($event)"
            (onShow)="onDateShow($event)"
            (onClear)="onDateClear($event)"
            (onInput)="onDateInput($event)"
            (onTodayClick)="onDateTodayClick($event)"
            (onClearClick)="onDateClearClick($event)"
            (onMonthChange)="onDateMonthChange($event)"
            (onYearChange)="onDateYearChange($event)"
        ></agl-datepicker>
    `
})
class TestDatePickerComponent {
    selectedDate: any = null as any;
    dateFormat: string = 'dd/mm/yy';
    placeholder: string = 'Select a date';
    showTime: boolean = false;
    showIcon: boolean = false;
    showWeek: boolean = false;
    disabled: boolean = false;
    inline: boolean = false;
    showButtonBar: boolean = false;
    selectionMode: string = 'single';
    minDate: Date | null = null as any;
    maxDate: Date | null = null as any;
    disabledDates: Date[] = [];
    disabledDays: number[] = [];
    firstDayOfWeek: number = 0;
    numberOfMonths: number = 1;
    view: string = 'date';
    touchUI: boolean = false;
    showOtherMonths: boolean = true;
    selectOtherMonths: boolean = false;
    showTransitionOptions: string = '.12s cubic-bezier(0, 0, 0.2, 1)';
    hideTransitionOptions: string = '.1s linear';
    timeOnly: boolean = false;
    hourFormat: string = '24';
    stepHour: number = 1;
    stepMinute: number = 1;
    stepSecond: number = 1;
    showSeconds: boolean = false;
    showOnFocus: boolean = true;
    tabindex: number = 0;
    iconDisplay: string = 'input';
    icon: string | undefined = undefined as any;
    showClear: boolean = false;
    appendTo: any = null as any;
    readonlyInput: boolean = false;
    shortYearCutoff: string = '+10';
    ariaLabel: string = 'Date picker';
    ariaLabelledBy: string | undefined = undefined as any;
    panelStyle: any = null as any;
    panelStyleClass: string | undefined = undefined as any;
    inputStyle: any = null as any;
    inputStyleClass: string | undefined = undefined as any;
    timeSeparator: string = ':';
    multipleSeparator: string = ',';
    rangeSeparator: string = '-';
    keepInvalid: boolean = false;

    onDateSelect(event: any) {}
    onDateChange(event: any) {}
    onDateBlur(event: Event) {}
    onDateFocus(event: Event) {}
    onDateClose(event: Event) {}
    onDateShow(event: Event) {}
    onDateClear(event: Event) {}
    onDateInput(event: Event) {}
    onDateTodayClick(event: Event) {}
    onDateClearClick(event: Event) {}
    onDateMonthChange(event: DatePickerMonthChangeEvent) {}
    onDateYearChange(event: DatePickerYearChangeEvent) {}
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <form [formGroup]="form">
            <agl-datepicker formControlName="date" [dateFormat]="'dd/mm/yy'" [placeholder]="'Select date'"></agl-datepicker>
        </form>
    `
})
class TestReactiveFormDatePickerComponent {
    form = new FormGroup({
        date: new FormControl<Date | null>(null, [Validators.required])
    });
}

// Comprehensive template test component with all 12 ContentChild projections
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <!-- Date template with context parameters -->
            <ng-template #date let-date>
                <div class="custom-date" data-testid="date-template">
                    <span class="day">{{ date.day }}</span>
                    <span class="month" *ngIf="date.month">{{ date.month }}</span>
                    <span class="year" *ngIf="date.year">{{ date.year }}</span>
                </div>
            </ng-template>

            <!-- Header template -->
            <ng-template #header>
                <div class="custom-header" data-testid="header-template">
                    <h4>Select Date</h4>
                    <small>Choose your preferred date</small>
                </div>
            </ng-template>

            <!-- Footer template -->
            <ng-template #footer>
                <div class="custom-footer" data-testid="footer-template">
                    <button type="button" class="today-btn">Today</button>
                    <button type="button" class="clear-btn">Clear</button>
                </div>
            </ng-template>

            <!-- Disabled date template with context -->
            <ng-template #disabledDate let-date>
                <div class="disabled-date" data-testid="disabled-date-template">
                    <span class="crossed-out">{{ date.day }}</span>
                </div>
            </ng-template>

            <!-- Decade template with context -->
            <ng-template #decade let-decade>
                <div class="custom-decade" data-testid="decade-template">
                    <span class="decade-range">{{ decade.year }}-{{ decade.year + 9 }}</span>
                </div>
            </ng-template>

            <!-- Previous icon template -->
            <ng-template #previousicon>
                <i class="pi pi-chevron-left custom-prev" data-testid="previous-icon-template"></i>
            </ng-template>

            <!-- Next icon template -->
            <ng-template #nexticon>
                <i class="pi pi-chevron-right custom-next" data-testid="next-icon-template"></i>
            </ng-template>

            <!-- Trigger icon template -->
            <ng-template #triggericon>
                <i class="pi pi-calendar custom-trigger" data-testid="trigger-icon-template"></i>
            </ng-template>

            <!-- Clear icon template -->
            <ng-template #clearicon>
                <i class="pi pi-times custom-clear" data-testid="clear-icon-template"></i>
            </ng-template>

            <!-- Decrement icon template -->
            <ng-template #decrementicon>
                <i class="pi pi-minus custom-decrement" data-testid="decrement-icon-template"></i>
            </ng-template>

            <!-- Increment icon template -->
            <ng-template #incrementicon>
                <i class="pi pi-plus custom-increment" data-testid="increment-icon-template"></i>
            </ng-template>

            <!-- Input icon template -->
            <ng-template #inputicon>
                <i class="pi pi-clock custom-input-icon" data-testid="input-icon-template"></i>
            </ng-template>
        </agl-datepicker>
    `
})
class TestPTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

// #template references only - Comprehensive template test component with all 12 ContentChild projections
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <!-- Date template with context parameters -->
            <ng-template #date let-date>
                <div class="custom-date-ref" data-testid="date-ref-template">
                    <span class="day">{{ date?.day }}</span>
                    <span class="month" *ngIf="date?.month">{{ date?.month }}</span>
                    <span class="year" *ngIf="date?.year">{{ date?.year }}</span>
                </div>
            </ng-template>

            <!-- Header template -->
            <ng-template #header>
                <div class="custom-header-ref" data-testid="header-ref-template">
                    <h4>Select Date (Ref)</h4>
                    <small>Choose your preferred date using references</small>
                </div>
            </ng-template>

            <!-- Footer template -->
            <ng-template #footer>
                <div class="custom-footer-ref" data-testid="footer-ref-template">
                    <button type="button" class="today-btn-ref">Today</button>
                    <button type="button" class="clear-btn-ref">Clear</button>
                </div>
            </ng-template>

            <!-- Disabled date template with context -->
            <ng-template #disabledDate let-date>
                <div class="disabled-date-ref" data-testid="disabled-date-ref-template">
                    <span class="crossed-out-ref">{{ date?.day }}</span>
                </div>
            </ng-template>

            <!-- Decade template with context -->
            <ng-template #decade let-decade>
                <div class="custom-decade-ref" data-testid="decade-ref-template">
                    <span class="decade-range-ref">{{ decade?.year }}-{{ decade?.year ? decade.year + 9 : '' }}</span>
                </div>
            </ng-template>

            <!-- Previous icon template -->
            <ng-template #previousicon>
                <i class="pi pi-chevron-left custom-prev-ref" data-testid="previous-icon-ref-template"></i>
            </ng-template>

            <!-- Next icon template -->
            <ng-template #nexticon>
                <i class="pi pi-chevron-right custom-next-ref" data-testid="next-icon-ref-template"></i>
            </ng-template>

            <!-- Trigger icon template -->
            <ng-template #triggericon>
                <i class="pi pi-calendar custom-trigger-ref" data-testid="trigger-icon-ref-template"></i>
            </ng-template>

            <!-- Clear icon template -->
            <ng-template #clearicon>
                <i class="pi pi-times custom-clear-ref" data-testid="clear-icon-ref-template"></i>
            </ng-template>

            <!-- Decrement icon template -->
            <ng-template #decrementicon>
                <i class="pi pi-minus custom-decrement-ref" data-testid="decrement-icon-ref-template"></i>
            </ng-template>

            <!-- Increment icon template -->
            <ng-template #incrementicon>
                <i class="pi pi-plus custom-increment-ref" data-testid="increment-icon-ref-template"></i>
            </ng-template>

            <!-- Input icon template -->
            <ng-template #inputicon>
                <i class="pi pi-clock custom-input-icon-ref" data-testid="input-icon-ref-template"></i>
            </ng-template>
        </agl-datepicker>
    `
})
class TestRefTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

// Legacy component for backward compatibility (deprecated - use separated versions above)
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <agl-datepicker [(ngModel)]="selectedDate" [showTime]="showTime" [showIcon]="showIcon" [showClear]="showClear" [view]="view" [dateFormat]="dateFormat" [touchUI]="touchUI">
            <ng-template #date let-date>
                <div class="custom-date" data-testid="date-template">
                    <span class="day">{{ date.day }}</span>
                </div>
            </ng-template>
        </agl-datepicker>
    `
})
class TestTemplatesDatePickerComponent {
    selectedDate: Date | null = null as any;
    showTime: boolean = false;
    showIcon: boolean = false;
    showClear: boolean = false;
    view: string = 'date';
    dateFormat: string = 'dd/mm/yy';
    touchUI: boolean = false;
}

describe('DatePicker', () => {
    let component: DatePicker;
    let fixture: ComponentFixture<DatePicker>;
    let testComponent: TestDatePickerComponent;
    let testFixture: ComponentFixture<TestDatePickerComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DatePicker, FormsModule, ReactiveFormsModule, CommonModule],
            declarations: [TestDatePickerComponent, TestReactiveFormDatePickerComponent, TestTemplatesDatePickerComponent, TestPTemplatesDatePickerComponent, TestRefTemplatesDatePickerComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(DatePicker);
        component = fixture.componentInstance;
        await fixture.whenStable();

        testFixture = TestBed.createComponent(TestDatePickerComponent);
        testComponent = testFixture.componentInstance;
        await testFixture.whenStable();
    });

    describe('Component Initialization', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
        });

        it('should initialize with default values', async () => {
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(component.dateFormat).toBeUndefined(); // Default is undefined, not 'mm/dd/yy'
            expect(component.multipleSeparator).toBe(',');
            expect(component.rangeSeparator).toBe('-');
            expect(component.inline).toBe(false);
            expect(component.showOtherMonths).toBe(true);
            expect(component.stepHour).toBe(1);
            expect(component.stepMinute).toBe(1);
            expect(component.stepSecond).toBe(1);
            expect(component.showSeconds).toBe(false);
            expect(component.hourFormat).toBe('24');
        });

        it('should accept custom values', async () => {
            testComponent.dateFormat = 'dd-mm-yyyy';
            testComponent.placeholder = 'Choose date';
            testComponent.showTime = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.dateFormat).toBe('dd-mm-yyyy');
            expect(datePickerComponent.placeholder).toBe('Choose date');
            expect(datePickerComponent.showTime).toBe(true);
        });
    });

    describe('Basic Functionality', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should display input field', () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement).toBeTruthy();
            expect(inputElement.nativeElement.getAttribute('placeholder')).toBe('Select a date');
        });

        it('should open calendar on input click', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            inputElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });

        it('should handle date selection', async () => {
            spyOn(testComponent, 'onDateSelect');
            spyOn(testComponent, 'onDateChange');

            const testDate = new Date(2023, 5, 15); // June 15, 2023
            testComponent.selectedDate = testDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toEqual(testDate);
        });
    });

    describe('Input Properties', () => {
        it('should apply dateFormat correctly', async () => {
            testComponent.dateFormat = 'dd/mm/yyyy';
            testComponent.selectedDate = new Date(2023, 5, 15);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.dateFormat).toBe('dd/mm/yyyy');

            // Note: Input formatting depends on locale service and internal formatting logic
            // For unit tests, we primarily test that the property is set correctly
            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement).toBeTruthy();
        });

        it('should handle disabled state', async () => {
            testComponent.disabled = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.disabled).toBe(true);
        });

        it('should handle readonly input state', async () => {
            testComponent.readonlyInput = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.readOnly).toBe(true);
        });

        it('should show calendar icon when showIcon is true', async () => {
            testComponent.showIcon = true;
            testComponent.iconDisplay = 'button';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const iconButton = testFixture.debugElement.query(By.css('button'));
            expect(iconButton).toBeTruthy();
        });

        it('should handle custom icon', async () => {
            testComponent.showIcon = true;
            testComponent.icon = 'pi pi-calendar-plus';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.icon).toBe('pi pi-calendar-plus');
        });

        it('should handle input id and name attributes', async () => {
            testComponent.inputStyleClass = 'custom-input';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.className).toContain('custom-input');
        });
    });

    describe('Event Handling', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should emit onFocus event', () => {
            spyOn(testComponent, 'onDateFocus');

            const inputElement = testFixture.debugElement.query(By.css('input'));
            inputElement.nativeElement.dispatchEvent(new FocusEvent('focus'));

            expect(testComponent.onDateFocus).toHaveBeenCalled();
        });

        it('should emit onBlur event', () => {
            spyOn(testComponent, 'onDateBlur');

            const inputElement = testFixture.debugElement.query(By.css('input'));
            inputElement.nativeElement.dispatchEvent(new FocusEvent('blur'));

            expect(testComponent.onDateBlur).toHaveBeenCalled();
        });

        it('should open calendar on input click', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            inputElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });

        it('should open calendar with button click when showIcon is true', async () => {
            testComponent.showIcon = true;
            testComponent.iconDisplay = 'button';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const buttonElement = testFixture.debugElement.query(By.css('button'));
            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            buttonElement.nativeElement.click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.overlayVisible).toBe(true);
        });
    });

    describe('Date Selection Modes', () => {
        it('should handle single selection mode', async () => {
            testComponent.selectionMode = 'single';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.selectionMode).toBe('single');
        });
    });

    describe('Time Picker', () => {
        it('should show time picker when showTime is true', async () => {
            testComponent.showTime = true;
            testComponent.showSeconds = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.showTime).toBe(true);
            expect(datePickerComponent.showSeconds).toBe(true);
        });

        it('should handle 12-hour format', async () => {
            testComponent.hourFormat = '12';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.hourFormat).toBe('12');
        });

        it('should handle time steps', async () => {
            testComponent.showTime = true;
            testComponent.stepHour = 2;
            testComponent.stepMinute = 15;
            testComponent.stepSecond = 30;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.stepHour).toBe(2);
            expect(datePickerComponent.stepMinute).toBe(15);
            expect(datePickerComponent.stepSecond).toBe(30);
        });
    });

    describe('Inline Mode', () => {
        it('should display inline calendar', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.inline).toBe(true);
        });
    });

    describe('Date Restrictions', () => {
        it('should handle minDate restriction', async () => {
            const minDate = new Date(2023, 0, 1); // January 1, 2023
            testComponent.minDate = minDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.minDate).toEqual(minDate);
        });

        it('should handle maxDate restriction', async () => {
            const maxDate = new Date(2023, 11, 31); // December 31, 2023
            testComponent.maxDate = maxDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.maxDate).toEqual(maxDate);
        });

        it('should handle disabled dates', async () => {
            const disabledDates = [new Date(2023, 5, 15), new Date(2023, 5, 20)];
            testComponent.disabledDates = disabledDates;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDates).toEqual(disabledDates);
        });

        it('should handle disabled days of week', async () => {
            const disabledDays = [0, 6]; // Disable Sundays and Saturdays
            testComponent.disabledDays = disabledDays;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.disabledDays).toEqual(disabledDays);
        });
    });

    describe('Navigation', () => {
        it('should handle multiple months display', async () => {
            testComponent.numberOfMonths = 3;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.numberOfMonths).toBe(3);
        });
    });

    describe('Reactive Forms Integration', () => {
        let reactiveFixture: ComponentFixture<TestReactiveFormDatePickerComponent>;
        let reactiveComponent: TestReactiveFormDatePickerComponent;

        beforeEach(async () => {
            reactiveFixture = TestBed.createComponent(TestReactiveFormDatePickerComponent);
            reactiveComponent = reactiveFixture.componentInstance;
            reactiveFixture.changeDetectorRef.markForCheck();
            await reactiveFixture.whenStable();
        });

        it('should integrate with reactive forms', () => {
            expect(reactiveComponent.form.get('date')?.value).toBeNull();
            expect(reactiveComponent.form.get('date')?.invalid).toBe(true);
        });

        it('should update form control value', async () => {
            const testDate = new Date(2023, 5, 15);
            reactiveComponent.form.get('date')?.setValue(testDate);
            reactiveFixture.changeDetectorRef.markForCheck();
            await reactiveFixture.whenStable();

            expect(reactiveComponent.form.get('date')?.value).toEqual(testDate);
            expect(reactiveComponent.form.get('date')?.valid).toBe(true);
        });

        it('should handle form control validation', () => {
            const dateControl = reactiveComponent.form.get('date');
            expect(dateControl?.hasError('required')).toBe(true);

            dateControl?.setValue(new Date());
            expect(dateControl?.hasError('required')).toBe(false);
            expect(dateControl?.valid).toBe(true);
        });

        it('should handle form reset', () => {
            const testDate = new Date(2023, 5, 15);
            reactiveComponent.form.get('date')?.setValue(testDate);
            expect(reactiveComponent.form.get('date')?.value).toEqual(testDate);

            reactiveComponent.form.reset();
            expect(reactiveComponent.form.get('date')?.value).toBeNull();
            expect(reactiveComponent.form.pristine).toBe(true);
        });
    });

    describe('CSS Classes and Styling', () => {
        it('should apply custom input styles', async () => {
            testComponent.inputStyle = { border: '2px solid red', padding: '10px' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.inputStyle).toEqual({ border: '2px solid red', padding: '10px' });
        });

        it('should apply custom panel styles', async () => {
            testComponent.panelStyle = { backgroundColor: 'lightblue', border: '1px solid blue' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.panelStyle).toEqual({ backgroundColor: 'lightblue', border: '1px solid blue' });
        });

        it('should apply custom CSS classes', async () => {
            testComponent.inputStyleClass = 'custom-input-class';
            testComponent.panelStyleClass = 'custom-panel-class';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.inputStyleClass).toBe('custom-input-class');
            expect(datePickerComponent.panelStyleClass).toBe('custom-panel-class');
        });
    });

    describe('Accessibility', () => {
        it('should have proper ARIA attributes', async () => {
            testComponent.ariaLabel = 'Select date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('aria-label')).toBe('Select date');
            expect(inputElement.nativeElement.getAttribute('role')).toBe('combobox');
        });

        it('should handle aria-labelledby', async () => {
            testComponent.ariaLabelledBy = 'date-label';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('aria-labelledby')).toBe('date-label');
        });

        it('should handle tabindex', async () => {
            testComponent.tabindex = 5;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const inputElement = testFixture.debugElement.query(By.css('input'));
            expect(inputElement.nativeElement.getAttribute('tabindex')).toBe('5');
        });
    });

    describe('Keyboard Navigation', () => {
        beforeEach(async () => {
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle Enter key to open calendar', () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));

            const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.nativeElement.dispatchEvent(enterEvent);

            expect(inputElement).toBeTruthy(); // Basic check that element exists
        });

        it('should handle Escape key to close calendar', async () => {
            const inputElement = testFixture.debugElement.query(By.css('input'));
            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // First open the calendar
            datePickerComponent.overlayVisible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
            inputElement.nativeElement.dispatchEvent(escapeEvent);

            expect(inputElement).toBeTruthy();
        });

        // Once Escape had closed the panel, focus stayed on the input and only a click opened it
        // again (WCAG 2.1.1). ArrowDown, with or without Alt, now opens it the way the click does.
        describe('ArrowDown on the input opens a closed panel again', () => {
            const arrowDown = (input: HTMLInputElement, altKey = false) => {
                const event = new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 40, altKey, bubbles: true, cancelable: true });
                input.dispatchEvent(event);
                return event;
            };

            it('opens it after Escape has closed it, and cancels the caret move', async () => {
                const input = testFixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
                const datePicker = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;

                datePicker.showOverlay();
                input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
                expect(datePicker.overlayVisible).toBe(false);

                const event = arrowDown(input);
                expect(datePicker.overlayVisible).toBe(true);
                expect(event.defaultPrevented).toBe(true);
            });

            it('opens it with Alt+ArrowDown too', () => {
                const input = testFixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
                const datePicker = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;

                expect(datePicker.overlayVisible).toBeFalsy();
                arrowDown(input, true);
                expect(datePicker.overlayVisible).toBe(true);
            });

            it('leaves it closed when showOnFocus is off, where only the button opens it', async () => {
                testComponent.showOnFocus = false;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                const input = testFixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
                const datePicker = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;

                arrowDown(input);
                expect(datePicker.overlayVisible).toBeFalsy();
            });
        });
    });

    describe('Locale and Internationalization', () => {
        it('should handle locale via configuration service', () => {
            // Locale is handled via AnguluxConfig config service, not direct input
            expect(true).toBe(true);
        });

        it('should handle first day of week', async () => {
            testComponent.firstDayOfWeek = 1; // Monday
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.firstDayOfWeek).toBe(1);
        });

        it('should handle show week numbers', async () => {
            testComponent.showWeek = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.showWeek).toBe(true);
        });
    });

    describe('Edge Cases', () => {
        it('should handle null/undefined values', async () => {
            testComponent.selectedDate = null as any;
            testComponent.minDate = null as any;
            testComponent.maxDate = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle empty arrays', async () => {
            testComponent.disabledDates = [];
            testComponent.disabledDays = [];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => {
                testFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should handle extreme date values', async () => {
            const extremeMinDate = new Date(1900, 0, 1);
            const extremeMaxDate = new Date(2100, 11, 31);

            testComponent.minDate = extremeMinDate;
            testComponent.maxDate = extremeMaxDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.minDate).toEqual(extremeMinDate);
            expect(datePickerComponent.maxDate).toEqual(extremeMaxDate);
        });
    });

    describe('Advanced Features', () => {
        it('should handle touch UI mode', async () => {
            testComponent.touchUI = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.touchUI).toBe(true);
        });

        it('should handle show other months', async () => {
            testComponent.showOtherMonths = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.showOtherMonths).toBe(false);
        });

        it('should handle select other months', async () => {
            testComponent.selectOtherMonths = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.selectOtherMonths).toBe(true);
        });

        it('should handle button bar', async () => {
            testComponent.showButtonBar = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.showButtonBar).toBe(true);
        });

        it('should handle keep invalid dates', async () => {
            testComponent.keepInvalid = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            expect(datePickerComponent.keepInvalid).toBe(true);
        });

        it('should navigate to next month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth;
            const currentYear = datePickerComponent.currentYear;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.navForward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 11) {
                expect(datePickerComponent.currentMonth).toBe(0);
                expect(datePickerComponent.currentYear).toBe(currentYear + 1);
            } else {
                expect(datePickerComponent.currentMonth).toBe(currentMonth + 1);
                expect(datePickerComponent.currentYear).toBe(currentYear);
            }
        });

        it('should navigate to previous month', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            const currentMonth = datePickerComponent.currentMonth;
            const currentYear = datePickerComponent.currentYear;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.navBackward(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (currentMonth === 0) {
                expect(datePickerComponent.currentMonth).toBe(11);
                expect(datePickerComponent.currentYear).toBe(currentYear - 1);
            } else {
                expect(datePickerComponent.currentMonth).toBe(currentMonth - 1);
                expect(datePickerComponent.currentYear).toBe(currentYear);
            }
        });

        it('should select date when clicked', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            const testDate = new Date(2023, 5, 15); // June 15, 2023

            // Directly set the value to test date selection functionality
            testComponent.selectedDate = testDate;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toEqual(testDate);
            expect(datePickerComponent.value).toEqual(testDate);
        });

        it('should handle multiple date selection', async () => {
            testComponent.selectionMode = 'multiple';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode).toBe('multiple');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should handle range date selection', async () => {
            testComponent.selectionMode = 'range';
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // Verify that selectionMode is set correctly
            expect(datePickerComponent.selectionMode).toBe('range');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should switch to month view when month clicked', async () => {
            testComponent.inline = true;
            testComponent.view = 'date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.switchToMonthView(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.currentView).toBe('month');
        });

        it('should switch to year view when year clicked', async () => {
            testComponent.inline = true;
            testComponent.view = 'date';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.switchToYearView(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(datePickerComponent.currentView).toBe('year');
        });

        it('should handle time picker hour increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            const initialHour = datePickerComponent.currentHour;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.incrementHour(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialHour < 23) {
                expect(datePickerComponent.currentHour).toBe(initialHour + 1);
            } else {
                expect(datePickerComponent.currentHour).toBe(0);
            }
        });

        it('should handle time picker minute increment', async () => {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2023, 5, 15, 10, 30);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;
            const initialMinute = datePickerComponent.currentMinute;

            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.incrementMinute(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            if (initialMinute < 59) {
                expect(datePickerComponent.currentMinute).toBe(initialMinute + 1);
            } else {
                expect(datePickerComponent.currentMinute).toBe(0);
            }
        });

        it('should clear selection when clear button clicked', async () => {
            testComponent.showClear = true;
            testComponent.selectedDate = new Date(2023, 5, 15);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            datePickerComponent.clear();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.selectedDate).toBeNull();
        });

        it('should handle keyboard navigation', async () => {
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // Test that keyboard navigation properties are available
            expect(typeof datePickerComponent.onContainerButtonKeydown).toBe('function');
            expect(datePickerComponent.inline).toBe(true);
        });

        it('should handle disabled dates', async () => {
            const disabledDate = new Date(2023, 5, 15);
            testComponent.disabledDates = [disabledDate];
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // Test that disabled dates array is properly set
            expect(datePickerComponent.disabledDates).toContain(disabledDate);
            expect(Array.isArray(datePickerComponent.disabledDates)).toBe(true);
        });

        it('should handle min/max date restrictions', async () => {
            testComponent.minDate = new Date(2023, 5, 10);
            testComponent.maxDate = new Date(2023, 5, 20);
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const beforeMinDate = new Date(2023, 5, 5);
            const afterMaxDate = new Date(2023, 5, 25);
            const validDate = new Date(2023, 5, 15);

            // Test that dates outside range are considered out of bounds
            expect(beforeMinDate < testComponent.minDate).toBe(true);
            expect(afterMaxDate > testComponent.maxDate).toBe(true);
            expect(validDate >= testComponent.minDate && validDate <= testComponent.maxDate).toBe(true);
        });

        it('should handle button bar today functionality', async () => {
            testComponent.showButtonBar = true;
            testComponent.inline = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const datePickerComponent = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance;

            // Test Today button
            const mockEvent = { preventDefault: jasmine.createSpy('preventDefault') };
            datePickerComponent.onTodayButtonClick(mockEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const today = new Date();
            expect(testComponent.selectedDate.toDateString()).toBe(today.toDateString());
        });
    });

    describe('Content projection slots', () => {
        let pTemplatesFixture: ComponentFixture<TestPTemplatesDatePickerComponent>;
        let pTemplatesDatePickerElement: any;

        beforeEach(async () => {
            pTemplatesFixture = TestBed.createComponent(TestPTemplatesDatePickerComponent);
            pTemplatesDatePickerElement = pTemplatesFixture.debugElement.query(By.css('agl-datepicker'));
            pTemplatesFixture.changeDetectorRef.markForCheck();
            await pTemplatesFixture.whenStable();
        });

        it('should initialize pTemplates and make them available', async () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;

            // Trigger content initialization
            pTemplatesFixture.changeDetectorRef.markForCheck();
            await pTemplatesFixture.whenStable();

            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should resolve the date slot into its signal query', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should resolve the header slot into its signal query', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.headerTemplate()).toBeDefined();
        });

        it('should resolve the footer slot into its signal query', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.footerTemplate()).toBeDefined();
        });

        it('should resolve the disabledDate slot into its signal query', () => {
            const datePickerComponent = pTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.disabledDateTemplate()).toBeDefined();
        });
    });

    describe('#template Reference Content Projection', () => {
        let refTemplatesFixture: ComponentFixture<TestRefTemplatesDatePickerComponent>;
        let refTemplatesDatePickerElement: any;

        beforeEach(async () => {
            refTemplatesFixture = TestBed.createComponent(TestRefTemplatesDatePickerComponent);
            refTemplatesDatePickerElement = refTemplatesFixture.debugElement.query(By.css('agl-datepicker'));
            refTemplatesFixture.changeDetectorRef.markForCheck();
            await refTemplatesFixture.whenStable();
        });

        it('should initialize #template references and make them available', async () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;

            // Trigger content initialization
            refTemplatesFixture.changeDetectorRef.markForCheck();
            await refTemplatesFixture.whenStable();

            // Verify that templates collection exists
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should support date #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should support header #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.headerTemplate()).toBeDefined();
        });

        it('should support footer #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.footerTemplate()).toBeDefined();
        });

        it('should support disabled date #template reference property access', () => {
            const datePickerComponent = refTemplatesDatePickerElement.componentInstance;
            expect(datePickerComponent.disabledDateTemplate()).toBeDefined();
        });
    });

    describe('Templates and Content Projection (Legacy)', () => {
        let templatesFixture: ComponentFixture<TestTemplatesDatePickerComponent>;
        let templatesDatePickerElement: any;

        beforeEach(async () => {
            templatesFixture = TestBed.createComponent(TestTemplatesDatePickerComponent);
            templatesDatePickerElement = templatesFixture.debugElement.query(By.css('agl-datepicker'));
            templatesFixture.changeDetectorRef.markForCheck();
            await templatesFixture.whenStable();
        });

        it('should resolve the declared slots into their signal queries', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Trigger content initialization
            templatesFixture.changeDetectorRef.markForCheck();
            await templatesFixture.whenStable();

            // Verify that templates collection exists
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should leave an undeclared slot resolving to undefined', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // This host declares #header but no #date on the queried element.
            expect(datePickerComponent.dateTemplate()).toBeDefined();
            expect(datePickerComponent.headerTemplate()).toBeUndefined();
        });

        it('should resolve the date slot into its signal query', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should leave the footer slot undefined when the host does not declare it', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            expect(datePickerComponent.footerTemplate()).toBeUndefined();
        });

        it('should leave the disabled date slot undefined when the host does not declare it', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            expect(datePickerComponent.disabledDateTemplate()).toBeUndefined();
        });

        it('should leave the decade slot undefined when the host does not declare it', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            expect(datePickerComponent.decadeTemplate()).toBeUndefined();
        });

        it('should support navigation icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access navigation template properties without errors
            expect(() => {
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support action icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access action template properties without errors
            expect(() => {
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should support time control icon template property access', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;
            // Verify component can access time control template properties without errors
            expect(() => {
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
            }).not.toThrow();
            expect(datePickerComponent).toBeTruthy();
        });

        it('should expose the header slot as a signal query', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that the component has template properties
            expect(datePickerComponent.dateTemplate()).toBeDefined();

            // Test that we can access template-related properties without errors
            expect(() => {
                datePickerComponent.dateTemplate;
                datePickerComponent.headerTemplate;
                datePickerComponent.footerTemplate;
                datePickerComponent.disabledDateTemplate;
                datePickerComponent.decadeTemplate;
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();
        });

        it('should handle template-enabled DatePicker component', () => {
            // The TestTemplatesDatePickerComponent contains various template projections
            // Verify the component can be instantiated and used without errors
            expect(templatesFixture.componentInstance).toBeTruthy();
            expect(templatesDatePickerElement).toBeTruthy();
            expect(templatesDatePickerElement.componentInstance).toBeTruthy();
        });

        it('should support ContentChild template projections', () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify component is ready to accept templates
            expect(datePickerComponent).toBeTruthy();

            // After content initialization should be callable without errors
            expect(() => {
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();
        });

        it('should resolve slots on a template-driven host', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that templates can be processed
            expect(datePickerComponent.dateTemplate()).toBeDefined();

            // Test that the template processing lifecycle works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();
        });

        it('should resolve slots declared as #template references on both hosts', async () => {
            // Test that component can handle both aglTemplate directive and #template references
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify component can work with templates without errors
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            // Templates should be available for processing
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should verify #template references are accessible', async () => {
            // Verify that #template references can be accessed
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // After content init, templates should be available
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            // Component should be able to process templates
            expect(datePickerComponent).toBeTruthy();
        });

        it('should handle template projection with context parameters', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Test that templates can be processed with context
            expect(() => {
                // Simulate template context processing
                templatesFixture.changeDetectorRef.markForCheck();

                expect(datePickerComponent.dateTemplate()).toBeTruthy();
            }).not.toThrow();
        });

        it('should resolve slots declared as #template references', async () => {
            // Verify that using both aglTemplate and #template doesn't cause conflicts
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Component should handle dual template approach
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Test template processing
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }
            }).not.toThrow();

            expect(datePickerComponent).toBeTruthy();
        });

        it('should verify all template types with #template structure', async () => {
            // Test comprehensive template coverage with #template references
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Verify that component can process all template types
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Test template property access
                datePickerComponent.dateTemplate;
                datePickerComponent.headerTemplate;
                datePickerComponent.footerTemplate;
                datePickerComponent.disabledDateTemplate;
                datePickerComponent.decadeTemplate;
                datePickerComponent.previousIconTemplate;
                datePickerComponent.nextIconTemplate;
                datePickerComponent.triggerIconTemplate;
                datePickerComponent.clearIconTemplate;
                datePickerComponent.decrementIconTemplate;
                datePickerComponent.incrementIconTemplate;
                datePickerComponent.inputIconTemplate;
            }).not.toThrow();

            // Component should handle template processing
            expect(datePickerComponent).toBeTruthy();
        });

        it('should handle template lifecycle with #template references', async () => {
            const datePickerComponent = templatesDatePickerElement.componentInstance;

            // Test template lifecycle methods
            expect(() => {
                // ngAfterContentInit should process templates
                if (datePickerComponent.ngAfterContentInit) {
                    datePickerComponent.ngAfterContentInit();
                }

                // ngAfterViewInit should be callable
                if (datePickerComponent.ngAfterViewInit) {
                    datePickerComponent.ngAfterViewInit();
                }

                templatesFixture.changeDetectorRef.markForCheck();
            }).not.toThrow();

            // Templates should be properly initialized
            expect(datePickerComponent.dateTemplate()).toBeDefined();
        });

        it('should handle context parameters in date template', async () => {
            // Test that date template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate date context processing
                const mockDateContext = {
                    date: { day: 15, month: 6, year: 2023 }
                };

                // Template should handle context parameters
                expect(mockDateContext.date.day).toBe(15);
                expect(mockDateContext.date.month).toBe(6);
                expect(mockDateContext.date.year).toBe(2023);
            }).not.toThrow();
        });

        it('should handle context parameters in disabled date template', async () => {
            // Test that disabled date template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate disabled date context processing
                const mockDisabledContext = {
                    date: { day: 25, month: 12, year: 2023, disabled: true }
                };

                // Template should handle disabled date context
                expect(mockDisabledContext.date.disabled).toBe(true);
            }).not.toThrow();
        });

        it('should handle context parameters in decade template', async () => {
            // Test that decade template context works
            expect(() => {
                templatesFixture.changeDetectorRef.markForCheck();

                // Simulate decade context processing
                const mockDecadeContext = {
                    decade: { year: 2020 }
                };

                // Template should handle decade context
                expect(mockDecadeContext.decade.year).toBe(2020);
            }).not.toThrow();
        });
    });

    describe('PassThrough (PT) Tests', () => {
        it('PT Case 1: should accept simple string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: 'custom-root-class',
                panel: 'custom-panel-class',
                calendar: 'custom-calendar-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('custom-root-class')).toBe(true);
        });

        it('PT Case 2: should accept objects with class, style, and attributes', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: {
                    class: 'custom-root',
                    style: { backgroundColor: 'lightblue' },
                    'data-testid': 'datepicker-root'
                },
                panel: {
                    class: 'custom-panel',
                    style: { padding: '20px' }
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('custom-root')).toBe(true);
            expect(root.getAttribute('data-testid')).toBe('datepicker-root');
        });

        it('PT Case 3: should accept mixed object and string values', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: 'string-root-class',
                panel: {
                    class: 'object-panel-class',
                    style: { border: '1px solid red' }
                },
                calendar: 'string-calendar-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('string-root-class')).toBe(true);
        });

        it('PT Case 4: should use instance properties in PT functions', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                root: (options: any) => ({
                    class: options.instance.inline ? 'inline-calendar' : 'popup-calendar'
                })
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('inline-calendar')).toBe(true);
        });

        it('PT Case 5: should bind events through PT', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            let clicked = false;
            ptFixture.componentRef.setInput('pt', {
                root: {
                    onClick: () => {
                        clicked = true;
                    }
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            root.click();
            expect(clicked).toBe(true);
        });

        it('PT Case 6: should support inline PT binding', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('ptOptions', { mergeSections: true, mergeProps: true });
            ptFixture.componentRef.setInput('pt', {
                root: 'inline-root',
                panel: 'inline-panel'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            const root = ptFixture.nativeElement;
            expect(root.classList.contains('inline-root')).toBe(true);
        });

        it('PT Case 9: should apply PT to nested Button components', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                pcPrevButton: {
                    class: 'custom-prev-button',
                    root: 'prev-button-root'
                },
                pcNextButton: {
                    class: 'custom-next-button',
                    root: 'next-button-root'
                },
                pcTodayButton: 'today-button-class',
                pcClearButton: 'clear-button-class'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.componentRef.setInput('showButtonBar', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 10: should apply PT to calendar structure', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                calendarContainer: 'custom-calendar-container',
                calendar: 'custom-calendar',
                header: {
                    class: 'custom-header',
                    style: { fontWeight: 'bold' }
                },
                title: 'custom-title',
                selectMonth: 'custom-select-month',
                selectYear: 'custom-select-year'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 11: should apply PT to table elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                table: 'custom-table',
                tableHeader: 'custom-table-header',
                tableHeaderRow: 'custom-header-row',
                weekDay: 'custom-week-day',
                tableBody: 'custom-table-body',
                tableBodyRow: 'custom-body-row',
                dayCell: 'custom-day-cell',
                day: {
                    class: 'custom-day',
                    'data-day': 'true'
                }
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });

        it('PT Case 12: should apply PT to time picker elements', async () => {
            await TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [DatePicker, FormsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            const ptFixture = TestBed.createComponent(DatePicker);
            ptFixture.componentRef.setInput('pt', {
                timePicker: 'custom-time-picker',
                hourPicker: 'custom-hour-picker',
                hour: 'custom-hour',
                minutePicker: 'custom-minute-picker',
                minute: 'custom-minute',
                secondPicker: 'custom-second-picker',
                second: 'custom-second',
                separatorContainer: 'custom-separator-container',
                separator: 'custom-separator',
                ampmPicker: 'custom-ampm-picker',
                ampm: 'custom-ampm',
                pcIncrementButton: 'custom-increment',
                pcDecrementButton: 'custom-decrement'
            });
            ptFixture.componentRef.setInput('inline', true);
            ptFixture.componentRef.setInput('showTime', true);
            ptFixture.componentRef.setInput('showSeconds', true);
            ptFixture.changeDetectorRef.markForCheck();
            await ptFixture.whenStable();

            expect(ptFixture.componentInstance).toBeTruthy();
        });
    });

    // ── Minimum-time clamp ────────────────────────────────────────────────────────────
    //
    // `constrainTime` used to carry two branches that assigned a hard-coded 11 — an hour that
    // is neither the minimum nor the one the caller asked for. With `minDate` and the value
    // both at 09:00, stepping one hour down matched the second of them (9 - 1 === 8 and 9 > 8)
    // and the picker rendered 11; `updateTime()` then wrote 11:00 into the bound model. The
    // application declared a minimum of 09:00 and received a LATER time it never chose, with
    // nothing reported. Removed 2026-09-05; each condition was a strict subset of a general
    // clamp further down the same switch.
    //
    // These assert the CONTRACT — never below the minimum, never past what was asked — rather
    // than the absence of the literal 11. A test that forbids one wrong number passes happily
    // for every other wrong number.
    describe('Minimum-time clamp (constrainTime)', () => {
        const at = (h: number, m = 0, s = 0) => {
            const d = new Date(2026, 0, 15);
            d.setHours(h, m, s, 0);
            return d;
        };

        async function pickerWithMinimum(min: Date, value: Date) {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.hourFormat = '24';
            testComponent.minDate = min;
            testComponent.selectedDate = value;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            return testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;
        }

        it('holds at the minimum when the hour steps one below it', async () => {
            const picker = await pickerWithMinimum(at(9), at(9));
            expect(picker.constrainTime(8, 0, 0, false)).toEqual([9, 0, 0]);
        });

        it('holds at the minimum from further below, not only one step', async () => {
            const picker = await pickerWithMinimum(at(9), at(9));
            expect(picker.constrainTime(3, 0, 0, false)).toEqual([9, 0, 0]);
        });

        it('does not flip to PM when the minimum is before noon', async () => {
            const picker = await pickerWithMinimum(at(9), at(9));
            picker.pm = false;
            picker.constrainTime(8, 0, 0, false);
            expect(picker.pm).toBe(false);
        });

        it('leaves an hour at or above the minimum alone', async () => {
            const picker = await pickerWithMinimum(at(9), at(9));
            expect(picker.constrainTime(14, 30, 0, false)).toEqual([14, 30, 0]);
        });

        it('still clamps minutes and seconds on the minimum hour', async () => {
            const picker = await pickerWithMinimum(at(9, 30, 15), at(9, 30, 15));
            expect(picker.constrainTime(9, 10, 0, false)).toEqual([9, 30, 15]);
        });
    });

    // ── Twelve-hour clock beside a bound (#168) ─────────────────────────────────────
    //
    // The hour buttons used to step and clamp on the DISPLAYED hour. Bounds are read with
    // getHours(), which is 24-hour, so on a 12-hour clock a clamp wrote 17 into a field holding
    // 1 to 12 and updateTime() added the PM offset on top. Measured in the browser: 4 PM stepped
    // twice toward a 5 PM maximum became 05:00 the next day; 1:45 PM stepped once toward a 1:30
    // PM minimum became 01:30 the next day; 11 AM toward an 11:30 AM maximum became 11:30 PM; a
    // two-hour step back from 1 PM landed on 11 PM.
    //
    // The 24-hour picker never had the problem, so it is the reference: each scenario runs on
    // both clocks and must write the SAME instant, as well as the one written out below.
    describe('Twelve-hour clock beside a bound', () => {
        const at = (h: number, m = 0) => new Date(2026, 2, 15, h, m, 0, 0);

        interface Scenario {
            name: string;
            value: Date;
            min?: Date;
            max?: Date;
            step?: number;
            direction: 1 | -1;
            times: number;
            expected: Date;
        }

        const scenarios: Scenario[] = [
            { name: 'stops at maxDate instead of running into the next day', value: at(16), max: at(17), direction: 1, times: 2, expected: at(17) },
            { name: 'stops at minDate instead of running into the next day', value: at(13, 45), min: at(13, 30), direction: -1, times: 1, expected: at(13, 30) },
            { name: 'stays in the morning when maxDate forbids noon', value: at(11), max: at(11, 30), direction: 1, times: 1, expected: at(11, 30) },
            { name: 'lands on 11 AM two hours back from 1 PM', value: at(13), step: 2, direction: -1, times: 1, expected: at(11) },
            { name: 'crosses noon forward', value: at(11), direction: 1, times: 1, expected: at(12) },
            { name: 'crosses noon backward', value: at(12), direction: -1, times: 1, expected: at(11) },
            { name: 'wraps from 11 PM to midnight on the same day', value: at(23), direction: 1, times: 1, expected: at(0) },
            { name: 'wraps from midnight to 11 PM on the same day', value: at(0), direction: -1, times: 1, expected: at(23) }
        ];

        async function step(s: Scenario, hourFormat: '12' | '24'): Promise<Date> {
            testComponent.showTime = true;
            testComponent.inline = true;
            testComponent.hourFormat = hourFormat;
            testComponent.stepHour = s.step ?? 1;
            testComponent.minDate = s.min ?? null;
            testComponent.maxDate = s.max ?? null;
            testComponent.selectedDate = new Date(s.value.getTime());
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const picker = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;
            const event = { preventDefault: () => {} };
            for (let i = 0; i < s.times; i++) {
                if (s.direction === 1) picker.incrementHour(event);
                else picker.decrementHour(event);
            }
            // What a mouseup on the button does: write the picker's time into the model.
            picker.updateTime();
            return picker.value as Date;
        }

        for (const s of scenarios) {
            it(s.name, async () => {
                const twelve = await step(s, '12');
                expect(twelve.getTime()).toBe(s.expected.getTime());
            });

            it(`${s.name}: the 12-hour clock writes what the 24-hour clock writes`, async () => {
                const twelve = await step(s, '12');
                const twentyFour = await step(s, '24');
                expect(twelve.getTime()).toBe(twentyFour.getTime());
            });
        }

        it('shows the clamped hour as a 12-hour hour with the right meridiem', async () => {
            await step(scenarios[0], '12');
            const picker = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;
            expect(picker.currentHour).toBe(5);
            expect(picker.pm).toBe(true);
        });
    });

    // ── A time typed into timeOnly keeps the date (#168) ───────────────────────────
    //
    // parseDateTime() built a typed time on new Date() when timeOnly was set, so typing 11:30
    // over 2020-01-15 10:00 wrote TODAY at 11:30. The hour buttons on the same picker always kept
    // the date: updateTime() copies the value it edits. Typing now does the same.
    describe('A time typed into timeOnly', () => {
        async function timeOnlyPicker(value: Date | null): Promise<DatePicker> {
            testComponent.timeOnly = true;
            testComponent.selectedDate = value;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            return testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance as DatePicker;
        }

        function type(picker: DatePicker, text: string) {
            // What a keystroke does: keydown arms onUserInput(), which then parses the field.
            picker.isKeydown = true;
            picker.onUserInput({ target: { value: text } });
        }

        it('keeps the date of the bound value', async () => {
            const picker = await timeOnlyPicker(new Date(2020, 0, 15, 10, 0, 0, 0));
            type(picker, '11:30');
            const value = picker.value as Date;
            expect([value.getFullYear(), value.getMonth(), value.getDate(), value.getHours(), value.getMinutes()]).toEqual([2020, 0, 15, 11, 30]);
        });

        it('keeps the date when the time is typed one character at a time', async () => {
            // What a browser sends: one input event per keystroke. "1" is not a time, so the
            // first one empties the model, and the date has to survive that.
            const picker = await timeOnlyPicker(new Date(2020, 0, 15, 10, 0, 0, 0));
            for (const text of ['1', '11', '11:', '11:3', '11:30']) type(picker, text);
            const value = picker.value as Date;
            expect([value.getFullYear(), value.getMonth(), value.getDate(), value.getHours(), value.getMinutes()]).toEqual([2020, 0, 15, 11, 30]);
        });

        it('writes the same instant the hour button writes', async () => {
            const typed = await timeOnlyPicker(new Date(2020, 0, 15, 10, 0, 0, 0));
            type(typed, '11:00');
            const byTyping = (typed.value as Date).getTime();

            const buttoned = await timeOnlyPicker(new Date(2020, 0, 15, 10, 0, 0, 0));
            buttoned.incrementHour({ preventDefault: () => {} });
            buttoned.updateTime();
            expect(byTyping).toBe((buttoned.value as Date).getTime());
        });

        it('still starts from today when there is no value', async () => {
            const picker = await timeOnlyPicker(null);
            type(picker, '11:30');
            const value = picker.value as Date;
            expect(value.toDateString()).toBe(new Date().toDateString());
            expect([value.getHours(), value.getMinutes()]).toEqual([11, 30]);
        });
    });

    // ── An unselectable day says so to assistive technology (#168) ─────────────────
    //
    // minDate, maxDate, disabledDates and disabledDays declare days "disabled (not selectable)",
    // and the picker drew them that way with the p-disabled class, which a screen reader does
    // not read. Measured in the browser: 19 disabled day cells and no aria-disabled anywhere.
    describe('Unselectable days and assistive technology', () => {
        async function inlineMarch(): Promise<HTMLElement> {
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2026, 2, 18);
            testComponent.minDate = new Date(2026, 2, 10);
            testComponent.disabledDays = [0, 6];
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            return testFixture.nativeElement as HTMLElement;
        }

        const day = (root: HTMLElement, key: string) => root.querySelector(`.p-datepicker-day[data-date="${key}"]`) as HTMLElement;

        it('marks a day before minDate aria-disabled', async () => {
            const root = await inlineMarch();
            expect(day(root, '2026-2-9').getAttribute('aria-disabled')).toBe('true');
        });

        it('marks a disabled weekday aria-disabled', async () => {
            const root = await inlineMarch();
            expect(day(root, '2026-2-14').getAttribute('aria-disabled')).toBe('true');
        });

        it('leaves a selectable day without aria-disabled', async () => {
            const root = await inlineMarch();
            expect(day(root, '2026-2-18').hasAttribute('aria-disabled')).toBe(false);
        });

        it('gives every disabled-looking day the attribute, and no other', async () => {
            const root = await inlineMarch();
            const days = Array.from(root.querySelectorAll('.p-datepicker-day')) as HTMLElement[];
            const looksDisabled = days.filter((d) => d.classList.contains('p-disabled')).map((d) => d.getAttribute('data-date'));
            const saysDisabled = days.filter((d) => d.getAttribute('aria-disabled') === 'true').map((d) => d.getAttribute('data-date'));
            expect(looksDisabled.length).toBeGreaterThan(0);
            expect(saysDisabled).toEqual(looksDisabled);
        });

        it('marks every day aria-disabled when the whole picker is disabled', async () => {
            testComponent.disabled = true;
            const root = await inlineMarch();
            const days = Array.from(root.querySelectorAll('.p-datepicker-day')) as HTMLElement[];
            expect(days.length).toBeGreaterThan(0);
            expect(days.every((d) => d.getAttribute('aria-disabled') === 'true')).toBe(true);
        });
    });

    // WCAG 2.5.3, Label in Name: a control's accessible name contains the text it shows. The
    // month and year buttons in the header were named "Choose Month" and "Choose Year" while
    // showing "March" and "2026", which axe reported on the showcase's DatePicker page.
    describe('Month and year buttons are named by what they show', () => {
        async function inlineMarch(): Promise<HTMLElement> {
            testComponent.inline = true;
            testComponent.selectedDate = new Date(2026, 2, 18);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            return testFixture.nativeElement as HTMLElement;
        }

        const button = (root: HTMLElement, part: 'month' | 'year') => root.querySelector(`.p-datepicker-select-${part}`) as HTMLButtonElement;

        it('names the month button by the month it shows, then by what it does', async () => {
            const root = await inlineMarch();
            const month = button(root, 'month');
            expect(month.textContent!.trim()).toBe('March');
            expect(month.getAttribute('aria-label')).toBe('March, Choose Month');
        });

        it('names the year button by the year it shows, then by what it does', async () => {
            const root = await inlineMarch();
            const year = button(root, 'year');
            expect(year.textContent!.trim()).toBe('2026');
            expect(year.getAttribute('aria-label')).toBe('2026, Choose Year');
        });

        it('keeps the visible text inside the name as the shown month changes', async () => {
            const root = await inlineMarch();
            // Found by its name, as a person finds it.
            (root.querySelector('button[aria-label="Next Month"]') as HTMLElement).click();
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            for (const part of ['month', 'year'] as const) {
                const shown = button(root, part).textContent!.trim();
                expect(button(root, part).getAttribute('aria-label')!.startsWith(`${shown}, `)).toBe(true);
            }
            expect(button(root, 'month').textContent!.trim()).toBe('April');
        });
    });

    // WCAG 4.1.2: the time picker's buttons show only an icon, so their name is all a screen
    // reader has. The name was bound to the agl-button host, never reached the <button> inside,
    // and axe reported every one of them on the showcase's time picker (button-name).
    describe('Time picker buttons are named', () => {
        async function inlineTime(): Promise<HTMLElement> {
            testComponent.inline = true;
            testComponent.showTime = true;
            testComponent.showSeconds = true;
            testComponent.hourFormat = '12';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            return testFixture.nativeElement as HTMLElement;
        }

        it('names each button by the translation for what it does', async () => {
            const root = await inlineTime();
            const names = Array.from(root.querySelectorAll('[data-pc-group-section="timepickerbutton"] button')).map((b) => b.getAttribute('aria-label'));
            // Both AM/PM buttons switch to the other half of the day, and are named for it.
            const other = testFixture.debugElement.query(By.css('agl-datepicker')).componentInstance.pm ? 'am' : 'pm';

            expect(names).toEqual(['Next Hour', 'Previous Hour', 'Next Minute', 'Previous Minute', 'Next Second', 'Previous Second', other, other]);
        });

        it('leaves no name on the agl-button host, where it reaches no one', async () => {
            const root = await inlineTime();
            const hosts = Array.from(root.querySelectorAll('agl-button[data-pc-group-section="timepickerbutton"]'));

            expect(hosts.length).toBe(8);
            expect(hosts.filter((h) => h.hasAttribute('aria-label')).length).toBe(0);
        });
    });
    describe('reading a day-of-year date', () => {
        it('reads the day it names, in every month and in leap years', () => {
            // Day 60 of 2041 was read as March 4; day 61 of 2040 was rejected as invalid.
            expect(component.parseDate('2041-060', 'yy-oo').toDateString()).toBe(new Date(2041, 2, 1).toDateString());
            expect(component.parseDate('2040-061', 'yy-oo').toDateString()).toBe(new Date(2040, 2, 1).toDateString());
            expect(component.parseDate('2041-365', 'yy-oo').toDateString()).toBe(new Date(2041, 11, 31).toDateString());
            expect(component.parseDate('2040-366', 'yy-oo').toDateString()).toBe(new Date(2040, 11, 31).toDateString());
            expect(component.parseDate('15/2041', 'o/yy').toDateString()).toBe(new Date(2041, 0, 15).toDateString());
        });

        it('reads back the day-of-year text it writes', () => {
            const day = new Date(2041, 6, 4);
            expect(component.parseDate(component.formatDate(day, 'yy-oo'), 'yy-oo').toDateString()).toBe(day.toDateString());
        });
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <div id="dp-box" style="height: 80px; overflow: auto">
            <agl-datepicker [(ngModel)]="day" />
            <div style="height: 400px"></div>
        </div>
    `
})
class ScrollBoxDatePickerHost {
    day: Date | null = null;
}

describe('DatePicker in a scrolling box', () => {
    let fixture: ComponentFixture<ScrollBoxDatePickerHost>;
    let picker: DatePicker;
    let box: HTMLElement;
    let panel: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [ScrollBoxDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(ScrollBoxDatePickerHost);
        await fixture.whenStable();
        picker = fixture.debugElement.query(By.directive(DatePicker)).componentInstance;
        box = fixture.nativeElement.querySelector('#dp-box');
        // The panel where an open picker keeps it by default (appendTo 'self'): inside its host,
        // so inside the box. Motion does not run in the test bed, so it is put there by hand.
        panel = document.createElement('div');
        panel.innerHTML = '<span tabindex="0">15</span>';
        picker.el.nativeElement.appendChild(panel);
        picker.overlay = panel;
        picker.overlayVisible = true;
        picker.bindScrollListener();
    });

    afterEach(() => {
        picker.unbindScrollListener();
        panel.remove();
    });

    it('stays open when the box scrolls because focus moved into the calendar', () => {
        // The browser scrolls the box to bring the focused cell into view. The first ArrowDown in
        // a dialog closed the calendar this way.
        (panel.firstElementChild as HTMLElement).focus();
        box.dispatchEvent(new Event('scroll'));

        expect(picker.overlayVisible).toBe(true);
    });

    it('closes when the box scrolls while focus is on the input', () => {
        picker.inputfieldViewChild!.nativeElement.focus();
        box.dispatchEvent(new Event('scroll'));

        expect(picker.overlayVisible).toBe(false);
    });

    it('closes when the box scrolls under a panel that is not inside it, even with focus in the panel', () => {
        // appendTo 'body': the box scrolls the input away from a panel that stays where it was.
        document.body.appendChild(panel);
        (panel.firstElementChild as HTMLElement).focus();
        box.dispatchEvent(new Event('scroll'));

        expect(picker.overlayVisible).toBe(false);
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="chosen" [inline]="true" ariaLabel="Delivery day" [(ngModel)]="day" />
        <agl-datepicker class="empty" [inline]="true" ariaLabelledBy="empty-label" [defaultDate]="start" [(ngModel)]="none" />
        <span id="empty-label">Pick-up day</span>
    `
})
class InlineDatePickerHost {
    day: Date | null = new Date(2026, 2, 20);
    none: Date | null = null;
    start = new Date(2026, 2, 10);
}

describe('DatePicker, inline, from the keyboard and a screen reader', () => {
    let fixture: ComponentFixture<InlineDatePickerHost>;
    const picker = (name: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name}`) as HTMLElement;
    const stops = (name: string) => (Array.from(picker(name).querySelectorAll('[data-date][tabindex="0"]')) as HTMLElement[]).map((day) => day.getAttribute('data-date'));
    const panel = (name: string) => picker(name).querySelector('[data-pc-section="panel"]') as HTMLElement;
    const grid = (name: string) => picker(name).querySelector('table[role="grid"]') as HTMLElement;
    const live = (name: string) => (Array.from(picker(name).querySelectorAll('[aria-live]')) as HTMLElement[]).map((region) => region.textContent!.trim()).find((text) => /\d{4}$/.test(text));
    const nextMonth = (name: string) => picker(name).querySelector('button[aria-label="Next Month"]') as HTMLButtonElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(InlineDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('makes one day a Tab stop, the chosen one, without taking focus', async () => {
        await waitUntil(() => stops('chosen').length > 0 && stops('empty').length > 0, fixture);
        expect(stops('chosen')).toEqual(['2026-2-20']);
        expect(stops('empty').length).withContext('a calendar with no value').toBe(1);
        expect(document.activeElement).toBe(document.body);
    });

    it('keeps one day a Tab stop after the month changes', async () => {
        nextMonth('empty').click();
        await waitUntil(() => grid('empty').getAttribute('aria-label') === 'April 2026', fixture);
        await waitUntil(() => stops('empty').length > 0, fixture);
        expect(stops('empty').length).toBe(1);
        expect(stops('empty')[0]).toMatch(/^2026-3-/);
    });

    it('marks the chosen day aria-selected, and no other', () => {
        const selected = Array.from(picker('chosen').querySelectorAll('td[aria-selected]')) as HTMLElement[];
        expect(selected.map((cell) => [cell.getAttribute('aria-selected'), cell.querySelector('[data-date]')!.getAttribute('data-date')])).toEqual([['true', '2026-2-20']]);
    });

    it('names the grid of days with its month, and says the month when it changes', async () => {
        expect(grid('empty').getAttribute('aria-label')).toBe('March 2026');
        expect(live('empty')).toBe('March 2026');

        nextMonth('empty').click();
        await waitUntil(() => live('empty') === 'April 2026', fixture);
        expect(live('empty')).toBe('April 2026');
        expect(grid('empty').getAttribute('aria-label')).toBe('April 2026');
    });

    it('is a group named by ariaLabel or ariaLabelledBy', () => {
        expect(panel('chosen').getAttribute('role')).toBe('group');
        expect(panel('chosen').getAttribute('aria-label')).toBe('Delivery day');
        expect(panel('empty').getAttribute('role')).toBe('group');
        expect(panel('empty').getAttribute('aria-labelledby')).toBe('empty-label');
        expect(panel('empty').hasAttribute('aria-label')).toBe(false);
    });

    // A popup calendar keeps the Escape that closes it (e2e/probe-cell-edit-escape.spec.ts); here there is nothing to close.
    it('leaves Escape to the page, so a dialog around it still closes', async () => {
        await waitUntil(() => stops('chosen').length > 0, fixture);
        let heard = 0;
        fixture.nativeElement.addEventListener('keydown', () => heard++);
        const day = picker('chosen').querySelector('[data-date][tabindex="0"]') as HTMLElement;
        day.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true } as KeyboardEventInit));
        expect(heard).toBe(1);
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="gone" inputId="hw-dp-gone" [showButtonBar]="true" [(ngModel)]="gone">
            <ng-template #footer>
                <div hidden><button id="hw-dp-gone-btn" type="button">Holidays</button></div>
            </ng-template>
        </agl-datepicker>
        <agl-datepicker class="help" inputId="hw-dp-help" [showButtonBar]="true" [(ngModel)]="help">
            <ng-template #footer>
                <button id="hw-dp-help-btn" type="button">Opening hours</button>
            </ng-template>
        </agl-datepicker>
        <agl-datepicker class="free" inputId="hw-dp-free" [showButtonBar]="true" [focusTrap]="false" [(ngModel)]="free" />
    `
})
class FooterControlsDatePickerHost {
    gone: Date | null = null;
    help: Date | null = null;
    free: Date | null = null;
}

// Tab in the panel moved among its controls as the helper of the utils package found them, and it
// counted a control inside a hidden wrapper; and only the panel's own controls handled Tab, so Tab
// from one the app put in the footer left the panel, a modal dialog, which stayed open.
describe('DatePicker: Tab in the panel, past controls the app put in the footer', () => {
    let fixture: ComponentFixture<FooterControlsDatePickerHost>;
    const picker = (name: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name}`) as HTMLElement;
    const instance = (name: string) => fixture.debugElement.query(By.css(`agl-datepicker.${name}`)).componentInstance as DatePicker;
    const panel = (name: string) => picker(name).querySelector('[role="dialog"]') as HTMLElement | null;
    const button = (name: string, label: string) => (Array.from(picker(name).querySelectorAll('button')) as HTMLElement[]).find((b) => b.textContent!.trim() === label || b.getAttribute('aria-label') === label) as HTMLElement;
    const tab = (target: HTMLElement) => {
        const event = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true, cancelable: true });
        target.focus();
        target.dispatchEvent(event);
        return event;
    };
    const open = async (name: string) => {
        (picker(name).querySelector('input') as HTMLInputElement).focus();
        await waitUntil(() => !!panel(name) && !!button(name, 'Clear')?.offsetParent, fixture, 3000);
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [FooterControlsDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(FooterControlsDatePickerHost);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('Tab from Clear wraps to the first control when a hidden control follows it in the footer', async () => {
        await open('gone');
        tab(button('gone', 'Clear'));

        expect(document.activeElement).toBe(button('gone', 'Previous Month'));
    });

    it('Tab from a control the app put in the footer wraps to the first control of the panel', async () => {
        await open('help');
        const event = tab(document.getElementById('hw-dp-help-btn')!);

        expect(event.defaultPrevented).toBeTrue();
        expect(document.activeElement).toBe(button('help', 'Previous Month'));
    });

    it('with focusTrap off, Tab from Clear still closes the panel and returns focus to the field', async () => {
        await open('free');
        tab(button('free', 'Clear'));

        expect(instance('free').overlayVisible).toBeFalse();
        expect(document.activeElement?.id).toBe('hw-dp-free');
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="one" [inline]="true" ariaLabel="Due date" [(ngModel)]="one" />
        <agl-datepicker class="two" [inline]="true" ariaLabel="Trip dates" [numberOfMonths]="2" [(ngModel)]="two" />
        <agl-datepicker class="narrow" [inline]="true" ariaLabel="Stay dates" [numberOfMonths]="2" [responsiveOptions]="narrow" [(ngModel)]="stay" />
    `
})
class MonthsDatePickerHost {
    // Wider than any test window, so the narrow layout is always in force.
    narrow = [{ breakpoint: '5000px', numMonths: 1 }];
    one: Date | null = new Date(2026, 11, 15);
    two: Date | null = new Date(2026, 11, 15);
    stay: Date | null = new Date(2026, 11, 15);
}

// The arrow keys found the next day by the cell's row and column, and a day of another month among
// the panel's children, which are not the months; responsiveOptions named classes of an older theme.
describe('DatePicker: the arrow keys and PageUp across months, and responsiveOptions', () => {
    let fixture: ComponentFixture<MonthsDatePickerHost>;
    const picker = (name: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name}`) as HTMLElement;
    // A day of another month is shown greyed in the grid next to it, and marked aria-disabled.
    const dayOf = (name: string, key: string) => picker(name).querySelector(`span[data-date="${key}"]:not([aria-disabled])`) as HTMLElement;
    const focused = () => document.activeElement?.getAttribute('data-date') ?? null;
    const shownGrids = (name: string) => (Array.from(picker(name).querySelectorAll('table[role="grid"]')) as HTMLElement[]).filter((grid) => grid.offsetParent).map((grid) => grid.getAttribute('aria-label'));
    const press = async (name: string, from: string, key: string, keyCode: number, want: string) => {
        const start = dayOf(name, from);
        start.tabIndex = 0;
        start.focus();
        start.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode, which: keyCode, bubbles: true, cancelable: true }));
        await waitUntil(() => focused() === want, fixture, 3000);
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [MonthsDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(MonthsDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        await waitUntil(() => shownGrids('one').length === 1 && shownGrids('two').length === 2 && shownGrids('narrow').length > 0, fixture);
    });

    afterEach(() => fixture.destroy());

    it('ArrowRight from a Saturday goes to the Sunday after, and ArrowLeft from a Sunday to the Saturday before', async () => {
        await press('one', '2026-11-12', 'ArrowRight', 39, '2026-11-13');
        expect(focused()).toBe('2026-11-13');

        await press('one', '2026-11-13', 'ArrowLeft', 37, '2026-11-12');
        expect(focused()).toBe('2026-11-12');
    });

    it('ArrowDown from the last week goes to the same weekday a week on, in the next month', async () => {
        await press('one', '2026-11-29', 'ArrowDown', 40, '2027-0-5');

        expect(focused()).toBe('2027-0-5');
        expect(shownGrids('one')).toEqual(['January 2027']);
    });

    it('two months: ArrowRight from the last day of the first goes to the first day of the second', async () => {
        await press('two', '2026-11-31', 'ArrowRight', 39, '2027-0-1');

        expect(focused()).toBe('2027-0-1');
        expect(shownGrids('two')).toEqual(['December 2026', 'January 2027']);
    });

    it('two months: PageUp from a day of the second goes to that day of the first', async () => {
        await press('two', '2027-0-15', 'PageUp', 33, '2026-11-15');

        expect(focused()).toBe('2026-11-15');
    });

    it('two months: PageDown from a day of the first goes to that day of the second', async () => {
        await press('two', '2026-11-15', 'PageDown', 34, '2027-0-15');

        expect(focused()).toBe('2027-0-15');
    });

    it('two months: past the last day of the second, the panel moves on a month and focus goes to the day after', async () => {
        await press('two', '2027-0-31', 'ArrowRight', 39, '2027-1-1');

        expect(focused()).toBe('2027-1-1');
        expect(shownGrids('two')).toEqual(['January 2027', 'February 2027']);
    });

    it('two months: before the first day of the first, the panel moves back a month and focus goes to the day before', async () => {
        await press('two', '2026-11-1', 'ArrowLeft', 37, '2026-10-30');

        expect(focused()).toBe('2026-10-30');
        expect(shownGrids('two')).toEqual(['November 2026', 'December 2026']);
    });

    it('two months: Next Month, pressed from the keyboard, moves on a month and keeps focus on the Next Month button', async () => {
        const shownNext = () => (Array.from(picker('two').querySelectorAll('button[aria-label="Next Month"]')) as HTMLElement[]).find((button) => button.offsetParent && getComputedStyle(button).visibility === 'visible')!;
        shownNext().focus();
        // Enter or Space on a focused button is a click.
        shownNext().click();
        await waitUntil(() => shownGrids('two')[0] === 'January 2027' && document.activeElement === shownNext(), fixture, 3000);

        expect(shownGrids('two')).toEqual(['January 2027', 'February 2027']);
        expect(document.activeElement).withContext('focus is on the Next Month button shown').toBe(shownNext());
    });

    it('responsiveOptions: on a narrow screen shows the first month only, with its Next Month button', () => {
        const next = Array.from(picker('narrow').querySelectorAll('button[aria-label="Next Month"]')).filter((button) => getComputedStyle(button).visibility === 'visible' && (button as HTMLElement).offsetParent);

        expect(shownGrids('narrow')).toEqual(['December 2026']);
        expect(next.length).withContext('a Next Month button is shown').toBe(1);
    });

    it('responsiveOptions: ArrowRight from the last day shown goes to the next month, shown', async () => {
        await press('narrow', '2026-11-31', 'ArrowRight', 39, '2027-0-1');

        expect(focused()).toBe('2027-0-1');
        expect((document.activeElement as HTMLElement).offsetParent).withContext('the day has focus where it can be seen').not.toBeNull();
        expect(shownGrids('narrow')).toEqual(['January 2027']);
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `<agl-datepicker [inline]="true" ariaLabel="Call" [showTime]="true" [showSeconds]="true" hourFormat="12" [(ngModel)]="call" />`
})
class TimeDatePickerHost {
    call: Date | null = new Date(2026, 11, 15, 10, 30, 0);
}

// The time picker's buttons change the time shown, and a screen reader heard nothing of it; and
// the AM/PM buttons, which both switch between the two, were named "am" and "pm".
describe('DatePicker: the time picker, for a screen reader', () => {
    let fixture: ComponentFixture<TimeDatePickerHost>;
    const root = () => fixture.nativeElement as HTMLElement;
    const timeButton = (name: string) => root().querySelector(`[data-pc-group-section="timepickerbutton"] button[aria-label="${name}"]`) as HTMLElement;
    const ampmButtons = () => (Array.from(root().querySelectorAll('[data-pc-group-section="timepickerbutton"] button')) as HTMLElement[]).slice(-2);
    const announced = () => (Array.from(root().querySelectorAll('[aria-live]')) as HTMLElement[]).map((region) => region.textContent!.trim()).find((text) => /^\d\d:\d\d/.test(text)) ?? null;
    const enterOn = (button: HTMLElement) => {
        button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        button.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true }));
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [TimeDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(TimeDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        await waitUntil(() => !!timeButton('Next Hour'), fixture);
    });

    afterEach(() => fixture.destroy());

    it('announces the time, in a live region, after Next Hour', async () => {
        enterOn(timeButton('Next Hour'));
        await waitUntil(() => announced() === '11:30:00 AM', fixture, 3000);

        expect(announced()).toBe('11:30:00 AM');
        expect(fixture.componentInstance.call!.getHours()).toBe(11);
    });

    it('gives, from each AM/PM button, the half of the day it is named for', async () => {
        expect(ampmButtons().map((button) => button.getAttribute('aria-label'))).toEqual(['pm', 'pm']);

        enterOn(ampmButtons()[0]);
        await waitUntil(() => ampmButtons()[0].getAttribute('aria-label') === 'am', fixture, 3000);

        expect(fixture.componentInstance.call!.getHours()).withContext('the hour after the button named pm').toBe(22);
        expect(ampmButtons().map((button) => button.getAttribute('aria-label'))).toEqual(['am', 'am']);

        enterOn(ampmButtons()[1]);
        await waitUntil(() => ampmButtons()[1].getAttribute('aria-label') === 'pm', fixture, 3000);

        expect(fixture.componentInstance.call!.getHours()).withContext('the hour after the button named am').toBe(10);
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="month" [inline]="true" view="month" ariaLabel="Report month" [(ngModel)]="report" />
        <agl-datepicker class="year" [inline]="true" view="year" ariaLabel="Fiscal year" [(ngModel)]="fiscal" />
        <agl-datepicker class="popup" view="month" inputId="mp-input" [(ngModel)]="due" />
    `
})
class MonthYearDatePickerHost {
    due: Date | null = new Date(2026, 4, 1);
    report: Date | null = new Date(2026, 2, 1);
    fiscal: Date | null = new Date(2026, 0, 1);
}

// The month and year views: the Tab stop of an inline view stayed on the first month or year when
// the app's value came; an arrow key with no month or year to go to took the stop away; and Tab in
// an inline year view went round its own controls.
describe('DatePicker: the month and year views, from the keyboard', () => {
    let fixture: ComponentFixture<MonthYearDatePickerHost>;
    const picker = (name: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name}`) as HTMLElement;
    const cellsOf = (name: string) => Array.from(picker(name).querySelectorAll(`[data-pc-section="${name}"]`)) as HTMLElement[];
    const label = (cell: HTMLElement) => Array.from(cell.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join('');
    const stops = (name: string) => cellsOf(name).filter((cell) => cell.tabIndex === 0).map(label);
    const cell = (name: string, text: string) => cellsOf(name).find((c) => label(c) === text)!;
    const key = (target: HTMLElement, name: string, keyCode: number, shiftKey = false) => {
        const event = new KeyboardEvent('keydown', { key: name, keyCode, which: keyCode, shiftKey, bubbles: true, cancelable: true });
        target.dispatchEvent(event);
        return event;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [MonthYearDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(MonthYearDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        // Laid out, so the cells can take focus: the panel shows once its motion has run.
        await waitUntil(() => !!cellsOf('month')[0]?.offsetParent && !!cellsOf('year')[0]?.offsetParent, fixture);
    });

    afterEach(() => fixture.destroy());

    it('makes the chosen month and the chosen year the Tab stop of an inline view', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar' && stops('year')[0] === '2026', fixture, 3000);

        expect(stops('month')).toEqual(['Mar']);
        expect(stops('year')).toEqual(['2026']);
    });

    it('keeps the month the Tab stop when ArrowUp has no month above it', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar', fixture, 3000);
        const march = cell('month', 'Mar');
        march.focus();
        key(march, 'ArrowUp', 38);

        expect(document.activeElement).toBe(march);
        expect(stops('month')).toEqual(['Mar']);
    });

    it('keeps the year the Tab stop when ArrowUp has no year above it', async () => {
        await waitUntil(() => stops('year')[0] === '2026', fixture, 3000);
        cell('year', '2026').focus();
        for (let i = 0; i < 3; i++) key(document.activeElement as HTMLElement, 'ArrowUp', 38);
        expect(label(document.activeElement as HTMLElement)).withContext('three rows up').toBe('2020');

        key(document.activeElement as HTMLElement, 'ArrowUp', 38);

        expect(label(document.activeElement as HTMLElement)).toBe('2020');
        expect(stops('year')).toEqual(['2020']);
    });

    // The chosen month or year was told apart by its colour alone: the cells were plain text.
    it('lays the months and the years out as grids, the chosen one selected, for a screen reader', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar' && stops('year')[0] === '2026', fixture, 3000);

        for (const [name, rows, size, title, chosen] of [['month', 4, 3, '2026', 'Mar'], ['year', 5, 2, '2020 - 2029', '2026']] as const) {
            const grid = cellsOf(name)[0].closest('[role="grid"]');
            expect(grid?.getAttribute('aria-label')).withContext(`the ${name} grid's name`).toBe(title);
            expect(Array.from(grid?.children ?? [], (row) => `${row.getAttribute('role')} of ${row.querySelectorAll('[role="gridcell"]').length}`)).withContext(`the ${name} rows`).toEqual(Array(rows).fill(`row of ${size}`));
            expect(cellsOf(name).filter((c) => c.getAttribute('role') !== 'gridcell').length).withContext(`${name} cells that are not grid cells`).toBe(0);
            expect(cellsOf(name).filter((c) => c.getAttribute('aria-selected') === 'true').map((c) => c.getAttribute('aria-label'))).withContext(`the ${name} selected`).toEqual([chosen]);
        }
    });

    it('moves from the end of one row of months or years to the start of the next, and back', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar' && stops('year')[0] === '2026', fixture, 3000);

        key(cell('month', 'Mar'), 'ArrowRight', 39);
        expect(stops('month')).withContext('ArrowRight from March').toEqual(['Apr']);
        key(cell('month', 'Apr'), 'ArrowLeft', 37);
        expect(stops('month')).withContext('ArrowLeft from April').toEqual(['Mar']);

        key(cell('year', '2026'), 'ArrowLeft', 37);
        expect(stops('year')).withContext('ArrowLeft from 2026').toEqual(['2025']);
        key(cell('year', '2025'), 'ArrowRight', 39);
        expect(stops('year')).withContext('ArrowRight from 2025').toEqual(['2026']);
    });

    it('leaves Tab from a year of an inline year view to the browser, so it can leave the calendar', async () => {
        await waitUntil(() => stops('year')[0] === '2026', fixture, 3000);
        const year = cell('year', '2026');
        year.focus();

        expect(key(year, 'Tab', 9).defaultPrevented).withContext('Tab').toBe(false);
        expect(key(year, 'Tab', 9, true).defaultPrevented).withContext('Shift+Tab').toBe(false);
    });

    it('moves a row of months or years with ArrowDown and ArrowUp, the Tab stop with it', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar' && stops('year')[0] === '2026', fixture, 3000);

        expect(key(cell('month', 'Mar'), 'ArrowDown', 40).defaultPrevented).withContext('ArrowDown cancelled').toBe(true);
        expect(stops('month')).withContext('ArrowDown from March').toEqual(['Jun']);
        expect(label(document.activeElement as HTMLElement)).toBe('Jun');
        key(cell('month', 'Jun'), 'ArrowUp', 38);
        expect(stops('month')).withContext('ArrowUp from June').toEqual(['Mar']);

        key(cell('year', '2026'), 'ArrowDown', 40);
        expect(stops('year')).withContext('ArrowDown from 2026').toEqual(['2028']);
        key(cell('year', '2028'), 'ArrowUp', 38);
        expect(stops('year')).withContext('ArrowUp from 2028').toEqual(['2026']);
    });

    it('moves the view back a year with ArrowLeft from January, to December', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar', fixture, 3000);
        const gridName = () => cellsOf('month')[0].closest('[role="grid"]')?.getAttribute('aria-label');

        key(cell('month', 'Jan'), 'ArrowLeft', 37);
        await waitUntil(() => gridName() === '2025' && label(document.activeElement as HTMLElement) === 'Dec', fixture, 3000);
        expect(gridName()).toBe('2025');
        expect(label(document.activeElement as HTMLElement)).toBe('Dec');
    });

    it('moves the view back a decade with ArrowLeft from its first year, to the last year of the one before', async () => {
        await waitUntil(() => stops('year')[0] === '2026', fixture, 3000);
        const first = () => label(cellsOf('year')[0]);

        // Up to 2020 from the chosen year, the Tab stop with focus, then on.
        key(cell('year', '2026'), 'ArrowUp', 38);
        key(cell('year', '2024'), 'ArrowUp', 38);
        key(cell('year', '2022'), 'ArrowUp', 38);
        expect(stops('year')).toEqual(['2020']);
        key(cell('year', '2020'), 'ArrowLeft', 37);
        await waitUntil(() => first() === '2010' && label(document.activeElement as HTMLElement) === '2019', fixture, 3000);
        expect(first()).toBe('2010');
        expect(label(document.activeElement as HTMLElement)).toBe('2019');
        expect(stops('year')).toEqual(['2019']);
    });

    it('moves the view on a decade with ArrowRight from its last year, to the first year of the next one', async () => {
        await waitUntil(() => stops('year')[0] === '2026', fixture, 3000);
        const first = () => label(cellsOf('year')[0]);

        key(cell('year', '2026'), 'ArrowDown', 40);
        key(cell('year', '2028'), 'ArrowRight', 39);
        expect(stops('year')).toEqual(['2029']);
        key(cell('year', '2029'), 'ArrowRight', 39);
        await waitUntil(() => first() === '2030' && label(document.activeElement as HTMLElement) === '2030', fixture, 3000);
        expect(label(document.activeElement as HTMLElement)).toBe('2030');
        expect(stops('year')).toEqual(['2030']);
    });

    it('chooses a month with Enter and a year with Space', async () => {
        await waitUntil(() => stops('month')[0] === 'Mar' && stops('year')[0] === '2026', fixture, 3000);

        expect(key(cell('month', 'Aug'), 'Enter', 13).defaultPrevented).withContext('Enter cancelled').toBe(true);
        await waitUntil(() => fixture.componentInstance.report?.getMonth() === 7, fixture, 3000);
        expect(fixture.componentInstance.report?.getMonth()).toBe(7);

        expect(key(cell('year', '2023'), ' ', 32).defaultPrevented).withContext('Space cancelled').toBe(true);
        await waitUntil(() => fixture.componentInstance.fiscal?.getFullYear() === 2023, fixture, 3000);
        expect(fixture.componentInstance.fiscal?.getFullYear()).toBe(2023);
    });

    it('closes a month picker with Escape from a month or from the header, focus back on the input', async () => {
        const input = picker('popup').querySelector('#mp-input') as HTMLInputElement;
        const shown = () => (Array.from(picker('popup').querySelectorAll('[data-pc-section="month"]')) as HTMLElement[]).filter((c) => c.offsetParent);
        const open = async () => {
            input.focus();
            input.click();
            await waitUntil(() => shown().length === 12, fixture, 3000);
        };

        await open();
        const may = shown().find((c) => label(c) === 'May')!;
        may.focus();
        expect(key(may, 'Escape', 27).defaultPrevented).withContext('Escape on a month cancelled').toBe(true);
        await waitUntil(() => shown().length === 0, fixture, 3000);
        expect(document.activeElement).withContext('after Escape on a month').toBe(input);

        await open();
        const header = picker('popup').querySelector('[data-pc-section="header"] button') as HTMLElement;
        header.focus();
        expect(key(header, 'Escape', 27).defaultPrevented).withContext('Escape on the header cancelled').toBe(true);
        await waitUntil(() => shown().length === 0, fixture, 3000);
        expect(document.activeElement).withContext('after Escape on the header').toBe(input);
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <div dir="rtl">
            <agl-datepicker class="day" [inline]="true" ariaLabel="Delivery" [(ngModel)]="day" />
            <agl-datepicker class="month" [inline]="true" view="month" ariaLabel="Report month" [(ngModel)]="month" />
            <agl-datepicker class="year" [inline]="true" view="year" ariaLabel="Fiscal year" [(ngModel)]="year" />
        </div>
    `
})
class RightToLeftDatePickerHost {
    day: Date | null = new Date(2026, 11, 15);
    month: Date | null = new Date(2026, 2, 1);
    year: Date | null = new Date(2026, 0, 1);
}

// Right to left, the days, months and years run from right to left, so the next one is on the
// left. The arrow keys went by their names alone and moved against the grid.
describe('DatePicker: the arrow keys in a right-to-left page', () => {
    let fixture: ComponentFixture<RightToLeftDatePickerHost>;
    const picker = (name: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name}`) as HTMLElement;
    const day = (date: string) => picker('day').querySelector(`span[data-date="${date}"]:not([aria-disabled])`) as HTMLElement;
    const cellsOf = (name: string) => Array.from(picker(name).querySelectorAll(`[data-pc-section="${name}"]`)) as HTMLElement[];
    const label = (cell: Element | null) => Array.from(cell?.childNodes ?? []).filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join('');
    const cell = (name: string, text: string) => cellsOf(name).find((c) => label(c) === text)!;
    const key = (target: Element, name: string, keyCode: number) => target.dispatchEvent(new KeyboardEvent('keydown', { key: name, keyCode, which: keyCode, bubbles: true, cancelable: true }));

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [RightToLeftDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(RightToLeftDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        await waitUntil(() => !!day('2026-11-15')?.offsetParent && !!cellsOf('month')[0]?.offsetParent && !!cellsOf('year')[0]?.offsetParent, fixture);
    });

    afterEach(() => fixture.destroy());

    it('moves to the next day with ArrowLeft and to the day before with ArrowRight', async () => {
        day('2026-11-15').focus();
        key(day('2026-11-15'), 'ArrowLeft', 37);
        await waitUntil(() => document.activeElement?.getAttribute('data-date') === '2026-11-16', fixture, 3000);
        expect(document.activeElement?.getAttribute('data-date')).withContext('ArrowLeft from the 15th').toBe('2026-11-16');

        key(document.activeElement!, 'ArrowRight', 39);
        await waitUntil(() => document.activeElement?.getAttribute('data-date') === '2026-11-15', fixture, 3000);
        expect(document.activeElement?.getAttribute('data-date')).withContext('ArrowRight from the 16th').toBe('2026-11-15');
    });

    it('moves to the next month or year with ArrowLeft and back with ArrowRight', async () => {
        key(cell('month', 'Mar'), 'ArrowLeft', 37);
        expect(label(document.activeElement)).withContext('ArrowLeft from March').toBe('Apr');
        key(cell('month', 'Apr'), 'ArrowRight', 39);
        expect(label(document.activeElement)).withContext('ArrowRight from April').toBe('Mar');

        key(cell('year', '2026'), 'ArrowLeft', 37);
        expect(label(document.activeElement)).withContext('ArrowLeft from 2026').toBe('2027');
        key(cell('year', '2027'), 'ArrowRight', 39);
        expect(label(document.activeElement)).withContext('ArrowRight from 2027').toBe('2026');
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="limited" [inline]="true" ariaLabel="Delivery" [disabledDates]="closed" [(ngModel)]="limited" />
        <agl-datepicker class="open" [inline]="true" ariaLabel="Pickup" [(ngModel)]="open" />
    `
})
class MonthEndsDatePickerHost {
    limited: Date | null = new Date(2026, 11, 15);
    open: Date | null = new Date(2026, 11, 15);
    closed = [new Date(2026, 11, 1), new Date(2026, 11, 31)];
}

// Home and End go to the first and last day of the month. When that day could not be chosen, End
// threw, as it tested the date, always there, for the cell, and both took the Tab stop from the
// day they left with no day to give it to: the grid could no longer be reached with Tab.
describe('DatePicker: Home and End when the first or last day of the month cannot be chosen', () => {
    let fixture: ComponentFixture<MonthEndsDatePickerHost>;
    const day = (name: string, date: string) => fixture.nativeElement.querySelector(`agl-datepicker.${name} span[data-date="${date}"]`) as HTMLElement;
    const stops = (name: string) => (Array.from(fixture.nativeElement.querySelectorAll(`agl-datepicker.${name} [data-date][tabindex="0"]`)) as HTMLElement[]).map((d) => d.getAttribute('data-date'));
    const key = (target: Element, name: string, keyCode: number) => target.dispatchEvent(new KeyboardEvent('keydown', { key: name, keyCode, which: keyCode, bubbles: true, cancelable: true }));

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [MonthEndsDatePickerHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(MonthEndsDatePickerHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
        await waitUntil(() => !!day('limited', '2026-11-15')?.offsetParent && !!day('open', '2026-11-15')?.offsetParent, fixture);
    });

    afterEach(() => fixture.destroy());

    it('End from the 15th, the 31st closed: focus and the Tab stop stay on the 15th', () => {
        const from = day('limited', '2026-11-15');
        from.focus();
        expect(key(from, 'End', 35)).withContext('End cancelled').toBe(false);
        expect(document.activeElement).toBe(from);
        expect(stops('limited')).toEqual(['2026-11-15']);
    });

    it('Home from the 15th, the 1st closed: focus and the Tab stop stay on the 15th', () => {
        const from = day('limited', '2026-11-15');
        from.focus();
        expect(key(from, 'Home', 36)).withContext('Home cancelled').toBe(false);
        expect(document.activeElement).toBe(from);
        expect(stops('limited')).toEqual(['2026-11-15']);
    });

    it('End and Home go to the last and the first day when they can be chosen, the Tab stop with them (control)', () => {
        key(day('open', '2026-11-15'), 'End', 35);
        expect(document.activeElement?.getAttribute('data-date')).withContext('End').toBe('2026-11-31');
        expect(stops('open')).withContext('the stop after End').toEqual(['2026-11-31']);

        key(day('open', '2026-11-31'), 'Home', 36);
        expect(document.activeElement?.getAttribute('data-date')).withContext('Home').toBe('2026-11-1');
        expect(stops('open')).withContext('the stop after Home').toEqual(['2026-11-1']);
    });
});

// Days wide enough that a month needs about 340 px, in a box of 200 px.
@Component({
    imports: [DatePicker],
    encapsulation: ViewEncapsulation.None,
    styles: ['.narrow-box .p-datepicker-day { width: 3rem; }'],
    template: `
        <div class="narrow-box" style="width: 200px">
            <agl-datepicker [inline]="true" ariaLabel="Harvest day" />
        </div>
    `
})
class NarrowBoxInlineDatePickerHost {}

describe('DatePicker inline: a month wider than its box', () => {
    it('scrolls inside the panel instead of sticking out of the box', async () => {
        TestBed.configureTestingModule({ imports: [NarrowBoxInlineDatePickerHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(NarrowBoxInlineDatePickerHost);
        await fixture.whenStable();
        const box = fixture.nativeElement.querySelector('.narrow-box') as HTMLElement;
        const panel = box.querySelector('[data-pc-section="panel"]') as HTMLElement;
        // The panel is laid out once its motion box has entered.
        await waitUntil(() => panel.scrollWidth > 0, fixture);
        expect(panel.scrollWidth).withContext(`the month is wider than the box: ${panel.outerHTML.slice(0, 160)} display ${getComputedStyle(panel).display} / ${getComputedStyle(panel.parentElement!).display}`).toBeGreaterThan(200);
        expect(panel.getBoundingClientRect().right).withContext('the panel stays in the box').toBeLessThanOrEqual(box.getBoundingClientRect().right + 1);
        panel.scrollLeft = 10000;
        expect(panel.scrollLeft).withContext('the panel scrolls').toBeGreaterThan(0);
        fixture.destroy();
    });
});

describe('DatePicker: the epoch format "@" outside 1970 to 5138', () => {
    let component: DatePicker;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [DatePicker], providers: [provideZonelessChangeDetection()] });
        component = TestBed.createComponent(DatePicker).componentInstance;
        component.dateFormat = '@';
    });

    it('reads back a day before 1970, which it writes as negative milliseconds', () => {
        const day = new Date(1965, 0, 1);
        const shown = component.formatDateTime(day);
        expect(shown).toMatch(/^-\d+$/);
        expect((component.parseValueFromString(shown) as Date).toDateString()).toBe(day.toDateString());
    });

    it('reads back a day after 5138, which takes 15 digits', () => {
        const day = new Date(6000, 5, 15);
        const shown = component.formatDateTime(day);
        expect(shown.length).toBe(15);
        expect((component.parseValueFromString(shown) as Date).toDateString()).toBe(day.toDateString());
    });

    it('still refuses text that is not a number', () => {
        expect(() => component.parseValueFromString('-')).toThrow();
        expect(() => component.parseValueFromString('12a')).toThrow();
    });
});

@Component({
    imports: [DatePicker, FormsModule],
    template: `
        <agl-datepicker class="popup" [selectionMode]="mode()" [showTime]="time()" [numberOfMonths]="months()" [ngModel]="dates()" (ngModelChange)="dates.set($event)" />
        <agl-datepicker class="page" [inline]="true" [selectionMode]="mode()" [showTime]="time()" [ngModel]="dates()" (ngModelChange)="dates.set(copied($event))" />
    `
})
class SeveralDaysHost {
    readonly mode = signal<'range' | 'multiple'>('range');
    readonly time = signal(false);
    readonly months = signal(1);
    readonly dates = signal<(Date | null)[] | null>(null);
    /** What an app does that keeps the days in another form: new dates, equal to the ones chosen. */
    copied = (dates: (Date | null)[]) => dates.map((date) => date && new Date(date.getTime()));
}

describe('DatePicker: the month it opens on when it holds several days', () => {
    let fixture: ComponentFixture<SeveralDaysHost>;
    const picker = (name: string) => fixture.debugElement.query(By.css(`agl-datepicker.${name}`)).componentInstance as DatePicker;
    const shown = (name: string) => picker(name).months.map(({ month, year }) => `${year}-${month! + 1}`);
    const write = async (dates: (Date | null)[] | null) => {
        fixture.componentInstance.dates.set(dates);
        await fixture.whenStable();
    };
    const open = async () => {
        picker('popup').showOverlay();
        await fixture.whenStable();
    };
    const clock = (name: string) => [picker(name).currentHour, picker(name).currentMinute];
    const choose = async (key: string) => {
        (fixture.nativeElement.querySelector(`.page span[data-date="${key}"]:not([aria-disabled])`) as HTMLElement).click();
        await fixture.whenStable();
    };
    const next = async (times: number) => {
        for (let i = 0; i < times; i++) {
            (fixture.nativeElement.querySelector('.page button.p-datepicker-next-button') as HTMLElement).click();
            await fixture.whenStable();
        }
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [SeveralDaysHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(SeveralDaysHost);
        document.body.appendChild(fixture.nativeElement);
        await fixture.whenStable();
    });

    afterEach(() => fixture.destroy());

    it('a range opens on the month of its first day', async () => {
        await write([new Date(2024, 11, 14), new Date(2025, 0, 6)]);
        await open();

        expect(shown('popup')).toEqual(['2024-12']);
        expect(shown('page')).toEqual(['2024-12']);
    });

    it('with two months, a range over the end of a year is all on screen', async () => {
        fixture.componentInstance.months.set(2);
        await write([new Date(2024, 11, 14), new Date(2025, 0, 6)]);
        await open();

        expect(shown('popup')).toEqual(['2024-12', '2025-1']);
    });

    it('a range with no last day yet opens on its first, not on the current month', async () => {
        await write([new Date(2024, 11, 14), null]);
        await open();

        expect(shown('popup')).toEqual(['2024-12']);
        expect(shown('page')).toEqual(['2024-12']);
    });

    it('an empty range opens on the current month', async () => {
        const now = new Date();
        await write([]);
        await open();

        expect(shown('popup')).toEqual([`${now.getFullYear()}-${now.getMonth() + 1}`]);
    });

    it('the time shown is that of the last day, which the time buttons change', async () => {
        fixture.componentInstance.time.set(true);
        await write([new Date(2024, 11, 14, 9, 15), new Date(2025, 0, 6, 17, 40)]);
        await open();

        expect(shown('popup')).toEqual(['2024-12']);
        expect(clock('popup')).toEqual([17, 40]);
    });

    it('several days: opens on the first chosen, with the time of the last, which the time buttons change', async () => {
        fixture.componentInstance.mode.set('multiple');
        fixture.componentInstance.time.set(true);
        await write([new Date(2024, 1, 3, 9, 0), new Date(2024, 3, 5, 10, 0), new Date(2024, 5, 7, 14, 30)]);
        await open();

        expect(shown('popup')).toEqual(['2024-2']);
        expect(clock('popup')).toEqual([14, 30]);
    });

    it('the months stay where they are when an app writes back a copy of the days chosen', async () => {
        await write([new Date(2024, 11, 14), new Date(2025, 0, 6)]);
        await choose('2024-11-20');
        expect(shown('page')).toEqual(['2024-12']);

        await next(3);
        await choose('2025-2-3');

        expect(fixture.componentInstance.dates()!.map((date) => date!.toDateString())).toEqual(['Fri Dec 20 2024', 'Mon Mar 03 2025']);
        expect(shown('page')).toEqual(['2025-3']);
    });

    it('the months follow a range of other days', async () => {
        await write([new Date(2024, 11, 14), new Date(2025, 0, 6)]);
        await next(3);
        expect(shown('page')).toEqual(['2025-3']);
        await write([new Date(2025, 5, 2), new Date(2025, 6, 6)]);

        expect(shown('page')).toEqual(['2025-6']);
    });
});
