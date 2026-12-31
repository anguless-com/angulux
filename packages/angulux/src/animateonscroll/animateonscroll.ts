import { afterNextRender, booleanAttribute, Directive, Input, NgModule, numberAttribute } from '@angular/core';
import { addClass, removeClass } from '@anguless/angulux-utils';
import { BaseComponent } from '@anguless/angulux/basecomponent';

/**
 * AnimateOnScroll plays an animation on an element when it comes into sight, and another when it
 * goes. Until it comes into sight for the first time the element is not seen.
 *
 * A reader whose system asks for reduced motion sees the element at once, and no animation.
 * @group Components
 */
@Directive({
    selector: '[aglAnimateOnScroll]',
    host: {
        class: 'p-animateonscroll',
        '(animationend)': 'onAnimationEnd($event)',
        '(animationcancel)': 'onAnimationEnd($event)'
    }
})
export class AnimateOnScroll extends BaseComponent {
    /**
     * Class of the animation for coming into sight.
     * @group Props
     */
    @Input() enterClass: string | undefined;
    /**
     * Class of the animation for going out of sight.
     * @group Props
     */
    @Input() leaveClass: string | undefined;
    /**
     * The `root` of the IntersectionObserver: the element that scrolls.
     * @group Props
     */
    @Input() root: HTMLElement | undefined | null;
    /**
     * The `rootMargin` of the IntersectionObserver.
     * @group Props
     */
    @Input() rootMargin: string | undefined;
    /**
     * How much of the element has to be in sight, from 0 to 1. For an element that is taller than
     * the screen it is this much of the screen.
     * @defaultValue 0.5
     * @group Props
     */
    @Input({ transform: numberAttribute }) threshold: number | undefined = 0.5;
    /**
     * Whether it plays only the first time.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) once: boolean = false;

    private observer: IntersectionObserver | undefined;

    private inside = false;

    constructor() {
        super();
        afterNextRender(() => {
            if (!this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                this.start();
            }
        });
    }

    onDestroy() {
        this.observer?.disconnect();
    }

    private start() {
        // Many steps, for an element so tall that the share of it that is in sight never comes to the threshold.
        const threshold = Array.from({ length: 101 }, (_, step) => step / 100).concat(this.wanted());

        this.hide(true);
        this.observer = new IntersectionObserver((entries) => this.onScroll(entries[entries.length - 1]), { root: this.root, rootMargin: this.rootMargin, threshold });
        this.observer.observe(this.el.nativeElement);
    }

    private wanted(): number {
        const threshold = this.threshold ?? 0.5;

        return threshold >= 0 && threshold <= 1 ? threshold : 0.5;
    }

    private onScroll({ isIntersecting, intersectionRatio, intersectionRect, boundingClientRect, rootBounds }: IntersectionObserverEntry) {
        const share = rootBounds?.height && boundingClientRect.height > rootBounds.height ? intersectionRect.height / rootBounds.height : intersectionRatio;
        // What has gone over the upper edge stays as it is: it is only animated on its way in and out at the lower one.
        const below = boundingClientRect.top > (rootBounds?.top ?? 0);

        if (isIntersecting && share >= this.wanted()) {
            if (!this.inside) {
                this.inside = true;
                this.play(this.enterClass);

                if (this.once) {
                    this.observer?.disconnect();
                }
            }
        } else if (!isIntersecting && below) {
            this.inside = false;
            this.play(undefined);
            this.hide(true);
        } else if (below && this.inside && this.leaveClass) {
            this.inside = false;
            this.play(this.leaveClass);
        }
    }

    private play(name: string | undefined) {
        const el: HTMLElement = this.el.nativeElement;

        [this.enterClass, this.leaveClass].forEach((other) => other && removeClass(el, other));
        this.hide(false);

        if (name) {
            addClass(el, name);
        }
    }

    protected onAnimationEnd(event: AnimationEvent) {
        if (event.target === this.el.nativeElement) {
            this.play(undefined);
            this.hide(!this.inside);
        }
    }

    /** Only what comes in with an animation waits for it unseen. */
    private hide(hidden: boolean) {
        this.el.nativeElement.style.opacity = hidden && this.enterClass ? '0' : '';
    }
}

@NgModule({
    imports: [AnimateOnScroll],
    exports: [AnimateOnScroll]
})
export class AnimateOnScrollModule {}
