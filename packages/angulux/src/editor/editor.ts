import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, contentChild, DestroyRef, effect, ElementRef, EventEmitter, forwardRef, HostAttributeToken, inject, Input, NgModule, Output, PendingTasks, Provider, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { SharedModule } from '@anguless/angulux/api';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseEditableHolder } from '@anguless/angulux/baseeditableholder';
import { Bind, BindModule } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import type { EditorBlurEvent, EditorChangeEvent, EditorFocusEvent, EditorInitEvent, EditorPassThrough, EditorSelectionChangeEvent, EditorTextChangeEvent, QuillDelta } from '@anguless/angulux/types/editor';
import type Quill from 'quill';
import { htmlOf } from './html';
import { EditorStyle } from './style/editorstyle';
import { wireContent, wireToolbar } from './toolbar';

/** What a style says of the text box alone. */
const HEIGHTS = ['height', 'min-height', 'max-height'];

export const EDITOR_VALUE_ACCESSOR: Provider = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Editor),
    multi: true
};

/**
 * Editor is a field for text with formats: bold, lists, links, pictures. Its value is HTML, and `null` when it is empty.
 *
 * It is built on [Quill](https://quilljs.com), which the application installs: `npm install quill`.
 *
 * The HTML is what somebody wrote or pasted. Show it with `[innerHTML]`, which Angular makes safe, and never through
 * `bypassSecurityTrustHtml` before the server has cleaned it.
 *
 * With the keyboard: Tab goes from the toolbar to the text and on to the next field, and the arrow keys go through the
 * toolbar. At the start of a line in a list, and in code, Tab moves the line to the right: there Escape and then Tab leaves.
 * @group Components
 */
@Component({
    selector: 'agl-editor',
    imports: [NgTemplateOutlet, BindModule],
    template: `
        @if (hasToolbar) {
            <div #toolbar role="toolbar" [attr.aria-label]="ariaLabel" [attr.aria-labelledby]="ariaLabelledBy" [class]="cx('toolbar')" [aglBind]="ptm('toolbar')">
                @if (headerTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <select class="ql-header" aria-label="Text style" [aglBind]="ptm('header')">
                            <option value="1" [aglBind]="ptm('option')">Heading</option>
                            <option value="2" [aglBind]="ptm('option')">Subheading</option>
                            <option selected [aglBind]="ptm('option')">Normal</option>
                        </select>
                        <select class="ql-font" aria-label="Font" [aglBind]="ptm('select')">
                            <option selected [aglBind]="ptm('option')">Sans Serif</option>
                            <option value="serif" [aglBind]="ptm('option')">Serif</option>
                            <option value="monospace" [aglBind]="ptm('option')">Monospace</option>
                        </select>
                    </span>
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <button class="ql-bold" aria-label="Bold" type="button" [aglBind]="ptm('bold')"></button>
                        <button class="ql-italic" aria-label="Italic" type="button" [aglBind]="ptm('italic')"></button>
                        <button class="ql-underline" aria-label="Underline" type="button" [aglBind]="ptm('underline')"></button>
                    </span>
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <select class="ql-color" aria-label="Text color" [aglBind]="ptm('color')"></select>
                        <select class="ql-background" aria-label="Background color" [aglBind]="ptm('background')"></select>
                    </span>
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <button class="ql-list" value="ordered" aria-label="Ordered List" type="button" [aglBind]="ptm('list')"></button>
                        <button class="ql-list" value="bullet" aria-label="Unordered List" type="button" [aglBind]="ptm('list')"></button>
                        <select class="ql-align" aria-label="Alignment" [aglBind]="ptm('select')">
                            <option selected [aglBind]="ptm('option')">left</option>
                            <option value="center" [aglBind]="ptm('option')">center</option>
                            <option value="right" [aglBind]="ptm('option')">right</option>
                            <option value="justify" [aglBind]="ptm('option')">justify</option>
                        </select>
                    </span>
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <button class="ql-link" aria-label="Insert Link" type="button" [aglBind]="ptm('link')"></button>
                        <button class="ql-image" aria-label="Insert Image" type="button" [aglBind]="ptm('image')"></button>
                        <button class="ql-code-block" aria-label="Insert Code Block" type="button" [aglBind]="ptm('codeBlock')"></button>
                    </span>
                    <span class="ql-formats" [aglBind]="ptm('formats')">
                        <button class="ql-clean" aria-label="Remove Styles" type="button" [aglBind]="ptm('clean')"></button>
                    </span>
                }
            </div>
        }
        <div #content [class]="cx('content')" [style]="contentStyle" [aglBind]="ptm('content')"></div>
    `,
    providers: [EDITOR_VALUE_ACCESSOR, EditorStyle, { provide: PARENT_INSTANCE, useExisting: Editor }],
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class Editor extends BaseEditableHolder<EditorPassThrough> {
    componentName = 'Editor';

    _componentStyle = inject(EditorStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Inline style of the box that the text is in, its height for example. Of a style that is written as text in the
     * template, that box gets the height, and the editor as a whole gets the rest.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the editor.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Text that is shown while the editor is empty.
     * @group Props
     */
    @Input() placeholder: string | undefined;
    /**
     * Names of the formats that the text may have, all of them when it is not set. Read once, when the editor is made.
     * See [the formats of Quill](https://quilljs.com/docs/formats).
     * @group Props
     */
    @Input() formats: string[] | undefined;
    /**
     * Options of the modules of Quill, read once, when the editor is made. `toolbar` may be the controls of the toolbar,
     * `{ handlers }` for what the controls that are there do, or `false` for none.
     * See [the modules of Quill](https://quilljs.com/docs/modules).
     * @group Props
     */
    @Input() modules: object | undefined;
    /**
     * Element, or a selector of it, that the tooltip of a link stays inside, to its left and its right: the editor, when
     * it is not set.
     * @group Props
     */
    @Input() bounds: HTMLElement | string | undefined;
    /**
     * Element that scrolls. Quill 2 finds it by itself.
     * @group Props
     */
    @Input() scrollingContainer: HTMLElement | string | undefined;
    /**
     * What Quill writes to the console: 'error', 'warn', 'log' or 'info'. It holds for every editor of the page.
     * @group Props
     */
    @Input() debug: string | undefined;
    /**
     * Whether the text is shown and cannot be changed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean = false;
    /**
     * Name of the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the field for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Emitted when Quill is there, with its instance.
     * @param {EditorInitEvent} event - custom event.
     * @group Emits
     */
    @Output('onInit') onEditorInit: EventEmitter<EditorInitEvent> = new EventEmitter<EditorInitEvent>();
    /**
     * Emitted when the reader changes the text.
     * @param {EditorTextChangeEvent} event - custom event.
     * @group Emits
     */
    @Output() onTextChange: EventEmitter<EditorTextChangeEvent> = new EventEmitter<EditorTextChangeEvent>();
    /**
     * Emitted when the selection changes, or the caret moves.
     * @param {EditorSelectionChangeEvent} event - custom event.
     * @group Emits
     */
    @Output() onSelectionChange: EventEmitter<EditorSelectionChangeEvent> = new EventEmitter<EditorSelectionChangeEvent>();
    /**
     * Emitted when the text or the selection changes, by the reader or by code.
     * @param {EditorChangeEvent} event - custom event.
     * @group Emits
     */
    @Output() onEditorChange: EventEmitter<EditorChangeEvent> = new EventEmitter<EditorChangeEvent>();
    /**
     * Emitted when the text receives focus.
     * @param {EditorFocusEvent} event - custom event.
     * @group Emits
     */
    @Output() onFocus: EventEmitter<EditorFocusEvent> = new EventEmitter<EditorFocusEvent>();
    /**
     * Emitted when the text loses focus.
     * @param {EditorBlurEvent} event - custom event.
     * @group Emits
     */
    @Output() onBlur: EventEmitter<EditorBlurEvent> = new EventEmitter<EditorBlurEvent>();
    /**
     * Controls of the toolbar, in place of those that are there. A control is a `<button>` or a `<select>` with the class
     * that Quill knows it by, `ql-bold` for example, and an `aria-label`.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });

    private readonly toolbar = viewChild<ElementRef<HTMLElement>>('toolbar');

    private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

    /** The style that is text in the template. Angular leaves it on the element, and gives it to the input. */
    private readonly written = inject(new HostAttributeToken('style'), { optional: true });

    private readonly instance = signal<Quill | undefined>(undefined);

    /** The value that the text on the screen stands for, so that a form that says it again does not move the caret. */
    private shown: unknown;

    constructor() {
        super();

        const destroyRef = inject(DestroyRef);
        const tasks = inject(PendingTasks);

        // On the element the height would be that of the toolbar and the text together, and the text would lie over what comes next.
        if (this.written) HEIGHTS.forEach((name) => (this.el.nativeElement as HTMLElement).style.removeProperty(name));

        // Quill needs a document, so it is asked for in the browser alone, and only where there is an editor. A test that
        // waits until the page is stable waits for it too.
        afterNextRender(() =>
            tasks.run(async () => {
                const { default: Kind } = await import('quill');

                if (!destroyRef.destroyed) this.create(Kind);
            })
        );
        effect(() => this.update());
    }

    /** The instance of Quill, once `onInit` has been emitted. */
    get quill(): EditorInitEvent['editor'] {
        return this.instance();
    }

    /** The instance of Quill, once `onInit` has been emitted. */
    getQuill(): EditorInitEvent['editor'] {
        return this.instance();
    }

    override onChanges() {
        this.update();
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    override writeControlValue(value: string | null | undefined, setModelValue: (value: string | null | undefined) => void): void {
        setModelValue(value);
        this.show(this.instance());
    }

    /** Whether the toolbar is the one in the template. `modules` can ask for none, or for another one. */
    protected get hasToolbar(): boolean {
        const { toolbar = true } = this.ownModules;

        return toolbar === true || (toolbar?.constructor === Object && !Object.hasOwn(toolbar, 'container'));
    }

    protected get contentStyle() {
        const { style } = this;

        return this.written && style ? Object.fromEntries(HEIGHTS.map((name) => [name, style[name]])) : style;
    }

    protected onFocusOut(event: FocusEvent) {
        if (!(this.el.nativeElement as HTMLElement).contains(event.relatedTarget as Node | null)) this.onModelTouched();
    }

    protected get dataP() {
        return this.cn({
            readonly: this.readonly,
            disabled: this.$disabled(),
            invalid: this.$invalid()
        });
    }

    private get ownModules(): { toolbar?: unknown; keyboard?: unknown } {
        return this.modules ?? {};
    }

    private create(Kind: typeof Quill) {
        const content = this.content().nativeElement;
        const { toolbar, keyboard } = this.ownModules;
        const options = (value: unknown) => (value === true ? {} : value) as Record<string, object> | undefined;
        const container = this.toolbar()?.nativeElement;
        const quill = new Kind(content, {
            modules: {
                ...this.modules,
                toolbar: container ? { container, ...options(toolbar) } : toolbar,
                // Tab goes on to the next field, unless the line is one that it moves to the right.
                keyboard: keyboard === false ? keyboard : { ...options(keyboard), bindings: { tab: { key: 'Tab', handler: () => true }, ...options(keyboard)?.['bindings'] } }
            },
            theme: 'snow',
            formats: this.formats,
            // In a dialog or on a phone the tooltip of a link stays over the editor, and above the edge of the window.
            bounds: this.bounds ?? ({ getBoundingClientRect: () => ({ ...content.getBoundingClientRect().toJSON(), bottom: window.innerHeight }) } as HTMLElement),
            debug: this.debug as 'error' | undefined
        });
        const bar = (quill.getModule('toolbar') as { container?: HTMLElement } | undefined)?.container;

        if (bar) {
            bar.classList.add('p-editor-toolbar');
            wireToolbar(quill, bar);
        }

        wireContent(content);
        quill.root.addEventListener('focus', () => this.onFocus.emit({ source: 'user' }));
        quill.root.addEventListener('blur', () => this.onBlur.emit({ source: 'user' }));
        quill.on('text-change', (delta, _, source) => {
            this.shown = quill;

            if (source === 'user') {
                const htmlValue = (this.shown = quill.getLength() > 1 ? htmlOf(quill) : null);

                this.writeModelValue(htmlValue);
                this.onTextChange.emit({ htmlValue, textValue: quill.getText().trim(), delta: delta as unknown as QuillDelta, source });
                this.onModelChange(htmlValue);
            }
        });
        quill.on('selection-change', (range, oldRange, source) => this.onSelectionChange.emit({ range, oldRange, source }));
        quill.on('editor-change', (eventName: EditorChangeEvent['eventName'], ...args: unknown[]) => this.onEditorChange.emit({ eventName, args }));
        this.show(quill);
        this.instance.set(quill);
        this.onEditorInit.emit({ editor: quill });
    }

    /** Puts the value on the screen. */
    private show(quill: Quill | undefined) {
        const value = this.modelValue();

        if (quill && this.shown !== value) {
            quill.setContents(quill.clipboard.convert({ html: value ? String(value) : '', text: '' }));
            // Undo goes back to this value, and not to the empty editor before it.
            quill.history.clear();
            this.shown = value;
        }
    }

    /** Puts on the editing area what the inputs and the form say about the field. */
    private update() {
        const quill = this.instance();
        const disabled = this.$disabled();
        const states = { 'aria-label': this.ariaLabel, 'aria-labelledby': this.ariaLabelledBy, 'aria-readonly': this.readonly, 'aria-disabled': disabled, 'aria-required': this.$required(), 'aria-invalid': this.$invalid() };

        if (!quill) return;

        const { root } = quill;
        const locked = this.readonly || !!disabled;
        const toolbar = this.toolbar()?.nativeElement;

        if (quill.isEnabled() === locked) quill.enable(!locked);
        if (toolbar) toolbar.inert = locked;
        root.role = 'textbox';
        root.ariaMultiLine = 'true';
        root.dataset['placeholder'] = this.placeholder ?? '';
        // A text that is only read takes focus too, to be scrolled with the keyboard.
        root.tabIndex = this.readonly && !disabled ? 0 : -1;
        if (!locked) root.removeAttribute('tabindex');

        for (const [name, value] of Object.entries(states)) value ? root.setAttribute(name, String(value)) : root.removeAttribute(name);
    }
}

@NgModule({
    imports: [Editor, SharedModule],
    exports: [Editor, SharedModule]
})
export class EditorModule {}
