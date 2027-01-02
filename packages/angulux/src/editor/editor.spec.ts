import { ApplicationRef, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import type { EditorChangeEvent, EditorTextChangeEvent } from '@anguless/angulux/types/editor';
import type Quill from 'quill';
import { Editor, EditorModule } from './editor';

@Component({
    imports: [EditorModule, FormsModule],
    template: `
        <agl-editor
            [(ngModel)]="value"
            [modules]="modules"
            [formats]="formats"
            [placeholder]="placeholder()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            ariaLabel="Notes"
            style="height: 120px"
            (onInit)="inits = inits + 1"
            (onTextChange)="texts.push($event)"
            (onEditorChange)="changes.push($event)"
            (onFocus)="focus = focus + 1"
            (onBlur)="blur = blur + 1"
        />
    `
})
class NotesComponent {
    readonly editor = viewChild.required(Editor);
    readonly value = signal<string | null>('<p>Hello <strong>you</strong></p>');
    readonly placeholder = signal('Write here');
    readonly readonly = signal(false);
    readonly disabled = signal(false);
    modules: object | undefined;
    formats: string[] | undefined;
    inits = 0;
    focus = 0;
    blur = 0;
    texts: EditorTextChangeEvent[] = [];
    changes: EditorChangeEvent[] = [];
}

@Component({
    imports: [EditorModule, ReactiveFormsModule],
    template: `<agl-editor [formControl]="control" /><button type="button">After</button>`
})
class FormComponent {
    readonly editor = viewChild.required(Editor);
    readonly control = new FormControl<string | null>(null, Validators.required);
}

@Component({
    imports: [EditorModule],
    template: `<agl-editor style="width: 50%; height: 120px" /><agl-editor [style]="{ width: '50%', height: '120px' }" />`
})
class StyledComponent {}

@Component({
    imports: [EditorModule],
    template: `
        <agl-editor>
            <ng-template #header>
                <button class="ql-bold" type="button" aria-label="Strong"></button>
            </ng-template>
        </agl-editor>
    `
})
class OwnToolbarComponent {}

describe('Editor', () => {
    let host: HTMLElement;
    let quill: Quill;
    let page: NotesComponent;
    let fixture: ComponentFixture<unknown>;

    const area = () => host.querySelector<HTMLElement>('.ql-editor')!;
    const bar = () => host.querySelector<HTMLElement>('[role=toolbar]')!;
    const press = (target: Element, key: string) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });

        target.dispatchEvent(event);

        return event;
    };

    async function open<T>(type: new () => T, before?: (page: T) => void): Promise<T> {
        const made = TestBed.createComponent(type);

        before?.(made.componentInstance);
        fixture = made;
        host = made.nativeElement;
        document.body.append(host);

        await made.whenStable();

        return made.componentInstance;
    }

    async function notes(before?: (page: NotesComponent) => void) {
        page = await open(NotesComponent, before);
        quill = page.editor().getQuill() as Quill;
    }

    describe('its value', () => {
        it('is shown, and is what somebody writes', async () => {
            await notes();

            expect(area().innerHTML).toBe('<p>Hello <strong>you</strong></p>');
            expect(page.inits).toBe(1);
            expect(page.texts).toEqual([]);

            quill.insertText(5, ' to', 'user');

            expect(page.value()).toBe('<p>Hello to <strong>you</strong></p>');
            expect(page.texts.map(({ htmlValue, textValue, source }) => ({ htmlValue, textValue, source }))).toEqual([{ htmlValue: '<p>Hello to <strong>you</strong></p>', textValue: 'Hello to you', source: 'user' }]);
            expect(page.changes.at(-1)?.eventName).toBe('text-change');
        });

        it('is null once the text is taken away', async () => {
            await notes();
            quill.deleteText(0, quill.getLength(), 'user');

            expect(page.value()).toBeNull();

            // An empty line that will be a heading is no text yet, and a field that is required is not filled in.
            quill.format('header', 1, 'user');

            expect(page.value()).toBeNull();

            quill.insertEmbed(0, 'image', 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', 'user');

            expect(page.value()).toContain('<img src="data:image/gif');
        });

        it('is not changed by what code writes into Quill', async () => {
            await notes();
            quill.insertText(0, 'Code ', 'api');

            expect(page.value()).toBe('<p>Hello <strong>you</strong></p>');
            expect(page.texts).toEqual([]);
        });

        it('takes the place of the text when the form sets it, and undo does not go back before it', async () => {
            await notes();
            page.value.set('<h2>Other</h2>');
            await fixture.whenStable();
            await fixture.whenStable();

            expect(area().innerHTML).toBe('<h2>Other</h2>');

            quill.history.undo();

            expect(area().innerHTML).toBe('<h2>Other</h2>');

            page.value.set(null);
            await fixture.whenStable();
            await fixture.whenStable();

            expect(quill.editor.isBlank()).toBeTrue();
        });

        it('is shown again when the form sets the value that code has written over', async () => {
            const { control, editor } = await open(FormComponent);

            control.setValue('<p>One</p>');
            editor().getQuill()!.setText('Two', 'api');
            control.setValue('<p>One</p>');

            expect(area().innerHTML).toBe('<p>One</p>');
        });

        it('leaves the caret where it is when the form says it again', async () => {
            await notes();
            quill.setSelection(3, 0);
            quill.insertText(3, 'x', 'user');
            quill.setSelection(4, 0);
            await fixture.whenStable();

            expect({ ...quill.getSelection() }).toEqual({ index: 4, length: 0 });
        });
    });

    describe('the HTML of its value', () => {
        const written = async (html: string) => {
            await notes((each) => each.value.set(html));
            quill.insertText(0, 'x', 'user');
            quill.deleteText(0, 1, 'user');

            return page.value();
        };

        it('has spaces that a line can break at', async () => {
            expect(await written('<p>One two <em>three</em> four</p>')).toBe('<p>One two <em>three</em> four</p>');
        });

        it('keeps the spaces that a browser would drop', async () => {
            await notes((each) => each.value.set(null));
            quill.insertText(0, ' a  b   c ', 'user');

            expect(page.value()).toBe('<p>&nbsp;a &nbsp;b &nbsp; c&nbsp;</p>');
        });

        it('is the same again after it has been read', async () => {
            const html =
                '<h2>Title&nbsp;</h2><p class="ql-align-center">A <a href="https://a.test/?a=1&amp;b=2" rel="noopener noreferrer" target="_blank">link</a> &amp; <code>x  y</code></p>' +
                '<ul><li>One&nbsp;<ul><li><span class="ql-size-large">Two</span></li></ul></li></ul><ul><li data-list="checked">Three</li></ul><blockquote>Four</blockquote><pre data-language="plain">\na  b\n</pre>';

            expect(await written(html)).toBe(html.replace('x  y', 'x y'));
        });

        it('has a break in an empty line, which has no height without', async () => {
            expect(await written('<p>One</p><p><br></p><p>Two</p>')).toBe('<p>One</p><p><br></p><p>Two</p>');
        });

        it('has the lists as lists', async () => {
            expect(await written('<ul><li>One</li><li>Two</li></ul><ol><li>Three</li></ol>')).toBe('<ul><li>One</li><li>Two</li></ul><ol><li>Three</li></ol>');
        });

        it('has what is typed as text, and not as markup', async () => {
            await notes((each) => each.value.set(null));
            quill.insertText(0, '<img src=x onerror=alert(1)> & &nbsp;', 'user');

            const shown = new DOMParser().parseFromString(page.value()!, 'text/html');

            expect(shown.querySelector('img')).toBeNull();
            expect(shown.body.textContent).toBe('<img src=x onerror=alert(1)> & &nbsp;');
        });

        // Quill 2.0.3 writes both into its export as they are (CVE-2025-15056).
        it('has a video and a formula as elements, whatever their address says', async () => {
            await notes((each) => each.value.set(null));
            const evil = 'https://a.test/"><img src=x onerror=alert(1)>';

            quill.insertEmbed(0, 'video', evil, 'user');

            const shown = new DOMParser().parseFromString(page.value()!, 'text/html');

            expect(shown.querySelector('img')).toBeNull();
            expect(shown.querySelector('iframe')?.getAttribute('src')).toBe(evil);

            quill.setContents(quill.clipboard.convert({ html: page.value()! }));

            expect(quill.getContents().ops[0].insert).toEqual({ video: evil });
        });
    });

    describe('its states', () => {
        it('names the text box and says what it is', async () => {
            await notes();
            const { role, ariaLabel, ariaMultiLine, dataset } = area();

            expect({ role, ariaLabel, ariaMultiLine, placeholder: dataset['placeholder'] }).toEqual({ role: 'textbox', ariaLabel: 'Notes', ariaMultiLine: 'true', placeholder: 'Write here' });
            expect(bar().getAttribute('role')).toBe('toolbar');
            expect(host.querySelector<HTMLElement>('.ql-container')!.style.height).toBe('120px');

            page.placeholder.set('Here');
            await fixture.whenStable();

            expect(area().dataset['placeholder']).toBe('Here');
        });

        it('cannot be written in while it is read only or disabled', async () => {
            await notes();

            for (const state of [page.readonly, page.disabled]) {
                state.set(true);
                await fixture.whenStable();

                expect(area().contentEditable).toBe('false');
                expect(bar().inert).toBeTrue();
                expect(area().getAttribute(state === page.readonly ? 'aria-readonly' : 'aria-disabled')).toBe('true');
                expect(area().tabIndex).toBe(state === page.readonly ? 0 : -1);

                state.set(false);
                await fixture.whenStable();

                expect(area().contentEditable).toBe('true');
                expect(bar().inert).toBeFalse();
                expect(area().hasAttribute('tabindex')).toBeFalse();
            }
        });

        it('is read only from the start', async () => {
            await notes((each) => each.readonly.set(true));

            expect(area().contentEditable).toBe('false');
            expect(area().textContent).toBe('Hello you');
        });

        it('is touched when focus leaves the editor, and then invalid', async () => {
            const { control } = await open(FormComponent);

            area().focus();
            host.querySelector<HTMLElement>('.ql-bold')!.focus();

            expect(control.touched).toBeFalse();

            host.querySelector<HTMLElement>('agl-editor + button')!.focus();
            await fixture.whenStable();

            expect(control.touched).toBeTrue();
            expect(area().getAttribute('aria-invalid')).toBe('true');
            expect(area().getAttribute('aria-required')).toBe('true');
            expect(host.querySelector('agl-editor')!.classList).toContain('p-invalid');
        });

        it('gives the height of a style that is text in the template to the text, and its width to the editor', async () => {
            await open(StyledComponent);
            const [text, object] = Array.from(host.querySelectorAll<HTMLElement>('agl-editor')).map((editor) => [editor, editor.querySelector<HTMLElement>('.ql-container')!].map(({ style: { width, height } }) => ({ width, height })));

            expect(text).toEqual([
                { width: '50%', height: '' },
                { width: '', height: '120px' }
            ]);
            expect(object).toEqual([
                { width: '', height: '' },
                { width: '50%', height: '120px' }
            ]);
        });

        it('says when the text receives focus and loses it', async () => {
            await notes();
            area().focus();
            area().blur();

            expect([page.focus, page.blur]).toEqual([1, 1]);
        });
    });

    describe('its toolbar', () => {
        const stops = () => Array.from(bar().querySelectorAll<HTMLElement>('button, .ql-picker-label'));

        it('has one stop of the Tab key, and a name for every control', async () => {
            await notes();

            expect(stops().filter(({ tabIndex }) => tabIndex === 0)).toEqual([stops()[0]]);
            expect(stops().map((stop) => stop.ariaLabel || stop.querySelector('[aria-label]')?.getAttribute('aria-label'))).toEqual([
                'Text style',
                'Font',
                'Bold',
                'Italic',
                'Underline',
                'Text color',
                'Background color',
                'Ordered List',
                'Unordered List',
                'Alignment',
                'Insert Link',
                'Insert Image',
                'Insert Code Block',
                'Remove Styles'
            ]);
        });

        it('names the choices of its lists, those that the style sheet draws too', async () => {
            await notes((each) => (each.modules = { toolbar: [[{ header: [1, false] }, { size: ['small', false] }, { align: [] }]] }));

            expect(Array.from(bar().querySelectorAll('.ql-picker-item')).map(({ ariaLabel }) => ariaLabel)).toEqual(['Heading 1', 'Normal', 'Small', 'Normal', 'Default', 'center', 'right', 'justify']);
        });

        it('names what the tooltip of a link offers', async () => {
            await notes();
            page.value.set('<p><a href="https://example.com/map">a map</a></p>');
            await fixture.whenStable();
            const names = () => Array.from(host.querySelectorAll('.ql-action, .ql-remove')).map(({ ariaLabel }) => ariaLabel);

            quill.setSelection(2, 0, 'user');
            await Promise.resolve();

            expect(names()).toEqual(['Edit', 'Remove']);

            host.querySelector<HTMLElement>('.ql-action')!.click();
            await Promise.resolve();

            expect(names()[0]).toBe('Save');
        });

        it('is gone through with the arrow keys', async () => {
            await notes();
            const [first, second] = stops();

            first.focus();
            press(first, 'ArrowRight');

            expect(document.activeElement).toBe(second);
            expect([first.tabIndex, second.tabIndex]).toEqual([-1, 0]);

            press(second, 'End');

            expect(document.activeElement).toBe(stops().at(-1)!);

            press(stops().at(-1)!, 'ArrowRight');

            expect(document.activeElement).toBe(first);
        });

        it('goes the other way where text runs from right to left', async () => {
            await notes();
            bar().style.direction = 'rtl';
            stops()[0].focus();
            press(stops()[0], 'ArrowLeft');

            expect(document.activeElement).toBe(stops()[1]);
        });

        it('opens a list with Space, and chooses in it', async () => {
            await notes();
            const label = stops()[0];

            quill.setSelection(0, 0);
            label.focus();

            expect(press(label, ' ').defaultPrevented).toBeTrue();
            expect(label.parentElement!.classList).toContain('ql-expanded');
            expect(document.activeElement).toBe(bar().querySelector('.ql-header .ql-selected') ?? bar().querySelector('.ql-header .ql-picker-item'));

            bar().querySelector<HTMLElement>('.ql-header .ql-picker-item')!.focus();
            press(document.activeElement!, 'Enter');

            expect(page.value()).toBe('<h1>Hello <strong>you</strong></h1>');
            expect(label.parentElement!.classList).not.toContain('ql-expanded');
        });

        it('closes an open list with Escape, which goes no further', async () => {
            await notes();
            const label = stops()[0];
            const outside = jasmine.createSpy('keydown');

            host.addEventListener('keydown', outside);
            label.focus();
            press(label, 'Enter');
            press(document.activeElement!, 'Escape');

            expect(label.parentElement!.classList).not.toContain('ql-expanded');
            expect(document.activeElement).toBe(label);
            expect(outside).not.toHaveBeenCalled();

            press(label, 'Escape');

            expect(outside).toHaveBeenCalledTimes(1);
        });

        it('is the one of the application', async () => {
            await open(OwnToolbarComponent);

            expect(stops().map(({ ariaLabel }) => ariaLabel)).toEqual(['Strong']);
        });

        it('is not there when the modules say so, and is theirs when they name the controls', async () => {
            await notes((each) => (each.modules = { toolbar: false }));

            expect(host.querySelector('[role=toolbar]')).toBeNull();
            expect(host.querySelector('agl-editor')!.children.length).toBe(1);

            fixture.destroy();
            await notes((each) => (each.modules = { toolbar: [['bold', 'italic']] }));

            expect(host.querySelectorAll('[role=toolbar]').length).toBe(1);
            expect(stops().length).toBe(2);
        });

        it('keeps its controls when the modules bring handlers', async () => {
            const bold = jasmine.createSpy('bold');

            await notes((each) => (each.modules = { toolbar: { handlers: { bold } } }));
            quill.setSelection(0, 2);
            bar().querySelector<HTMLElement>('.ql-bold')!.click();

            expect(bold).toHaveBeenCalledTimes(1);
        });
    });

    describe('the Tab key in the text', () => {
        it('leaves the editor', async () => {
            await notes();
            quill.setSelection(0, 0);

            expect(press(area(), 'Tab').defaultPrevented).toBeFalse();
            expect(area().textContent).toBe('Hello you');
        });

        it('moves a line of a list to the right, and leaves after Escape', async () => {
            await notes((each) => each.value.set('<ul><li>One</li></ul>'));
            quill.setSelection(0, 0);

            expect(press(area(), 'Tab').defaultPrevented).toBeTrue();
            expect(area().querySelector('li')!.className).toBe('ql-indent-1');

            press(area(), 'Escape');

            expect(press(area(), 'Tab').defaultPrevented).toBeFalse();
            expect(area().querySelector('li')!.className).toBe('ql-indent-1');
        });

        it('does what the application says', async () => {
            const handler = jasmine.createSpy('tab').and.returnValue(false);

            await notes((each) => (each.modules = { keyboard: { bindings: { tab: { key: 'Tab', handler } } } }));
            quill.setSelection(0, 0);
            press(area(), 'Tab');

            expect(handler).toHaveBeenCalledTimes(1);
        });
    });

    it('has the formats that are asked for, and no others', async () => {
        await notes((each) => (each.formats = ['italic']));

        expect(area().innerHTML).toBe('<p>Hello you</p>');
    });

    it('makes nothing when it is gone before Quill has come', async () => {
        const made = TestBed.createComponent(NotesComponent);

        made.detectChanges();
        made.destroy();
        await import('quill');
        await TestBed.inject(ApplicationRef).whenStable();

        expect(made.componentInstance.inits).toBe(0);
        expect(made.nativeElement.querySelector('.ql-editor')).toBeNull();
    });

    afterEach(() => {
        fixture?.destroy();
        host?.remove();
    });
});
