import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, contentChild, ElementRef, EventEmitter, inject, Injector, Input, NgModule, Output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ButtonModule } from '@anguless/angulux/button';
import { ɵgetFocusableElements } from '@anguless/angulux/dom';
import { TimesIcon } from '@anguless/angulux/icons';
import type { InplaceContentTemplateContext, InplacePassThrough } from '@anguless/angulux/types/inplace';
import { InplaceStyle } from './style/inplacestyle';

/**
 * What an Inplace shows until it is pressed.
 * @group Components
 */
@Component({
    selector: 'agl-inplacedisplay, agl-inplaceDisplay',
    template: '<ng-content />'
})
export class InplaceDisplay {}

/**
 * What an Inplace shows once it was pressed.
 * @group Components
 */
@Component({
    selector: 'agl-inplacecontent, agl-inplaceContent',
    template: '<ng-content />'
})
export class InplaceContent {}

/**
 * Inplace shows a value that turns into its field when it is pressed, in the same place.
 *
 * It is a button for the keyboard, pressed with Enter or Space. Focus goes to the first control of
 * the content, and back to the value when the content is closed.
 * @group Components
 */
@Component({
    selector: 'agl-inplace',
    imports: [NgTemplateOutlet, ButtonModule, TimesIcon, Bind],
    template: `
        @if (active) {
            <div #content [class]="cx('content')" [aglBind]="ptm('content')">
                <ng-content select="[aglInplaceContent], agl-inplacecontent, agl-inplaceContent" />
                <ng-container *ngTemplateOutlet="contentTemplate(); context: { closeCallback: onDeactivateClick.bind(this) }" />
                @if (closable) {
                    <agl-button [pt]="ptm('pcButton')" type="button" [icon]="closeIcon" (onClick)="onDeactivateClick($event)" [ariaLabel]="closeAriaLabel ?? closeWord()" [unstyled]="unstyled()">
                        <ng-template #icon>
                            @if (closeIconTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template" />
                            } @else if (!closeIcon) {
                                <svg data-p-icon="times" />
                            }
                        </ng-template>
                    </agl-button>
                }
            </div>
        } @else {
            <div
                #display
                [class]="cx('display')"
                [aglBind]="ptm('display')"
                (click)="onActivateClick($event)"
                (keydown)="onKeydown($event)"
                [attr.tabindex]="disabled || preventClick ? null : 0"
                [attr.role]="preventClick ? null : 'button'"
                [attr.aria-disabled]="disabled || null"
                [attr.data-p-disabled]="disabled"
            >
                <ng-content select="[aglInplaceDisplay], agl-inplacedisplay, agl-inplaceDisplay" />
                <ng-container *ngTemplateOutlet="displayTemplate()" />
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [InplaceStyle, { provide: PARENT_INSTANCE, useExisting: Inplace }],
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class Inplace extends BaseComponent<InplacePassThrough> {
    componentName = 'Inplace';

    _componentStyle = inject(InplaceStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    private _active = signal<boolean | undefined>(false);
    /**
     * Whether the content is shown, and not the value.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute })
    get active(): boolean | undefined {
        return this._active();
    }
    set active(value: boolean | undefined) {
        this._active.set(value);
    }
    /**
     * Whether the content has a button that closes it.
     * @defaultValue false
     * @group Props
     * @deprecated since v20.0.0, use `closeCallback` within content template.
     */
    @Input({ transform: booleanAttribute }) closable: boolean | undefined = false;
    /**
     * Whether it stays as it is.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean | undefined = false;
    /**
     * Whether only the application opens it and closes it, with `active`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) preventClick: boolean | undefined;
    /**
     * Class of the element.
     * @group Props
     * @deprecated since v20.0.0, use `class` instead.
     */
    @Input() styleClass: string | undefined;
    /**
     * Class of the icon of the button that closes the content.
     * @group Props
     * @deprecated since v20.0.0, use `closeCallback` within content template.
     */
    @Input() closeIcon: string | undefined;
    /**
     * What the button that closes the content is called for a screen reader. Without it, the word of the locale.
     * @group Props
     */
    @Input() closeAriaLabel: string | undefined;
    /**
     * Emitted when the content is opened or closed from here.
     * @param {boolean} value - Whether the content is shown.
     * @group Emits
     */
    @Output() activeChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Callback to invoke when the content is opened.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onActivate: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * Callback to invoke when the content is closed.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onDeactivate: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * The value, as it is shown until it is pressed.
     * @group Templates
     */
    displayTemplate = contentChild<TemplateRef<void>>('display', { descendants: false });
    /**
     * What is shown once the value was pressed, with a function that closes it.
     * @param {InplaceContentTemplateContext} context - content context.
     * @see {@link InplaceContentTemplateContext}
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<InplaceContentTemplateContext>>('content', { descendants: false });
    /**
     * Icon of the button that closes the content.
     * @group Templates
     */
    closeIconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });

    private display = viewChild<ElementRef<HTMLElement>>('display');

    private content = viewChild<ElementRef<HTMLElement>>('content');

    private viewInjector = inject(Injector);

    protected onActivateClick(event: Event) {
        if (!this.preventClick) this.activate(event);
    }

    protected onDeactivateClick(event?: Event) {
        if (!this.preventClick) this.deactivate(event);
    }

    /**
     * Shows the content.
     * @param {Event} event - Browser event.
     * @group Method
     */
    activate(event?: Event) {
        if (!this.disabled) {
            this.active = true;
            this.activeChange.emit(true);
            this.onActivate.emit(event);
            // The value that was pressed is gone, and the keyboard was left at the top of the page.
            this.focusNext(() => this.content()?.nativeElement);
        }
    }

    /**
     * Shows the value again.
     * @param {Event} event - Browser event.
     * @group Method
     */
    deactivate(event?: Event) {
        if (!this.disabled) {
            const focused = this.content()?.nativeElement.contains(this.document.activeElement);

            this.active = false;
            this.activeChange.emit(false);
            this.onDeactivate.emit(event);

            if (focused) {
                this.focusNext(() => this.display()?.nativeElement);
            }
        }
    }

    /** Leaves focus where it is when the application has put it there. */
    private focusNext(part: () => HTMLElement | undefined) {
        afterNextRender(
            () => {
                const element = part();

                if (element && !element.contains(this.document.activeElement)) {
                    (element.tabIndex === 0 ? element : ɵgetFocusableElements(element)[0])?.focus();
                }
            },
            { injector: this.viewInjector }
        );
    }

    protected onKeydown(event: KeyboardEvent) {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            this.onActivateClick(event);
        }
    }

    protected closeWord(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)?.close ?? 'Close';
    }
}

@NgModule({
    imports: [Inplace, InplaceContent, InplaceDisplay, SharedModule],
    exports: [Inplace, InplaceContent, InplaceDisplay, SharedModule]
})
export class InplaceModule {}
