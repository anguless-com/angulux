import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal, Type, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { disabled, FieldTree, form, FormField, minLength, readonly, required, submit } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { TreeNode } from '@anguless/angulux/api';
import { AutoComplete } from '@anguless/angulux/autocomplete';
import { CascadeSelect } from '@anguless/angulux/cascadeselect';
import { Checkbox } from '@anguless/angulux/checkbox';
import { ColorPicker } from '@anguless/angulux/colorpicker';
import { provideAngulux } from '@anguless/angulux/config';
import { DatePicker } from '@anguless/angulux/datepicker';
import { InputMask } from '@anguless/angulux/inputmask';
import { InputNumber } from '@anguless/angulux/inputnumber';
import { InputOtp } from '@anguless/angulux/inputotp';
import { InputText } from '@anguless/angulux/inputtext';
import { Knob } from '@anguless/angulux/knob';
import { Editor } from '@anguless/angulux/editor';
import { Listbox } from '@anguless/angulux/listbox';
import { MultiSelect } from '@anguless/angulux/multiselect';
import { Password, PasswordDirective } from '@anguless/angulux/password';
import { RadioButton } from '@anguless/angulux/radiobutton';
import { Rating } from '@anguless/angulux/rating';
import { Select } from '@anguless/angulux/select';
import { SelectButton } from '@anguless/angulux/selectbutton';
import { Slider } from '@anguless/angulux/slider';
import { Textarea } from '@anguless/angulux/textarea';
import { ToggleButton } from '@anguless/angulux/togglebutton';
import { ToggleSwitch } from '@anguless/angulux/toggleswitch';
import { TreeSelect } from '@anguless/angulux/treeselect';
import { settled, waitUntil } from './spec-helpers';

/**
 * Signal Forms' `[formField]` on every form control this library ships.
 *
 * WHY ONE FILE AND NOT FIFTEEN. The contract under test belongs to the base classes, not to any
 * one control: `[formField]` writes a field's state into every input of the element that
 * carries the matching NAME — `invalid`, `touched`, `dirty`, `required`, `disabled`, `name`,
 * `min`, `max`, `pattern` — and the controls inherit those inputs. A table keeps every control
 * asked the same questions, and a promoted module is one more row rather than one more copy.
 *
 * WHAT A ROW HAS TO SAY. Where the invalid style lands, which element a keyboard reaches (it
 * carries `aria-invalid`), how the control is touched and how a user commits a value. Those
 * differ per control, and guessing them is how a test ends up asserting on the wrong element and
 * passing for that reason.
 */

const OPTIONS = ['Rome', 'Paris'];

/** Once it is shown each node knows the one it is in, so the value goes round in a circle. */
const FOLDERS: TreeNode[] = [{ key: 'work', label: 'Work', expanded: true, children: [{ key: 'plans', label: 'Plans' }] }];

interface FieldHost {
    model: WritableSignal<{ answer: any }>;
    f: FieldTree<{ answer: any }>;
    off: WritableSignal<boolean>;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, InputNumber],
    template: `<agl-inputnumber [formField]="f.answer" />`
})
class InputNumberHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as number | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, DatePicker],
    template: `<agl-datepicker [formField]="f.answer" dateFormat="yy-mm-dd" />`
})
class DatePickerHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as Date | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Select],
    template: `<agl-select [formField]="f.answer" [options]="options" />`
})
class SelectHost implements FieldHost {
    options = OPTIONS;
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, MultiSelect],
    template: `<agl-multiselect [formField]="f.answer" [options]="options" />`
})
class MultiSelectHost implements FieldHost {
    options = OPTIONS;
    off = signal(false);
    model = signal({ answer: [] as string[] });
    // Signal Forms counts an empty array as a value, so "pick at least one" is a length rule.
    f = form(this.model, (p) => {
        minLength(p.answer, 1);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Checkbox],
    template: `<agl-checkbox [formField]="f.answer" [binary]="true" />`
})
class CheckboxHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: false });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Checkbox],
    template: `<agl-checkbox [formField]="f.answer" value="Rome" />`
})
class CheckboxGroupHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: [] as string[] });
    f = form(this.model, (p) => {
        minLength(p.answer, 1);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, RadioButton],
    template: `
        <agl-radiobutton [formField]="f.answer" value="Rome" />
        <agl-radiobutton [formField]="f.answer" value="Paris" />
    `
})
class RadioButtonHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, ToggleSwitch],
    template: `<agl-toggleswitch [formField]="f.answer" />`
})
class ToggleSwitchHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: false });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, ToggleButton],
    template: `<agl-togglebutton [formField]="f.answer" onLabel="On" offLabel="Off" />`
})
class ToggleButtonHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: false });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, SelectButton],
    template: `<agl-selectbutton [formField]="f.answer" [options]="options" />`
})
class SelectButtonHost implements FieldHost {
    options = OPTIONS;
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, ColorPicker],
    template: `<agl-colorpicker [formField]="f.answer" />`
})
class ColorPickerHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Password],
    template: `<agl-password [formField]="f.answer" [feedback]="false" />`
})
class PasswordHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, PasswordDirective],
    template: `<input type="password" aglPassword [feedback]="false" [formField]="f.answer" />`
})
class PasswordDirectiveHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, InputText],
    template: `<input aglInputText [formField]="f.answer" />`
})
class InputTextHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Textarea],
    template: `<textarea aglTextarea [autoResize]="true" [formField]="f.answer"></textarea>`
})
class TextareaHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, AutoComplete],
    template: `<agl-autocomplete [formField]="f.answer" [suggestions]="options" />`
})
class AutoCompleteHost implements FieldHost {
    options = OPTIONS;
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, AutoComplete],
    template: `<agl-autocomplete [formField]="f.answer" [multiple]="true" [typeahead]="false" />`
})
class AutoCompleteMultipleHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: [] as string[] });
    f = form(this.model, (p) => {
        minLength(p.answer, 1);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, CascadeSelect],
    template: `<agl-cascadeselect [formField]="f.answer" [options]="options" optionLabel="name" optionValue="name" optionGroupLabel="name" [optionGroupChildren]="['cities']" />`
})
class CascadeSelectHost implements FieldHost {
    options = [{ name: 'Italy', cities: [{ name: 'Rome' }] }, { name: 'France', cities: [{ name: 'Paris' }] }];
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, InputMask],
    template: `<agl-inputmask [formField]="f.answer" mask="99-99" />`
})
class InputMaskHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: '' });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, InputOtp],
    template: `<agl-inputotp [formField]="f.answer" />`
})
class InputOtpHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Knob],
    template: `<agl-knob [formField]="f.answer" />`
})
class KnobHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as number | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Rating],
    template: `<agl-rating [formField]="f.answer" />`
})
class RatingHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as number | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Slider],
    template: `<agl-slider [formField]="f.answer" />`
})
class SliderHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as number | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Listbox],
    template: `<agl-listbox [formField]="f.answer" [options]="options" />`
})
class ListboxHost implements FieldHost {
    options = OPTIONS;
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Editor],
    template: `<agl-editor [formField]="f.answer" />`
})
class EditorHost implements FieldHost {
    off = signal(false);
    model = signal({ answer: null as string | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, TreeSelect],
    template: `<agl-treeselect [formField]="f.answer" [options]="options" />`
})
class TreeSelectHost implements FieldHost {
    options = FOLDERS;
    off = signal(false);
    model = signal({ answer: null as TreeNode | null });
    f = form(this.model, (p) => {
        required(p.answer);
        disabled(p.answer, { when: () => this.off() });
    });
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Select],
    template: `<agl-select [formField]="f.answer" [options]="options" [editable]="true" />`
})
class EditableSelectHost {
    options = OPTIONS;
    model = signal({ answer: '' });
    f = form(this.model, (p) => required(p.answer));
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, InputNumber, DatePicker, Select, MultiSelect, Checkbox, RadioButton, ToggleSwitch, ToggleButton, SelectButton, ColorPicker, Password, PasswordDirective, InputText, Textarea],
    template: `
        <form [formGroup]="group">
            <agl-inputnumber id="inputnumber" formControlName="amount" [invalid]="invalid()" />
            <agl-datepicker id="datepicker" formControlName="when" [invalid]="invalid()" />
            <agl-select id="select" formControlName="city" [options]="options" [invalid]="invalid()" />
            <agl-multiselect id="multiselect" formControlName="cities" [options]="options" [invalid]="invalid()" />
            <agl-checkbox id="checkbox" formControlName="agree" [binary]="true" [invalid]="invalid()" />
            <agl-radiobutton id="radiobutton" formControlName="city" value="Rome" [invalid]="invalid()" />
            <agl-toggleswitch id="toggleswitch" formControlName="agree" [invalid]="invalid()" />
            <agl-togglebutton id="togglebutton" formControlName="agree" [invalid]="invalid()" />
            <agl-selectbutton id="selectbutton" formControlName="city" [options]="options" [invalid]="invalid()" />
            <agl-colorpicker id="colorpicker" formControlName="color" [invalid]="invalid()" />
            <agl-password id="password" formControlName="secret" [feedback]="false" [invalid]="invalid()" />
            <input id="passworddirective" type="password" aglPassword formControlName="secret" [feedback]="false" [invalid]="invalid()" />
            <input id="inputtext" aglInputText formControlName="name" [invalid]="invalid()" />
            <textarea id="textarea" aglTextarea formControlName="note" [invalid]="invalid()"></textarea>
        </form>
    `
})
class ReactiveInvalidHost {
    options = OPTIONS;
    invalid = signal(true);
    group = new FormGroup({
        amount: new FormControl<number | null>(null),
        when: new FormControl<Date | null>(null),
        city: new FormControl<string | null>(null),
        cities: new FormControl<string[]>([]),
        agree: new FormControl(false),
        color: new FormControl(''),
        secret: new FormControl(''),
        name: new FormControl(''),
        note: new FormControl('')
    });
}

type Fixture = ComponentFixture<FieldHost>;

const el = (root: HTMLElement, selector: string) => {
    const found = root.querySelector<HTMLElement>(selector);

    if (!found) throw new Error(`the fixture rendered no ${selector}`);

    return found;
};

const instanceOf = <T>(fixture: Fixture, type: Type<T>): T => fixture.debugElement.query(By.directive(type)).injector.get(type);

/** Type into a native input the way a browser reports it: the value lands, then `input` fires. */
const typeInto = (input: HTMLElement, text: string) => {
    (input as HTMLInputElement).value = text;
    input.dispatchEvent(new Event('input'));
};

/**
 * Settle, then check once more. SelectButton hands its selection to its buttons through
 * `[ngModel]`, which writes a microtask after the pass that changed it; the second pass is what
 * renders that write.
 */
async function stable(fixture: ComponentFixture<unknown>): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
}

interface Case {
    name: string;
    host: Type<FieldHost>;
    /** The element whose class list carries `p-invalid`; null for a control that has no invalid style. */
    styled: ((root: HTMLElement) => HTMLElement) | null;
    /** The element a keyboard user lands on. It carries `aria-invalid`. */
    focusable: (root: HTMLElement) => HTMLElement;
    /** Which state attributes the control renders on its focusable element. */
    renders: { name: boolean; required: boolean; disabled: boolean };
    /** For a control with no native element to carry `disabled`: how it shows the state instead. */
    showsDisabled?: (root: HTMLElement) => boolean;
    /**
     * How a user touches the control. `form` is for controls with no touch gesture of their own
     * that leaves the value alone — a toggle button is touched by the click that changes it.
     */
    touch: 'blur' | 'focus' | 'form' | 'leave';
    /** A value that satisfies the field, written from the model side. */
    valid: unknown;
    /** Asserts that the control shows `valid`. */
    shows: (root: HTMLElement, fixture: Fixture) => void;
    /** Commits a value the way a user does, and resolves to what the model must then hold. */
    commit: (root: HTMLElement, fixture: Fixture) => Promise<unknown>;
}

const CASES: Case[] = [
    {
        name: 'InputNumber',
        host: InputNumberHost,
        styled: (root) => el(root, 'agl-inputnumber'),
        focusable: (root) => el(root, 'agl-inputnumber input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 42,
        shows: (root) => expect((el(root, 'agl-inputnumber input') as HTMLInputElement).value).toBe('42'),
        commit: async (root) => {
            const input = el(root, 'agl-inputnumber input') as HTMLInputElement;
            input.value = '7';
            input.dispatchEvent(new Event('blur'));
            return 7;
        }
    },
    {
        name: 'DatePicker',
        host: DatePickerHost,
        styled: (root) => el(root, 'agl-datepicker'),
        focusable: (root) => el(root, 'agl-datepicker input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: new Date(2024, 0, 15),
        shows: (root) => expect((el(root, 'agl-datepicker input') as HTMLInputElement).value).toBe('2024-01-15'),
        commit: async (root) => {
            const input = el(root, 'agl-datepicker input');
            input.dispatchEvent(new KeyboardEvent('keydown', { key: '5' }));
            typeInto(input, '2024-03-05');
            return new Date(2024, 2, 5);
        }
    },
    {
        name: 'Select',
        host: SelectHost,
        styled: (root) => el(root, 'agl-select'),
        focusable: (root) => el(root, 'agl-select [role="combobox"]'),
        // The non-editable label is a span: it can carry required/disabled, but a name belongs to a
        // form-submitted input and Select renders none here.
        renders: { name: false, required: true, disabled: true },
        touch: 'blur',
        valid: 'Paris',
        shows: (root) => expect(el(root, 'agl-select [role="combobox"]').textContent!.trim()).toBe('Paris'),
        commit: async (root, fixture) => {
            instanceOf(fixture, Select).onOptionSelect(new Event('click'), 'Rome');
            return 'Rome';
        }
    },
    {
        name: 'MultiSelect',
        host: MultiSelectHost,
        styled: (root) => el(root, 'agl-multiselect'),
        focusable: (root) => el(root, 'agl-multiselect input[role="combobox"]'),
        renders: { name: true, required: false, disabled: true },
        touch: 'blur',
        valid: ['Paris'],
        shows: (root) => expect(el(root, 'agl-multiselect .p-multiselect-label').textContent!.trim()).toBe('Paris'),
        commit: async (root, fixture) => {
            instanceOf(fixture, MultiSelect).onOptionSelect({ originalEvent: new Event('click'), option: 'Rome' });
            return ['Rome'];
        }
    },
    {
        name: 'Checkbox (binary)',
        host: CheckboxHost,
        styled: (root) => el(root, 'agl-checkbox'),
        focusable: (root) => el(root, 'agl-checkbox input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: true,
        shows: (root) => expect((el(root, 'agl-checkbox input') as HTMLInputElement).checked).toBeTrue(),
        commit: async (root) => {
            el(root, 'agl-checkbox input').click();
            return true;
        }
    },
    {
        name: 'Checkbox (group)',
        host: CheckboxGroupHost,
        styled: (root) => el(root, 'agl-checkbox'),
        focusable: (root) => el(root, 'agl-checkbox input'),
        renders: { name: true, required: false, disabled: true },
        touch: 'blur',
        valid: ['Rome'],
        shows: (root) => expect((el(root, 'agl-checkbox input') as HTMLInputElement).checked).toBeTrue(),
        commit: async (root) => {
            el(root, 'agl-checkbox input').click();
            return ['Rome'];
        }
    },
    {
        name: 'RadioButton',
        host: RadioButtonHost,
        styled: (root) => el(root, 'agl-radiobutton'),
        focusable: (root) => el(root, 'agl-radiobutton input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'Paris',
        shows: (root) => {
            const [rome, paris] = Array.from(root.querySelectorAll<HTMLInputElement>('agl-radiobutton input'));
            expect([rome.checked, paris.checked]).toEqual([false, true]);
        },
        commit: async (root) => {
            el(root, 'agl-radiobutton input').click();
            return 'Rome';
        }
    },
    {
        name: 'ToggleSwitch',
        host: ToggleSwitchHost,
        styled: (root) => el(root, 'agl-toggleswitch'),
        focusable: (root) => el(root, 'agl-toggleswitch input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: true,
        shows: (root) => expect((el(root, 'agl-toggleswitch input') as HTMLInputElement).checked).toBeTrue(),
        commit: async (root) => {
            el(root, 'agl-toggleswitch').click();
            return true;
        }
    },
    {
        name: 'ToggleButton',
        host: ToggleButtonHost,
        styled: (root) => el(root, 'agl-togglebutton'),
        focusable: (root) => el(root, 'agl-togglebutton'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => el(root, 'agl-togglebutton').classList.contains('p-disabled'),
        touch: 'form',
        valid: true,
        shows: (root) => expect(el(root, 'agl-togglebutton').getAttribute('aria-pressed')).toBe('true'),
        commit: async (root) => {
            el(root, 'agl-togglebutton').click();
            return true;
        }
    },
    {
        name: 'SelectButton',
        host: SelectButtonHost,
        styled: (root) => el(root, 'agl-selectbutton'),
        // The group carries the state: its buttons are the options, not the field.
        focusable: (root) => el(root, 'agl-selectbutton'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => Array.from(root.querySelectorAll('agl-selectbutton agl-togglebutton')).every((b) => b.classList.contains('p-disabled')),
        touch: 'form',
        valid: 'Paris',
        shows: (root) => {
            const pressed = Array.from(root.querySelectorAll('agl-selectbutton agl-togglebutton')).map((b) => b.getAttribute('aria-pressed'));
            expect(pressed).toEqual(['false', 'true']);
        },
        commit: async (root) => {
            el(root, 'agl-selectbutton agl-togglebutton').click();
            return 'Rome';
        }
    },
    {
        name: 'ColorPicker',
        host: ColorPickerHost,
        // ColorPicker has never had an invalid style; it gets the ARIA state and nothing else.
        styled: null,
        focusable: (root) => el(root, 'agl-colorpicker input'),
        renders: { name: false, required: false, disabled: true },
        touch: 'focus',
        valid: '#00ff00',
        shows: (root) => expect(el(root, 'agl-colorpicker input').style.backgroundColor).toBe('rgb(0, 255, 0)'),
        commit: async (root, fixture) => {
            el(root, 'agl-colorpicker input').click();
            await settled(fixture);
            const selector = el(root, 'agl-colorpicker .p-colorpicker-color-selector');
            const box = selector.getBoundingClientRect();
            selector.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: box.left + 10, clientY: box.top + 10 }));
            document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
            return jasmine.stringMatching(/^#[0-9a-f]{6}$/);
        }
    },
    {
        name: 'Password',
        host: PasswordHost,
        styled: (root) => el(root, 'agl-password input'),
        focusable: (root) => el(root, 'agl-password input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'opensesame',
        shows: (root) => expect((el(root, 'agl-password input') as HTMLInputElement).value).toBe('opensesame'),
        commit: async (root) => {
            typeInto(el(root, 'agl-password input'), 'swordfish');
            return 'swordfish';
        }
    },
    {
        name: 'PasswordDirective',
        host: PasswordDirectiveHost,
        // The directive paints no invalid class of its own; aglInputText beside it would.
        styled: null,
        focusable: (root) => el(root, 'input[aglPassword]'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'opensesame',
        shows: (root) => expect((el(root, 'input[aglPassword]') as HTMLInputElement).value).toBe('opensesame'),
        commit: async (root) => {
            typeInto(el(root, 'input[aglPassword]'), 'swordfish');
            return 'swordfish';
        }
    },
    {
        name: 'InputText',
        host: InputTextHost,
        styled: (root) => el(root, 'input[aglInputText]'),
        focusable: (root) => el(root, 'input[aglInputText]'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'Ada',
        shows: (root) => expect((el(root, 'input[aglInputText]') as HTMLInputElement).value).toBe('Ada'),
        commit: async (root) => {
            typeInto(el(root, 'input[aglInputText]'), 'Grace');
            return 'Grace';
        }
    },
    {
        name: 'Textarea',
        host: TextareaHost,
        styled: (root) => el(root, 'textarea'),
        focusable: (root) => el(root, 'textarea'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'Ada',
        shows: (root) => expect((el(root, 'textarea') as HTMLTextAreaElement).value).toBe('Ada'),
        commit: async (root) => {
            typeInto(el(root, 'textarea'), 'Grace');
            return 'Grace';
        }
    },
    {
        name: 'AutoComplete',
        host: AutoCompleteHost,
        styled: (root) => el(root, 'agl-autocomplete'),
        focusable: (root) => el(root, 'agl-autocomplete input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: 'Paris',
        shows: (root) => expect((el(root, 'agl-autocomplete input') as HTMLInputElement).value).toBe('Paris'),
        commit: async (root) => {
            typeInto(el(root, 'agl-autocomplete input'), 'Oslo');
            return 'Oslo';
        }
    },
    {
        name: 'AutoComplete (multiple)',
        host: AutoCompleteMultipleHost,
        styled: (root) => el(root, 'agl-autocomplete'),
        focusable: (root) => el(root, 'agl-autocomplete input'),
        renders: { name: true, required: false, disabled: true },
        touch: 'blur',
        valid: ['Paris'],
        shows: (root) => expect(el(root, 'agl-autocomplete agl-chip').textContent!.trim()).toBe('Paris'),
        commit: async (root) => {
            const input = el(root, 'agl-autocomplete input');
            typeInto(input, 'Oslo');
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
            return ['Oslo'];
        }
    },
    {
        name: 'CascadeSelect',
        host: CascadeSelectHost,
        styled: (root) => el(root, 'agl-cascadeselect'),
        focusable: (root) => el(root, 'agl-cascadeselect input'),
        renders: { name: true, required: false, disabled: true },
        touch: 'blur',
        valid: 'Paris',
        shows: (root) => expect((el(root, 'agl-cascadeselect input') as HTMLInputElement).value).toBe('Paris'),
        commit: async (root, fixture) => {
            const option = (name: string) => root.querySelector<HTMLElement>(`[role=treeitem][aria-label="${name}"]`);
            el(root, 'agl-cascadeselect').click();
            await waitUntil(() => !!option('Italy'), fixture);
            option('Italy')!.click();
            await waitUntil(() => !!option('Rome'), fixture);
            option('Rome')!.click();
            return 'Rome';
        }
    },
    {
        name: 'InputMask',
        host: InputMaskHost,
        styled: (root) => el(root, 'agl-inputmask input'),
        focusable: (root) => el(root, 'agl-inputmask input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'blur',
        valid: '12-34',
        shows: (root) => expect((el(root, 'agl-inputmask input') as HTMLInputElement).value).toBe('12-34'),
        commit: async (root) => {
            typeInto(el(root, 'agl-inputmask input'), '56-78');
            return '56-78';
        }
    },
    {
        name: 'InputOtp',
        host: InputOtpHost,
        styled: (root) => el(root, 'agl-inputotp input'),
        focusable: (root) => el(root, 'agl-inputotp input'),
        renders: { name: true, required: true, disabled: true },
        touch: 'form',
        valid: '1234',
        shows: (root) => expect([...root.querySelectorAll<HTMLInputElement>('agl-inputotp input')].map(({ value }) => value).join('')).toBe('1234'),
        commit: async (root) => {
            typeInto(el(root, 'agl-inputotp input'), '5678');
            return '5678';
        }
    },
    {
        name: 'Knob',
        host: KnobHost,
        styled: null,
        focusable: (root) => el(root, 'agl-knob [role=slider]'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => el(root, 'agl-knob [role=slider]').getAttribute('aria-disabled') === 'true',
        touch: 'blur',
        valid: 40,
        shows: (root) => expect(el(root, 'agl-knob [role=slider]').getAttribute('aria-valuenow')).toBe('40'),
        commit: async (root) => {
            el(root, 'agl-knob [role=slider]').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', code: 'End' }));
            return 100;
        }
    },
    {
        name: 'Rating',
        host: RatingHost,
        styled: (root) => el(root, 'agl-rating .p-rating-icon'),
        focusable: (root) => el(root, 'agl-rating'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => [...root.querySelectorAll<HTMLInputElement>('agl-rating input')].every((input) => input.disabled),
        touch: 'form',
        valid: 4,
        shows: (root) => expect((el(root, 'agl-rating input:checked') as HTMLInputElement).value).toBe('4'),
        commit: async (root) => {
            root.querySelectorAll<HTMLElement>('agl-rating input')[1].click();
            return 2;
        }
    },
    {
        name: 'Slider',
        host: SliderHost,
        styled: (root) => el(root, 'agl-slider'),
        focusable: (root) => el(root, 'agl-slider [role=slider]'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => el(root, 'agl-slider [role=slider]').getAttribute('aria-disabled') === 'true',
        touch: 'form',
        valid: 40,
        shows: (root) => expect(el(root, 'agl-slider [role=slider]').getAttribute('aria-valuenow')).toBe('40'),
        commit: async (root) => {
            el(root, 'agl-slider [role=slider]').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', code: 'End', bubbles: true }));
            return 100;
        }
    },
    {
        name: 'TreeSelect',
        host: TreeSelectHost,
        styled: (root) => el(root, 'agl-treeselect'),
        focusable: (root) => el(root, 'agl-treeselect input'),
        renders: { name: true, required: false, disabled: true },
        touch: 'blur',
        valid: FOLDERS[0],
        shows: (root) => expect((el(root, 'agl-treeselect input') as HTMLInputElement).value).toBe('Work'),
        commit: async (root, fixture) => {
            const plans = () => root.querySelector<HTMLElement>('[role=treeitem][aria-label="Plans"]');
            el(root, 'agl-treeselect').click();
            await waitUntil(() => !!plans(), fixture);
            plans()!.click();
            return FOLDERS[0].children![0];
        }
    },
    {
        name: 'Listbox',
        host: ListboxHost,
        styled: (root) => el(root, 'agl-listbox'),
        focusable: (root) => el(root, 'agl-listbox [role=listbox]'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => el(root, 'agl-listbox [role=listbox]').getAttribute('aria-disabled') === 'true',
        touch: 'leave',
        valid: OPTIONS[0],
        shows: (root) => expect(root.querySelector('[role=option][aria-selected=true]')?.textContent?.trim()).toBe(OPTIONS[0]),
        commit: async (root) => {
            root.querySelectorAll<HTMLElement>('agl-listbox [role=option]')[1].click();
            return OPTIONS[1];
        }
    },
    {
        name: 'Editor',
        host: EditorHost,
        styled: (root) => el(root, 'agl-editor'),
        focusable: (root) => el(root, 'agl-editor [role=textbox]'),
        renders: { name: false, required: false, disabled: false },
        showsDisabled: (root) => el(root, 'agl-editor [role=textbox]').getAttribute('aria-disabled') === 'true',
        touch: 'leave',
        valid: '<p>One</p>',
        shows: (root) => expect(el(root, 'agl-editor [role=textbox]').textContent).toBe('One'),
        commit: async (root, fixture) => {
            // Quill takes what the browser has written into the text.
            el(root, 'agl-editor [role=textbox] p').textContent = 'Two';
            await stable(fixture);
            return '<p>Two</p>';
        }
    }
];

async function render(host: Type<FieldHost>): Promise<Fixture> {
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    await stable(fixture);
    return fixture;
}

async function touch(fixture: Fixture, row: Case): Promise<void> {
    const target = row.focusable(fixture.nativeElement);

    if (row.touch === 'blur') {
        target.dispatchEvent(new Event('blur'));
    } else if (row.touch === 'leave') {
        target.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    } else if (row.touch === 'focus') {
        target.dispatchEvent(new Event('focus'));
    } else {
        fixture.componentInstance.f.answer().markAsTouched();
    }

    await stable(fixture);
}

const showsInvalid = (fixture: Fixture, row: Case) => ({
    styled: row.styled ? row.styled(fixture.nativeElement).classList.contains('p-invalid') : null,
    aria: row.focusable(fixture.nativeElement).getAttribute('aria-invalid')
});

const NOT_SHOWN = (row: Case) => ({ styled: row.styled ? false : null, aria: null });
const SHOWN = (row: Case) => ({ styled: row.styled ? true : null, aria: 'true' });

describe('Signal Forms [formField]', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideAngulux()] });
    });

    for (const row of CASES) {
        describe(row.name, () => {
            it('shows no invalid state before the field is touched', async () => {
                const fixture = await render(row.host);

                // The field IS invalid — a required field with nothing in it — so the absence of the
                // style below is the interaction gate at work, not a field that happens to be valid.
                expect(fixture.componentInstance.f.answer().invalid()).toBeTrue();
                expect(showsInvalid(fixture, row)).toEqual(NOT_SHOWN(row));
            });

            it('shows the invalid state, and aria-invalid, once the field is touched', async () => {
                const fixture = await render(row.host);

                await touch(fixture, row);

                expect(fixture.componentInstance.f.answer().touched()).toBeTrue();
                expect(showsInvalid(fixture, row)).toEqual(SHOWN(row));
            });

            it('shows the invalid state on an untouched field after submit()', async () => {
                const fixture = await render(row.host);

                const submitted = await submit(fixture.componentInstance.f, async () => undefined);
                await stable(fixture);

                expect(submitted).toBeFalse();
                expect(showsInvalid(fixture, row)).toEqual(SHOWN(row));
            });

            it('clears the invalid state when the value becomes valid', async () => {
                const fixture = await render(row.host);
                await touch(fixture, row);

                fixture.componentInstance.model.set({ answer: row.valid });
                await stable(fixture);

                expect(fixture.componentInstance.f.answer().invalid()).toBeFalse();
                expect(showsInvalid(fixture, row)).toEqual(NOT_SHOWN(row));
            });

            it('clears the invalid state on reset(), while the field stays invalid', async () => {
                const fixture = await render(row.host);
                await touch(fixture, row);
                expect(showsInvalid(fixture, row)).toEqual(SHOWN(row));

                fixture.componentInstance.f().reset();
                await stable(fixture);

                expect(fixture.componentInstance.f.answer().invalid()).toBeTrue();
                expect(showsInvalid(fixture, row)).toEqual(NOT_SHOWN(row));
            });

            it('shows a value written to the model', async () => {
                const fixture = await render(row.host);

                fixture.componentInstance.model.set({ answer: row.valid });
                await stable(fixture);

                row.shows(fixture.nativeElement, fixture);
            });

            it('writes a value the user commits back to the model', async () => {
                const fixture = await render(row.host);

                const expected = await row.commit(fixture.nativeElement, fixture);
                await stable(fixture);

                expect(fixture.componentInstance.model().answer).toEqual(expected);
                expect(fixture.componentInstance.f.answer().dirty()).toBeTrue();
            });

            it('carries the name, required and disabled state to the element it renders', async () => {
                const fixture = await render(row.host);
                const target = row.focusable(fixture.nativeElement);
                const name = fixture.componentInstance.f.answer().name();

                if (row.renders.name) expect(target.getAttribute('name')).toBe(name);
                if (row.renders.required) expect(target.hasAttribute('required')).toBeTrue();
                if (row.renders.disabled) expect(target.hasAttribute('disabled')).toBeFalse();

                fixture.componentInstance.off.set(true);
                await stable(fixture);

                expect(fixture.componentInstance.f.answer().disabled()).toBeTrue();
                if (row.renders.disabled) expect(target.hasAttribute('disabled')).toBeTrue();
                if (row.showsDisabled) expect(row.showsDisabled(fixture.nativeElement)).toBeTrue();
            });
        });
    }

    describe('Textarea under [formField]', () => {
        it('renders without throwing, although the NgControl it injects has no valueChanges', async () => {
            const fixture = TestBed.createComponent(TextareaHost);

            expect(() => fixture.detectChanges()).not.toThrow();
            await fixture.whenStable();
        });

        it('still grows to fit a value the model writes', async () => {
            const fixture = await render(TextareaHost);
            const textarea = el(fixture.nativeElement, 'textarea');
            const before = textarea.getBoundingClientRect().height;

            fixture.componentInstance.model.set({ answer: 'one\ntwo\nthree\nfour\nfive\nsix\nseven\neight' });
            await fixture.whenStable();

            expect(textarea.style.height).toBe(`${textarea.scrollHeight}px`);
            expect(textarea.getBoundingClientRect().height).toBeGreaterThan(before);
        });
    });

    describe('Select (editable) under [formField]', () => {
        it('renders no pattern attribute from the field', async () => {
            const fixture = TestBed.createComponent(EditableSelectHost);
            fixture.detectChanges();
            await fixture.whenStable();
            const input = el(fixture.nativeElement, 'agl-select input');

            // `[formField]` writes `readonly RegExp[]` into `pattern`. Stringified, the empty list
            // became pattern="" — a native constraint that only the empty string satisfies.
            expect(input.hasAttribute('pattern')).toBeFalse();
            expect(input.getAttribute('name')).toBe(fixture.componentInstance.f.answer().name());
            expect(input.hasAttribute('required')).toBeTrue();
        });
    });

    describe('RadioButton group under [formField]', () => {
        it('checks exactly one radio of the field as the user picks another', async () => {
            const fixture = await render(RadioButtonHost);
            const [rome, paris] = Array.from(fixture.nativeElement.querySelectorAll('agl-radiobutton input')) as HTMLInputElement[];

            rome.click();
            await fixture.whenStable();
            expect([rome.checked, paris.checked]).toEqual([true, false]);

            paris.click();
            await fixture.whenStable();
            expect([rome.checked, paris.checked]).toEqual([false, true]);
            expect(fixture.componentInstance.model().answer).toBe('Paris');
        });
    });
});

describe('Form control inputs that [formField] writes by name', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideAngulux()] });
    });

    it('min and max keep numbers, read numeric strings as numbers, and ignore everything else', () => {
        const fixture = TestBed.createComponent(InputNumber);
        const limits: [unknown, number | null | undefined][] = [
            [5, 5],
            [-2.5, -2.5],
            ['5', 5],
            [' 12 ', 12],
            [null, null],
            [undefined, undefined],
            [new Date(2024, 0, 1), undefined],
            ['2024-01-01', undefined],
            [{ min: 1 }, undefined],
            [['1'], undefined],
            ['', undefined],
            [Number.NaN, undefined],
            [Number.POSITIVE_INFINITY, undefined]
        ];

        for (const [given, read] of limits) {
            fixture.componentRef.setInput('min', given);
            fixture.componentRef.setInput('max', given);
            expect([fixture.componentInstance.min(), fixture.componentInstance.max()]).withContext(String(given)).toEqual([read, read]);
        }
    });

    it('pattern keeps a string and ignores the RegExp list a field carries', () => {
        const fixture = TestBed.createComponent(Select);

        fixture.componentRef.setInput('pattern', '[0-9]+');
        expect(fixture.componentInstance.pattern()).toBe('[0-9]+');

        fixture.componentRef.setInput('pattern', [/[0-9]+/]);
        expect(fixture.componentInstance.pattern()).toBeUndefined();

        fixture.componentRef.setInput('pattern', []);
        expect(fixture.componentInstance.pattern()).toBeUndefined();

        fixture.componentRef.setInput('pattern', null);
        expect(fixture.componentInstance.pattern()).toBeNull();
    });

    it('touched and dirty stay undefined until set, so "not reported" is not "false"', () => {
        const fixture = TestBed.createComponent(Checkbox);
        const read = () => [fixture.componentInstance.touched(), fixture.componentInstance.dirty()];

        expect(read()).toEqual([undefined, undefined]);

        fixture.componentRef.setInput('touched', false);
        fixture.componentRef.setInput('dirty', '');
        expect(read()).toEqual([false, true]);

        fixture.componentRef.setInput('touched', null);
        fixture.componentRef.setInput('dirty', undefined);
        expect(read()).toEqual([undefined, undefined]);
    });

    it('holds the invalid state back only while the form layer reports no interaction', () => {
        const fixture = TestBed.createComponent(Checkbox);
        const shown = (invalid: unknown, touched: unknown, dirty: unknown) => {
            fixture.componentRef.setInput('invalid', invalid);
            fixture.componentRef.setInput('touched', touched);
            fixture.componentRef.setInput('dirty', dirty);
            return fixture.componentInstance.$invalid();
        };

        // Neither reported: `invalid` alone decides — Reactive Forms, ngModel, a bare [invalid].
        expect(shown(true, undefined, undefined)).toBeTrue();
        expect(shown(false, undefined, undefined)).toBeFalse();
        // Reported: wait for the user.
        expect(shown(true, false, false)).toBeFalse();
        expect(shown(true, true, false)).toBeTrue();
        expect(shown(true, false, true)).toBeTrue();
        // Either one reported is enough to wait on it.
        expect(shown(true, undefined, false)).toBeFalse();
        expect(shown(true, false, undefined)).toBeFalse();
        expect(shown(false, true, true)).toBeFalse();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, Checkbox, InputNumber, MultiSelect, Select],
    template: `
        <agl-select [formField]="f.city" [options]="options" [showClear]="true" />
        <agl-multiselect [formField]="f.cities" [options]="options" display="chip" [showClear]="true" />
        <agl-inputnumber [formField]="f.count" [showClear]="true" />
        <agl-checkbox [formField]="f.agreed" [binary]="true" />
    `
})
class ReadonlyRuleHost {
    options = OPTIONS;
    locked = signal(false);
    model = signal({ city: 'Rome' as string | null, cities: ['Rome', 'Paris'], count: 4 as number | null, agreed: true });
    f = form(this.model, (p) => {
        readonly(p, () => this.locked());
    });
}

describe('The readonly rule under [formField]', () => {
    let fixture: ComponentFixture<ReadonlyRuleHost>;
    const el = () => fixture.nativeElement as HTMLElement;
    const drawn = () => ({
        selectClear: el().querySelectorAll('agl-select .p-select-clear-icon').length,
        multiClear: el().querySelectorAll('agl-multiselect .p-multiselect-clear-icon').length,
        chipRemove: el().querySelectorAll('agl-multiselect .p-multiselect-chip-icon, agl-multiselect .p-chip-remove-icon').length,
        countClear: el().querySelectorAll('agl-inputnumber .p-inputnumber-clear-icon').length,
        countReadonly: el().querySelector<HTMLInputElement>('agl-inputnumber input')!.readOnly,
        agreedReadonly: el().querySelector('agl-checkbox input')!.hasAttribute('readonly')
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [ReadonlyRuleHost], providers: [provideZonelessChangeDetection(), provideAngulux()] }).compileComponents();
        fixture = TestBed.createComponent(ReadonlyRuleHost);
        await settled(fixture);
    });

    it('redraws a field the rule makes read-only after it is shown: no clear icon, no chip removal, no typing', async () => {
        expect(drawn()).toEqual({ selectClear: 1, multiClear: 1, chipRemove: 2, countClear: 1, countReadonly: false, agreedReadonly: false });

        // The rule sets each control's `readonly` outside a template binding. The value reached
        // the control, but its OnPush view was not checked again, so it was drawn as editable.
        fixture.componentInstance.locked.set(true);
        await settled(fixture);

        expect(drawn()).toEqual({ selectClear: 0, multiClear: 0, chipRemove: 0, countClear: 0, countReadonly: true, agreedReadonly: true });
    });

    it('draws the field as editable again when the rule lets go', async () => {
        fixture.componentInstance.locked.set(true);
        await settled(fixture);
        fixture.componentInstance.locked.set(false);
        await settled(fixture);

        expect(drawn()).toEqual({ selectClear: 1, multiClear: 1, chipRemove: 2, countClear: 1, countReadonly: false, agreedReadonly: false });
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, ColorPicker, DatePicker, Password, RadioButton, SelectButton, ToggleButton],
    template: `
        <agl-datepicker id="ro-due" [formField]="f.due" [showClear]="true" />
        <agl-datepicker id="ro-check-in" [formField]="f.checkIn" [inline]="true" [showTime]="true" [showButtonBar]="true" />
        <agl-password id="ro-secret" [formField]="f.secret" [showClear]="true" />
        <agl-colorpicker id="ro-colour" [formField]="f.colour" />
        <agl-colorpicker id="ro-tone" [formField]="f.tone" [inline]="true" />
        <agl-selectbutton id="ro-size" [formField]="f.size" [options]="sizes" />
        <agl-togglebutton id="ro-express" [formField]="f.express" />
        <agl-radiobutton id="ro-aisle" [formField]="f.seat" value="aisle" />
        <agl-radiobutton id="ro-window" [formField]="f.seat" value="window" />
    `
})
class ReadonlyRuleNewInputsHost {
    sizes = ['S', 'M', 'L'];
    locked = signal(false);
    model = signal({ due: new Date(2026, 2, 10), checkIn: new Date(2026, 2, 12, 14, 0), secret: 'secret', colour: '#336699', tone: '#336699', size: 'M', express: true, seat: 'aisle' });
    f = form(this.model, (p) => {
        readonly(p, () => this.locked());
    });
}

describe('The readonly rule on the controls that gained a readonly input', () => {
    let fixture: ComponentFixture<ReadonlyRuleNewInputsHost>;
    const el = () => fixture.nativeElement as HTMLElement;
    const q = <T extends Element = HTMLElement>(selector: string) => el().querySelector<T>(selector)!;
    const component = <T>(type: Type<T>, id: string): T => fixture.debugElement.queryAll(By.directive(type)).find((d) => d.nativeElement.id === id)!.componentInstance;
    const snapshot = () => JSON.stringify(fixture.componentInstance.model(), (key, value) => (typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) ? value : value));
    const day = (n: number) => [...el().querySelectorAll<HTMLElement>('#ro-check-in td:not(.p-datepicker-other-month) span.p-datepicker-day')].find((d) => d.textContent!.trim() === String(n))!;
    const key = (target: Element, k: string) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true }));

    // Every way in the user has, on each control. The values must not move while the rule is on.
    async function tryEverything(): Promise<void> {
        const due = component(DatePicker, 'ro-due');
        q('#ro-due input').click();
        due.showOverlay();
        day(20).click();
        key(q('#ro-check-in .p-datepicker-hour-picker button'), 'Enter');
        q<HTMLElement>('#ro-check-in .p-datepicker-buttonbar button:last-of-type').click();
        q('#ro-secret input').dispatchEvent(new Event('focus'));
        q('#ro-colour input').click();
        const area = q('#ro-tone .p-colorpicker-color-selector').getBoundingClientRect();
        q('#ro-tone .p-colorpicker-color-selector').dispatchEvent(new MouseEvent('mousedown', { clientX: area.left + area.width * 0.9, clientY: area.top + area.height * 0.1, bubbles: true }));
        document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        key(q('#ro-tone .p-colorpicker-color-handle'), 'ArrowRight');
        (el().querySelectorAll<HTMLElement>('#ro-size agl-togglebutton')[2]).click();
        q('#ro-express').click();
        q<HTMLInputElement>('#ro-window input').click();
        await settled(fixture);
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [ReadonlyRuleNewInputsHost], providers: [provideZonelessChangeDetection(), provideAngulux()] }).compileComponents();
        fixture = TestBed.createComponent(ReadonlyRuleNewInputsHost);
        await settled(fixture);
    });

    it('reaches DatePicker, Password, ColorPicker, SelectButton, ToggleButton and RadioButton, which show it', async () => {
        fixture.componentInstance.locked.set(true);
        await settled(fixture);

        // They had no readonly input, so the rule did not reach them and the fields took edits.
        const readonlyOf = (instance: { readonly?: unknown }) => (typeof instance.readonly === 'function' ? instance.readonly() : instance.readonly);
        expect([DatePicker, Password, ColorPicker, SelectButton, ToggleButton, RadioButton].map((type) => fixture.debugElement.queryAll(By.directive(type)).every((d) => readonlyOf(d.componentInstance) === true))).toEqual([true, true, true, true, true, true]);
        expect(q('#ro-due input').hasAttribute('readonly')).withContext('date input').toBeTrue();
        expect(el().querySelectorAll('#ro-due .p-datepicker-clear-icon').length).withContext('date clear icon').toBe(0);
        expect(q('#ro-secret input').hasAttribute('readonly')).withContext('password input').toBeTrue();
        expect(el().querySelectorAll('#ro-secret .p-password-clear-icon').length).withContext('password clear icon').toBe(0);
        expect([...el().querySelectorAll('#ro-tone [role=slider]')].map((h) => h.getAttribute('aria-readonly'))).toEqual(['true', 'true']);
    });

    it('takes no change from the user while the rule is on: no panel opens and no value moves', async () => {
        const before = snapshot();
        fixture.componentInstance.locked.set(true);
        await settled(fixture);
        const hour = component(DatePicker, 'ro-check-in').currentHour;

        await tryEverything();

        expect(snapshot()).toBe(before);
        expect(component(DatePicker, 'ro-due').overlayVisible).withContext('date panel').toBeFalsy();
        expect(component(Password, 'ro-secret').overlayVisible).withContext('password meter').toBeFalsy();
        expect(component(ColorPicker, 'ro-colour').overlayVisible).withContext('colour panel').toBeFalsy();
        expect(component(DatePicker, 'ro-check-in').currentHour).withContext('time shown').toBe(hour);
        // The browser checks a radio before its click is handled; a read-only one cancels that.
        expect([q<HTMLInputElement>('#ro-aisle input').checked, q<HTMLInputElement>('#ro-window input').checked]).toEqual([true, false]);
    });

    it('the same moves change every value once the rule is off', async () => {
        const before = JSON.parse(snapshot());

        await tryEverything();

        const after = JSON.parse(snapshot());
        const moved = Object.keys(before).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
        expect(moved.sort()).toEqual(['checkIn', 'express', 'seat', 'size', 'tone'].sort());
    });
});

describe('The invalid state under Reactive Forms', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideAngulux()] });
    });

    // [id, element carrying p-invalid (null: the control has none), element carrying aria-invalid].
    // ':scope' is the control's own host element.
    const ROWS: [string, string | null, string][] = [
        ['inputnumber', ':scope', 'input'],
        ['datepicker', ':scope', 'input'],
        ['select', ':scope', '[role="combobox"]'],
        ['multiselect', ':scope', 'input[role="combobox"]'],
        ['checkbox', ':scope', 'input'],
        ['radiobutton', ':scope', 'input'],
        ['toggleswitch', ':scope', 'input'],
        ['togglebutton', ':scope', ':scope'],
        ['selectbutton', ':scope', ':scope'],
        ['colorpicker', null, 'input'],
        ['password', 'input', 'input'],
        ['passworddirective', null, ':scope'],
        ['inputtext', ':scope', ':scope'],
        ['textarea', ':scope', ':scope']
    ];

    const find = (root: HTMLElement, id: string, selector: string) => {
        const host = el(root, `#${id}`);

        return selector === ':scope' ? host : el(host, selector);
    };

    const state = (root: HTMLElement) =>
        ROWS.map(([id, styled, focusable]) => ({
            id,
            styled: styled ? find(root, id, styled).classList.contains('p-invalid') : null,
            aria: find(root, id, focusable).getAttribute('aria-invalid')
        }));

    // Reactive Forms and ngModel never set touched or dirty, so [invalid]="true" has to keep
    // showing on the first render, before any interaction, exactly as it did before the gate.
    it('shows [invalid]="true" on the first render of every control, and clears it with [invalid]="false"', async () => {
        const fixture = TestBed.createComponent(ReactiveInvalidHost);
        fixture.detectChanges();
        await stable(fixture);
        const root = fixture.nativeElement as HTMLElement;

        expect(fixture.componentInstance.group.touched).toBeFalse();
        expect(state(root)).toEqual(ROWS.map(([id, styled]) => ({ id, styled: styled ? true : null, aria: 'true' })));

        fixture.componentInstance.invalid.set(false);
        await stable(fixture);

        expect(state(root)).toEqual(ROWS.map(([id, styled]) => ({ id, styled: styled ? false : null, aria: null })));
    });
});
