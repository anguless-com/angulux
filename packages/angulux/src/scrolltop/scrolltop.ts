import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, computed, contentChild, inject, Input, input, NgModule, numberAttribute, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import type { MotionEvent, MotionOptions } from '@anguless/angulux-motion';
import { SharedModule, TranslationKeys } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Button } from '@anguless/angulux/button';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { ChevronUpIcon } from '@anguless/angulux/icons';
import { MotionDirective } from '@anguless/angulux/motion';
import type { ButtonProps } from '@anguless/angulux/types/button';
import type { ScrollTopIconTemplateContext, ScrollTopPassThrough } from '@anguless/angulux/types/scrolltop';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { ScrollTopStyle } from './style/scrolltopstyle';

/**
 * ScrollTop is a button that goes back to the top of the page, or of the element it is written in.
 * It is there once the reader has scrolled down.
 * @group Components
 */
@Component({
    selector: 'agl-scrollTop, agl-scrolltop, agl-scroll-top',
    imports: [NgTemplateOutlet, ChevronUpIcon, Button, MotionDirective],
    template: `
        @if (render()) {
            <agl-button
                [aglMotion]="visible()"
                [aglMotionAppear]="true"
                aglMotionName="p-scrolltop"
                [aglMotionOptions]="computedMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter($event)"
                (aglMotionOnAfterLeave)="onAfterLeave()"
                [ariaLabel]="buttonAriaLabel ?? scrollTopWord()"
                (onClick)="onClick()"
                [pt]="ptm('pcButton')"
                [styleClass]="cn(cx('root'), styleClass)"
                [style]="style"
                type="button"
                [buttonProps]="buttonProps"
                [unstyled]="unstyled()"
            >
                <ng-template #icon>
                    @if (iconTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { styleClass: cx('icon') }" />
                    } @else if (this.icon) {
                        <span [class]="cn(cx('icon'), this.icon)"></span>
                    } @else {
                        <svg data-p-icon="chevron-up" [class]="cx('icon')" />
                    }
                </ng-template>
            </agl-button>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ScrollTopStyle, { provide: PARENT_INSTANCE, useExisting: ScrollTop }],
    hostDirectives: [Bind]
})
export class ScrollTop extends BaseComponent<ScrollTopPassThrough> {
    componentName = 'ScrollTop';

    _componentStyle = inject(ScrollTopStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Class of the button.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Inline style of the button.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * What it scrolls: the page, or the element around it.
     * @defaultValue window
     * @group Props
     */
    @Input() target: 'window' | 'parent' | undefined = 'window';
    /**
     * How far the reader has to scroll down, in pixels, before the button is there.
     * @defaultValue 400
     * @group Props
     */
    @Input({ transform: numberAttribute }) threshold: number = 400;
    /**
     * Class of the icon.
     * @group Props
     */
    @Input() icon: string | undefined;
    /**
     * How it goes to the top: "smooth" on the way, "auto" at once. A reader whose system asks for reduced motion goes there at once.
     * @defaultValue smooth
     * @group Props
     */
    @Input() behavior: 'auto' | 'smooth' | undefined = 'smooth';
    /**
     * Transition options of the animation. They have no effect.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() showTransitionOptions: string = '.15s';
    /**
     * Transition options of the animation. They have no effect.
     * @group Props
     * @deprecated since v21.0.0. Use `motionOptions` instead.
     */
    @Input() hideTransitionOptions: string = '.15s';
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * What the button is called for a screen reader. Without it, the word of the locale.
     * @group Props
     */
    @Input() buttonAriaLabel: string | undefined;
    /**
     * Properties of the button.
     * @defaultValue { rounded: true }
     * @group Props
     */
    @Input() buttonProps: ButtonProps = { rounded: true };
    /**
     * Icon of the button.
     * @param {ScrollTopIconTemplateContext} context - icon context.
     * @see {@link ScrollTopIconTemplateContext}
     * @group Templates
     */
    iconTemplate = contentChild<TemplateRef<ScrollTopIconTemplateContext>>('icon', { descendants: false });

    protected visible = signal<boolean>(false);

    protected render = signal<boolean>(false);

    private overlay: HTMLElement | null = null;

    private unlisten: (() => void) | undefined;

    constructor() {
        super();
        // Only in a browser. A page that comes back to where it was read says nothing of its own scroll.
        afterNextRender(() => {
            this.unlisten = this.renderer.listen(this.scroller(), 'scroll', () => this.checkVisibility());
            this.checkVisibility();
        });
    }

    onDestroy() {
        this.unlisten?.();
        this.clearLayer();
    }

    private scroller(): Window | HTMLElement {
        return this.target === 'parent' ? this.el.nativeElement.parentElement : (this.document.defaultView as Window);
    }

    private checkVisibility() {
        const scroller = this.scroller();
        const shown = ('scrollY' in scroller ? scroller.scrollY : scroller.scrollTop) > this.threshold;

        this.visible.set(shown);

        if (shown) {
            this.render.set(true);
        }
    }

    protected onClick() {
        const reduced = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.scroller().scroll({ top: 0, behavior: reduced ? 'auto' : this.behavior });
    }

    protected onBeforeEnter(event: MotionEvent | undefined) {
        this.overlay = event?.element as HTMLElement;
        this.overlay.style.position = this.target === 'parent' ? 'sticky' : 'fixed';
        ZIndexUtils.set('overlay', this.overlay, this.config.zIndex.overlay);
    }

    protected onAfterLeave() {
        this.clearLayer();
        this.render.set(false);
    }

    private clearLayer() {
        if (this.overlay) {
            ZIndexUtils.clear(this.overlay);
            this.overlay = null;
        }
    }

    protected scrollTopWord(): string {
        return this.config.getTranslation(TranslationKeys.ARIA)?.scrollTop ?? 'Scroll Top';
    }
}

@NgModule({
    imports: [ScrollTop, SharedModule],
    exports: [ScrollTop, SharedModule]
})
export class ScrollTopModule {}
