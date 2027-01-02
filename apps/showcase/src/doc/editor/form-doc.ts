import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { EditorModule } from '@anguless/angulux/editor';
import { MessageModule } from '@anguless/angulux/message';

@Component({
    selector: 'agl-editor-form-doc',
    imports: [ReactiveFormsModule, ButtonModule, EditorModule, MessageModule],
    template: `
        <div class="card">
            <form class="flex flex-col items-start gap-3" [formGroup]="form" (ngSubmit)="form.markAllAsTouched()">
                <span id="answer-label">Answer</span>
                <agl-editor class="w-full" ariaLabelledBy="answer-label" formControlName="answer" style="height: 8rem" />
                @if (form.controls.answer.touched && form.controls.answer.invalid) {
                    <agl-message severity="error" size="small" variant="simple">Write an answer first.</agl-message>
                }
                <agl-button type="submit" label="Send" />
            </form>
        </div>
    `
})
export class FormDoc {
    form = inject(FormBuilder).group({ answer: ['', Validators.required] });
}
