import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, inject, Input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { isRTL } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ButtonDirective, ButtonIcon } from '@anguless/angulux/button';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { ChevronLeftIcon } from '@anguless/angulux/icons/chevronleft';
import { ChevronRightIcon } from '@anguless/angulux/icons/chevronright';
import { ChevronUpIcon } from '@anguless/angulux/icons/chevronup';
import { Ripple } from '@anguless/angulux/ripple';
import type { ButtonProps } from '@anguless/angulux/types/button';
import type { CarouselItemTemplateContext, CarouselPageEvent, CarouselPassThrough, CarouselResponsiveOptions } from '@anguless/angulux/types/carousel';
import { CarouselStyle } from './style/carouselstyle';

/** How far a finger moves, in pixels, to go to another page. */
const SWIPE = 20;

/**
 * Carousel shows a list a few items at a time, with buttons, dots and swiping to go through it.
 *
 * Items that are not shown are out of reach of the keyboard and of a screen reader. With
 * `autoplayInterval` it goes on by itself: not while the pointer or the focus is in it, not for those
 * who asked for less motion, and no more once somebody has used it.
 * @group Components
 */
@Component({
    selector: 'agl-carousel',
    imports: [NgTemplateOutlet, Bind, ButtonDirective, ButtonIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, Ripple],
    template: `
        @if (headerTemplate(); as template) {
            <div [class]="cx('header')" [aglBind]="ptm('header')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
        <div [class]="cn(cx('contentContainer'), contentClass)" [aglBind]="ptm('contentContainer')">
            <div [class]="cx('content')" [aglBind]="ptm('content')">
                @if (showNavigators) {
                    <button
                        type="button"
                        aglButton
                        aglRipple
                        [class]="cx('pcPrevButton')"
                        [attr.aria-label]="config.translation.aria?.prevPageLabel"
                        [attr.aria-disabled]="canGoBack() ? null : true"
                        [buttonProps]="prevButtonProps"
                        (click)="navBackward($event)"
                        [pButtonPT]="ptm('pcPrevButton')"
                        [pButtonUnstyled]="unstyled()"
                    >
                        @if (previousIconTemplate(); as template) {
                            <span aglButtonIcon [pButtonIconPT]="ptm('pcPrevButton')['icon']" aria-hidden="true"><ng-container *ngTemplateOutlet="template" /></span>
                        } @else if (vertical) {
                            <svg data-p-icon="chevron-up" aglButtonIcon [pButtonIconPT]="ptm('pcPrevButton')['icon']" />
                        } @else {
                            <svg data-p-icon="chevron-left" aglButtonIcon [pButtonIconPT]="ptm('pcPrevButton')['icon']" />
                        }
                    </button>
                }
                <div
                    [class]="cx('viewport')"
                    [style.height]="vertical ? verticalViewPortHeight : null"
                    [attr.aria-live]="playing() ? 'off' : 'polite'"
                    (touchstart)="onTouchStart($event)"
                    (touchend)="onTouchEnd($event)"
                    [aglBind]="ptm('viewport')"
                >
                    <div #list [class]="cx('itemList')" [style.transform]="transform(position())" (transitionend)="onMoved($event)" (transitioncancel)="onMoved($event)" [aglBind]="ptm('itemList')">
                        @for (index of slides(); track index) {
                            <div
                                [class]="cx(isClone(index) ? 'itemClone' : 'item', { index })"
                                [style.flex-basis.%]="100 / visible()"
                                [attr.role]="isClone(index) ? null : 'group'"
                                [attr.aria-roledescription]="isClone(index) ? null : config.translation.aria?.slide"
                                [attr.aria-label]="isClone(index) ? null : label(index)"
                                [attr.aria-hidden]="isClone(index) ? true : null"
                                [attr.data-p-carousel-item-active]="isShown(index)"
                                [inert]="!isShown(index) || isClone(index)"
                                [aglBind]="ptm(isClone(index) ? 'itemClone' : 'item')"
                            >
                                <ng-container *ngTemplateOutlet="itemTemplate() ?? null; context: { $implicit: value![(index + value!.length) % value!.length] }" />
                            </div>
                        }
                    </div>
                </div>
                @if (showNavigators) {
                    <button
                        type="button"
                        aglButton
                        aglRipple
                        [class]="cx('pcNextButton')"
                        [attr.aria-label]="config.translation.aria?.nextPageLabel"
                        [attr.aria-disabled]="canGoOn() ? null : true"
                        [buttonProps]="nextButtonProps"
                        (click)="navForward($event)"
                        [pButtonPT]="ptm('pcNextButton')"
                        [pButtonUnstyled]="unstyled()"
                    >
                        @if (nextIconTemplate(); as template) {
                            <span aglButtonIcon [pButtonIconPT]="ptm('pcNextButton')['icon']" aria-hidden="true"><ng-container *ngTemplateOutlet="template" /></span>
                        } @else if (vertical) {
                            <svg data-p-icon="chevron-down" aglButtonIcon [pButtonIconPT]="ptm('pcNextButton')['icon']" />
                        } @else {
                            <svg data-p-icon="chevron-right" aglButtonIcon [pButtonIconPT]="ptm('pcNextButton')['icon']" />
                        }
                    </button>
                }
            </div>
            @if (showIndicators && pages() > 1) {
                <ul #indicators [class]="cx('indicatorList')" [style]="indicatorsContentStyle" [aglBind]="ptm('indicatorList')">
                    @for (dot of dots(); track dot) {
                        <li [class]="cx('indicator', { index: dot })" [attr.data-p-active]="dot === current()" [aglBind]="getIndicatorPTOptions(dot)">
                            <button
                                type="button"
                                [class]="cx('indicatorButton')"
                                [style]="indicatorStyle"
                                [attr.tabindex]="dot === current() ? 0 : -1"
                                [attr.aria-label]="label(dot)"
                                [attr.aria-current]="dot === current() ? 'page' : null"
                                (click)="onDotClick($event, dot)"
                                (keydown)="onDotKeyDown($event)"
                                [aglBind]="ptm('indicatorButton')"
                            ></button>
                        </li>
                    }
                </ul>
            }
        </div>
        @if (footerTemplate(); as template) {
            <div [class]="cx('footer')" [aglBind]="ptm('footer')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [CarouselStyle, { provide: PARENT_INSTANCE, useExisting: Carousel }],
    host: {
        role: 'region',
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class Carousel extends BaseComponent<CarouselPassThrough> {
    componentName = 'Carousel';

    _componentStyle = inject(CarouselStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The page that is shown, from 0.
     * @defaultValue 0
     * @group Props
     */
    @Input() get page(): number {
        return this.current();
    }
    set page(value: number) {
        if (value === this.current()) return;
        this.stopAutoplay();
        // Before there are items it is only kept: it may be one of those to come.
        if (this.value?.length) this.go(value);
        else this.current.set(value);
    }
    /**
     * How many items are shown at once.
     * @defaultValue 1
     * @group Props
     */
    @Input({ transform: numberAttribute }) get numVisible(): number {
        return this.wanted().visible;
    }
    set numVisible(visible: number) {
        this.wanted.update((wanted) => ({ ...wanted, visible }));
    }
    /**
     * How many items a page moves on.
     * @defaultValue 1
     * @group Props
     */
    @Input({ transform: numberAttribute }) get numScroll(): number {
        return this.wanted().scroll;
    }
    set numScroll(scroll: number) {
        this.wanted.update((wanted) => ({ ...wanted, scroll }));
    }
    /**
     * Other numbers of items for smaller screens.
     * @group Props
     */
    @Input() responsiveOptions: CarouselResponsiveOptions[] | undefined;
    /**
     * Whether the items go across or down.
     * @defaultValue horizontal
     * @group Props
     */
    @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
    /**
     * Height of the items in a carousel that goes down.
     * @defaultValue 300px
     * @group Props
     */
    @Input() verticalViewPortHeight: string = '300px';
    /**
     * Style class of the items with the buttons and the dots.
     * @group Props
     */
    @Input() contentClass: string = '';
    /**
     * Style class of the list of dots.
     * @group Props
     */
    @Input() indicatorsContentClass: string = '';
    /**
     * Inline style of the list of dots.
     * @group Props
     */
    @Input() indicatorsContentStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of a dot.
     * @group Props
     */
    @Input() indicatorStyleClass: string = '';
    /**
     * Inline style of a dot.
     * @group Props
     */
    @Input() indicatorStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * The items.
     * @group Props
     */
    @Input() get value(): unknown[] | undefined | null {
        return this.items();
    }
    set value(value: unknown[] | undefined | null) {
        this.items.set(value);
    }
    /**
     * Whether the first items come after the last.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) get circular(): boolean {
        return this.round();
    }
    set circular(value: boolean) {
        this.round.set(value);
    }
    /**
     * Whether the dots are shown.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showIndicators: boolean = true;
    /**
     * Whether the buttons are shown.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showNavigators: boolean = true;
    /**
     * How long a page is shown before the next one, in milliseconds. With 0 it does not go on by itself.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) autoplayInterval: number = 0;
    /**
     * Style class of the carousel.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Properties of the button to the page before.
     * @defaultValue { severity: 'secondary', text: true, rounded: true }
     * @group Props
     */
    @Input() prevButtonProps: ButtonProps = { severity: 'secondary', text: true, rounded: true };
    /**
     * Properties of the button to the next page.
     * @defaultValue { severity: 'secondary', text: true, rounded: true }
     * @group Props
     */
    @Input() nextButtonProps: ButtonProps = { severity: 'secondary', text: true, rounded: true };
    /**
     * Emits when the page changes.
     * @param {CarouselPageEvent} event - The page.
     * @group Emits
     */
    @Output() onPage: EventEmitter<CarouselPageEvent> = new EventEmitter<CarouselPageEvent>();
    /**
     * Content of an item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<CarouselItemTemplateContext>>('item', { descendants: false });
    /**
     * Content over the items.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content under the items.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Icon of the button to the page before.
     * @group Templates
     */
    previousIconTemplate = contentChild<TemplateRef<void>>('previousicon', { descendants: false });
    /**
     * Icon of the button to the next page.
     * @group Templates
     */
    nextIconTemplate = contentChild<TemplateRef<void>>('nexticon', { descendants: false });

    private readonly items = signal<unknown[] | null | undefined>(undefined);

    private readonly round = signal(false);

    private readonly wanted = signal({ visible: 1, scroll: 1 });

    /** The numbers for a screen of this size. */
    private readonly fitting = signal<{ visible: number; scroll: number } | null>(null);

    protected readonly visible = computed(() => Math.max(1, (this.fitting() ?? this.wanted()).visible));

    private readonly scroll = computed(() => Math.max(1, (this.fitting() ?? this.wanted()).scroll));

    protected readonly pages = computed(() => {
        const rest = (this.items()?.length ?? 0) - this.visible();

        return rest > 0 ? Math.ceil(rest / this.scroll()) + 1 : 1;
    });

    protected readonly dots = computed(() => Array.from({ length: this.pages() }, (_, page) => page));

    private readonly circling = computed(() => this.round() && this.pages() > 1);

    /** Places of all that is drawn. Before the first item and after the last are copies of the others. */
    protected readonly slides = computed(() => {
        const copies = this.circling() ? this.visible() : 0;

        return Array.from({ length: (this.items()?.length ?? 0) + 2 * copies }, (_, at) => at - copies);
    });

    protected readonly current = signal(0);

    /** Place of the first item that is shown. */
    protected readonly position = signal(0);

    protected readonly playing = signal(false);

    protected readonly canGoBack = computed(() => this.circling() || (this.pages() > 1 && this.current() > 0));

    protected readonly canGoOn = computed(() => this.circling() || this.current() < this.pages() - 1);

    private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

    private readonly indicators = viewChild<ElementRef<HTMLElement>>('indicators');

    private touch = { x: 0, y: 0 };

    private timer: ReturnType<typeof setInterval> | undefined;

    private stopWatching: (() => void) | undefined;

    constructor() {
        super();
        afterNextRender(() => {
            if (this.autoplayInterval && !this.reducedMotion) this.startAutoplay();
        });
    }

    onChanges({ value, numVisible, numScroll, circular, responsiveOptions, autoplayInterval }: SimpleChanges): void {
        if (responsiveOptions) this.watch();
        if (value || numVisible || numScroll || circular || responsiveOptions) this.settle();
        if (autoplayInterval && this.timer) {
            this.stopAutoplay();
            if (this.autoplayInterval) this.startAutoplay();
        }
    }

    /** Follows the width of the screen. */
    private watch(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopWatching?.();

        // The smallest one that fits counts, in whatever order they are given.
        const options = [...(this.responsiveOptions ?? [])]
            .sort((a, b) => parseFloat(a.breakpoint) - parseFloat(b.breakpoint))
            .map((option) => ({ option, query: this.document.defaultView!.matchMedia(`(max-width: ${option.breakpoint})`) }));
        const fit = () => {
            const option = options.find(({ query }) => query.matches)?.option;
            const first = this.current() * this.scroll();

            this.fitting.set(option ? { visible: option.numVisible, scroll: option.numScroll } : null);
            this.current.set(Math.floor(first / this.scroll()));
        };
        const change = () => {
            fit();
            this.settle();
        };

        fit();
        options.forEach(({ query }) => query.addEventListener('change', change));
        this.stopWatching = () => options.forEach(({ query }) => query.removeEventListener('change', change));
    }

    /** Stays on a page that is there, when the items or their number change. */
    private settle(): void {
        if (!this.value?.length) return;
        this.current.update((page) => Math.max(0, Math.min(page, this.pages() - 1)));
        this.position.set(this.start(this.current()));
    }

    private get reducedMotion(): boolean {
        return !!this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    }

    protected get vertical(): boolean {
        return this.orientation === 'vertical';
    }

    /** Place of the first item of a page. The last page is full too. */
    private start(page: number): number {
        return Math.max(0, Math.min(page * this.scroll(), (this.value?.length ?? 0) - this.visible()));
    }

    protected isClone(index: number): boolean {
        return index < 0 || index >= this.value!.length;
    }

    protected isShown(index: number): boolean {
        return index >= this.position() && index < this.position() + this.visible();
    }

    protected label(index: number): string | undefined {
        return this.config.translation.aria?.slideNumber?.replace(/{slideNumber}/g, String(index + 1));
    }

    protected transform(position: number): string {
        const moved = ((position + (this.circling() ? this.visible() : 0)) * 100) / this.visible();

        // The sheet turns the direction round where text goes from right to left.
        return this.vertical ? `translate3d(0, ${-moved}%, 0)` : `translate3d(calc(var(--p-carousel-direction, -1) * ${moved}%), 0, 0)`;
    }

    private go(page: number, position?: number): void {
        const to = Math.max(0, Math.min(page, this.pages() - 1));

        this.jump();
        this.current.set(to);
        // Over the end it goes to the copies first, where there is a movement to see.
        this.position.set(position !== undefined && this.moves ? position : this.start(to));
    }

    /** Whether a change of place is seen to move, and has an end. */
    private get moves(): boolean {
        const list = this.list().nativeElement;

        return list.offsetWidth > 0 && parseFloat(getComputedStyle(list).transitionDuration) > 0;
    }

    /** From the copies to the items they are of. It looks the same. */
    private jump(): void {
        const place = this.start(this.current());

        if (this.position() === place) return;

        const { style } = this.list().nativeElement;

        style.transition = 'none';
        style.transform = this.transform(place);
        this.position.set(place);
        void this.list().nativeElement.offsetWidth;
        style.transition = '';
    }

    protected onMoved({ target, currentTarget }: Event): void {
        if (target === currentTarget) this.jump();
    }

    private change(page: number, position?: number): void {
        if (page === this.current()) return;
        this.go(page, position);
        this.onPage.emit({ page: this.current() });
    }

    private step(by: number): void {
        const page = this.current() + by;

        if (page >= 0 && page < this.pages()) this.change(page);
        else if (this.circling()) this.change(by > 0 ? 0 : this.pages() - 1, by > 0 ? this.value!.length : -this.visible());
    }

    /**
     * Goes to the next page.
     * @param {Event} event - Browser event.
     * @group Method
     */
    navForward(event?: Event): void {
        event?.preventDefault();
        this.stopAutoplay();
        this.step(1);
    }

    /**
     * Goes to the page before.
     * @param {Event} event - Browser event.
     * @group Method
     */
    navBackward(event?: Event): void {
        event?.preventDefault();
        this.stopAutoplay();
        this.step(-1);
    }

    /**
     * Goes on by itself from here, every `autoplayInterval` milliseconds.
     * @group Method
     */
    startAutoplay(): void {
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            // It waits for those who read it, or cannot see it.
            if (this.document.hidden || this.el.nativeElement.matches(':hover, :focus-within')) return;
            if (this.canGoOn()) this.step(1);
            else this.change(0);
        }, this.autoplayInterval);
        this.playing.set(true);
    }

    /**
     * Stops going on by itself.
     * @group Method
     */
    stopAutoplay(): void {
        clearInterval(this.timer);
        this.timer = undefined;
        this.playing.set(false);
    }

    /**
     * Whether it goes on by itself.
     * @group Method
     */
    isPlaying(): boolean {
        return this.playing();
    }

    protected onDotClick(event: Event, page: number): void {
        event.preventDefault();
        this.stopAutoplay();
        this.change(page);
    }

    protected onDotKeyDown(event: KeyboardEvent): void {
        const buttons = Array.from(this.indicators()!.nativeElement.querySelectorAll('button'));
        const at = buttons.indexOf(event.target as HTMLButtonElement);
        const [next, previous] = isRTL(event.target as HTMLElement) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
        const to = { [next]: at + 1, [previous]: at - 1, Home: 0, End: buttons.length - 1 }[event.key];

        if (to === undefined) return;
        event.preventDefault();
        buttons[to]?.focus();
    }

    protected onTouchStart({ touches: [{ pageX: x, pageY: y }] }: TouchEvent): void {
        this.touch = { x, y };
    }

    protected onTouchEnd({ changedTouches: [{ pageX, pageY }] }: TouchEvent): void {
        const across = pageX - this.touch.x;
        const down = pageY - this.touch.y;
        const [along, aside] = this.vertical ? [down, across] : [across, down];

        if (Math.abs(along) < SWIPE || Math.abs(along) < Math.abs(aside)) return;
        this.stopAutoplay();
        this.step(along < 0 !== (!this.vertical && isRTL(this.el.nativeElement)) ? 1 : -1);
    }

    protected getIndicatorPTOptions(index: number) {
        return this.ptm('indicator', { context: { highlighted: index === this.current() } });
    }

    onDestroy(): void {
        this.stopAutoplay();
        this.stopWatching?.();
    }
}

@NgModule({
    imports: [Carousel, SharedModule],
    exports: [Carousel, SharedModule]
})
export class CarouselModule {}
