import { booleanAttribute, Directive, DOCUMENT, ElementRef, inject, Input, NgModule, OnDestroy, Renderer2 } from '@angular/core';
import { addClass, getTargetElement, hasClass, isElement, removeClass } from '@anguless/angulux-utils';

/**
 * StyleClass shows and hides another element when its own is pressed, by the classes it is given,
 * or puts one class on it and takes it back.
 * @group Components
 */
@Directive({
    selector: '[aglStyleClass]',
    host: {
        '(click)': 'onClick()'
    }
})
export class StyleClass implements OnDestroy {
    public el: ElementRef<HTMLElement> = inject(ElementRef);

    public renderer = inject(Renderer2);

    private document = inject(DOCUMENT);
    /**
     * The element whose classes it changes: a selector, or its place from here: '@next', '@prev', '@parent' or '@grandparent'.
     * @group Props
     */
    @Input('aglStyleClass') selector: string | undefined;
    /**
     * Class to take away when the element begins to be shown.
     * @group Props
     */
    @Input() enterFromClass: string | undefined;
    /**
     * Class to have while the element is being shown.
     * @group Props
     */
    @Input() enterActiveClass: string | undefined;
    /**
     * Class to add when the element is shown.
     * @group Props
     */
    @Input() enterToClass: string | undefined;
    /**
     * Class to take away when the element begins to be hidden.
     * @group Props
     */
    @Input() leaveFromClass: string | undefined;
    /**
     * Class to have while the element is being hidden.
     * @group Props
     */
    @Input() leaveActiveClass: string | undefined;
    /**
     * Class to add when the element is hidden.
     * @group Props
     */
    @Input() leaveToClass: string | undefined;
    /**
     * Whether a click outside of both elements hides it. Only for an element that lies over others.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) hideOnOutsideClick: boolean | undefined;
    /**
     * A class to add, and to take back the next time, in place of showing and hiding.
     * @group Props
     */
    @Input() toggleClass: string | undefined;
    /**
     * Whether Escape hides it. Only for an element that lies over others.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) hideOnEscape: boolean | undefined;
    /**
     * Whether it is hidden when something changes its size: the window, or the element of `resizeSelector`.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) hideOnResize: boolean | undefined;
    /**
     * What to watch for `hideOnResize`: "window", "document" or a selector.
     * @group Props
     */
    @Input() resizeSelector: string | undefined;

    private target: HTMLElement | null | undefined;

    /** Ends the animation that runs. */
    private finish: (() => void) | undefined;

    private listeners: (() => void)[] = [];

    protected onClick() {
        this.finish?.();
        // Looked for each time: what stands there may be drawn anew.
        this.target = getTargetElement(this.selector, this.el.nativeElement) as HTMLElement | null | undefined;

        if (!this.target) {
            return;
        }

        if (this.toggleClass) {
            this.toggle();
        } else if (this.isVisible()) {
            this.leave();
        } else {
            this.enter();
        }
    }

    toggle() {
        const { target, toggleClass } = this;

        if (target && toggleClass) {
            (toggleClass.split(' ').every((name) => hasClass(target, name)) ? removeClass : addClass)(target, toggleClass);
        }
    }

    enter() {
        const { target, enterActiveClass } = this;

        if (!target) {
            return;
        }

        removeClass(target, this.enterFromClass);

        if (enterActiveClass?.includes('slidedown')) {
            target.style.maxHeight = target.scrollHeight + 'px';
        }

        this.play(target, enterActiveClass, this.enterToClass);
        this.listen();
    }

    leave() {
        const { target } = this;

        this.unlisten();

        if (target) {
            removeClass(target, this.leaveFromClass);
            this.play(target, this.leaveActiveClass, this.leaveToClass);
        }
    }

    private play(target: HTMLElement, active: string | undefined, to: string | undefined) {
        const finish = (this.finish = () => {
            this.finish = undefined;
            removeClass(target, active);
            addClass(target, to);
            target.style.maxHeight = '';
        });

        addClass(target, active);
        // Nothing may run at all, where the system asks for reduced motion.
        const running = active ? target.getAnimations() : [];

        if (running.length) {
            Promise.allSettled(running.map((animation) => animation.finished)).then(() => this.finish === finish && finish());
        } else {
            finish();
        }
    }

    private isVisible(): boolean {
        return !!this.target?.getClientRects().length;
    }

    /** An element in the flow of the page is part of it, on a wide screen for example: nothing outside of it hides it. */
    private isOver(): boolean {
        return this.isVisible() && getComputedStyle(this.target as HTMLElement).position !== 'static';
    }

    private listen() {
        const { document, renderer } = this;

        this.unlisten();

        if (this.hideOnOutsideClick) {
            this.listeners.push(renderer.listen(document, 'click', (event: Event) => this.isOutside(event) && this.isOver() && this.leave()));
        }

        if (this.hideOnEscape) {
            this.listeners.push(renderer.listen(document, 'keydown.escape', () => this.onEscape()));
        }

        if (this.hideOnResize) {
            const watched = getTargetElement(this.resizeSelector);

            if (isElement(watched)) {
                let size: string | undefined;
                const observer = new ResizeObserver(([{ contentRect }]) => {
                    const now = `${contentRect.width} ${contentRect.height}`;

                    // It is called once for the size there is.
                    if (size !== undefined && size !== now && this.isVisible()) {
                        this.leave();
                    }

                    size = now;
                });

                observer.observe(watched as Element);
                this.listeners.push(() => observer.disconnect());
            } else {
                this.listeners.push(renderer.listen('window', 'resize', () => this.isVisible() && this.leave()));
            }
        }
    }

    private unlisten() {
        this.listeners.splice(0).forEach((stop) => stop());
    }

    private isOutside(event: Event): boolean {
        const path = event.composedPath();

        return !path.includes(this.el.nativeElement) && !path.includes(this.target as HTMLElement);
    }

    private onEscape() {
        if (this.isOver()) {
            const inside = this.target?.contains(this.document.activeElement);

            this.leave();

            if (inside) {
                this.el.nativeElement.focus();
            }
        }
    }

    ngOnDestroy() {
        this.unlisten();
        this.finish = undefined;
        this.target = null;
    }
}

@NgModule({
    imports: [StyleClass],
    exports: [StyleClass]
})
export class StyleClassModule {}
