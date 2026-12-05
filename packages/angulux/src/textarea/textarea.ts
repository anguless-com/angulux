import { booleanAttribute, computed, Directive, effect, EventEmitter, HostListener, inject, InjectionToken, input, Input, NgModule, Output } from '@angular/core';
import { NgControl } from '@angular/forms';
import { PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { BaseModelHolder } from '@anguless/angulux/basemodelholder';
import { Bind } from '@anguless/angulux/bind';
import { Fluid } from '@anguless/angulux/fluid';
import { TextareaPassThrough } from '@anguless/angulux/types/textarea';
import { Subscription } from 'rxjs';
import { TextareaStyle } from './style/textareastyle';

const TEXTAREA_INSTANCE = new InjectionToken<Textarea>('TEXTAREA_INSTANCE');

/** `booleanAttribute` that keeps "not set" as `undefined` — see `BaseEditableHolder` for why. */
function interactionState(value: unknown): boolean | undefined {
    return value === null || value === undefined ? undefined : booleanAttribute(value);
}

/**
 * Textarea adds styling and autoResize functionality to standard textarea element.
 * @group Components
 */
@Directive({
    selector: '[aglTextarea], [aglInputTextarea]',
    standalone: true,
    host: {
        '[class]': "cx('root')",
        '[attr.aria-invalid]': '$invalid() || undefined'
    },
    providers: [TextareaStyle, { provide: TEXTAREA_INSTANCE, useExisting: Textarea }, { provide: PARENT_INSTANCE, useExisting: Textarea }],
    hostDirectives: [Bind]
})
export class Textarea extends BaseModelHolder<TextareaPassThrough> {
    componentName = 'Textarea';

    bindDirectiveInstance = inject(Bind, { self: true });

    $pcTextarea: Textarea | undefined = inject(TEXTAREA_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    /**
     * Used to pass attributes to DOM elements inside the Textarea component.
     * @defaultValue undefined
     * @group Props
     */
    pTextareaPT = input<TextareaPassThrough>();
    /**
     * Indicates whether the component should be rendered without styles.
     * @defaultValue undefined
     * @group Props
     */
    pTextareaUnstyled = input<boolean | undefined>();

    /**
     * When present, textarea size changes as being typed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoResize: boolean | undefined;
    /**
     * Defines the size of the component.
     * @group Props
     */
    @Input() aglSize: 'large' | 'small';
    /**
     * Specifies the input variant of the component.
     * @defaultValue undefined
     * @group Props
     */
    variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * When present, it specifies that the component should have invalid state style. Left
     * unbound, an element bound through `formControlName`, `[formControl]` or `ngModel` shows the
     * state of that control once it is touched or dirty.
     * @defaultValue false
     * @group Props
     */
    invalid = input(undefined, { transform: booleanAttribute });
    /**
     * Whether the user has visited the field. Once this or `dirty` is set, the invalid state
     * style waits for interaction: it appears when the field is touched or dirty. Signal Forms'
     * `[formField]` sets both, so an untouched required field is not shown as invalid. Leave both
     * unset and `invalid` alone decides.
     * @defaultValue undefined
     * @group Props
     */
    touched = input<boolean | undefined, unknown>(undefined, { transform: interactionState });
    /**
     * Whether the user has changed the value. See `touched`.
     * @defaultValue undefined
     * @group Props
     */
    dirty = input<boolean | undefined, unknown>(undefined, { transform: interactionState });

    $variant = computed(() => this.variant() || this.config.inputStyle() || this.config.inputVariant());

    /** Whether the invalid state is shown — the same rule as `BaseEditableHolder.$invalid`. */
    $invalid = computed(() => this.showsInvalid(this.invalid(), this.touched(), this.dirty()));
    /**
     * Callback to invoke on textarea resize.
     * @param {(Event | {})} event - Custom resize event.
     * @group Emits
     */
    @Output() onResize: EventEmitter<Event | {}> = new EventEmitter<Event | {}>();

    ngControlSubscription: Subscription | undefined;

    _componentStyle = inject(TextareaStyle);

    ngControl = inject(NgControl, { optional: true, self: true });

    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }

    constructor() {
        super();
        this.reflectNgControlRequired();
        effect(() => {
            const pt = this.pTextareaPT();
            pt && this.directivePT.set(pt);
        });

        effect(() => {
            this.pTextareaUnstyled() && this.directiveUnstyled.set(this.pTextareaUnstyled());
        });
    }

    onInit() {
        // Signal Forms' `[formField]` provides an NgControl with no `valueChanges` stream. Nothing
        // is lost without it: a value the form writes lands in the same change-detection pass that
        // ends in `onAfterViewChecked`, which resizes from the element itself.
        this.ngControlSubscription = this.ngControl?.valueChanges?.subscribe(() => {
            this.updateState();
        });
    }

    onAfterViewInit() {
        // No `cd.detectChanges()` here, for the reason given in InputText: it checked the whole
        // containing view again, once per textarea and nested.
        if (this.autoResize) this.resize();
    }

    onAfterViewChecked() {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
        if (this.autoResize) {
            this.resize();
        }
        this.writeModelValue(this.ngControl?.value ?? this.el.nativeElement.value);
    }

    @HostListener('input', ['$event'])
    onInput(e: Event) {
        this.writeModelValue((e.target as HTMLTextAreaElement)?.value);
        this.updateState();
    }

    private lastHeight: string | undefined;

    resize(event?: Event) {
        this.el.nativeElement.style.height = 'auto';
        this.el.nativeElement.style.height = this.el.nativeElement.scrollHeight + 'px';

        if (parseFloat(this.el.nativeElement.style.height) >= parseFloat(this.el.nativeElement.style.maxHeight)) {
            this.el.nativeElement.style.overflowY = 'scroll';
            this.el.nativeElement.style.height = this.el.nativeElement.style.maxHeight;
        } else {
            this.el.nativeElement.style.overflow = 'hidden';
        }

        // Every change-detection pass ends here through onAfterViewChecked, and each one emitted: a
        // handler that wrote a signal the page shows started another pass, until Angular stopped the
        // loop with NG0103. Only a height that changed is a resize.
        if (event || this.el.nativeElement.style.height !== this.lastHeight) {
            this.lastHeight = this.el.nativeElement.style.height;
            this.onResize.emit(event || {});
        }
    }

    updateState() {
        if (this.autoResize) {
            this.resize();
        }
    }

    onDestroy() {
        if (this.ngControlSubscription) {
            this.ngControlSubscription.unsubscribe();
        }
    }
}

@NgModule({
    imports: [Textarea],
    exports: [Textarea]
})
export class TextareaModule {}
