import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, inject, Input, input, NgModule, numberAttribute, Output, signal, SimpleChanges, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import type { MotionOptions } from '@anguless/angulux-motion';
import { isRTL, uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { blockBodyScroll, unblockBodyScroll, ɵstyleOf, ɵwatchBreakpoints } from '@anguless/angulux/dom';
import { FocusTrap } from '@anguless/angulux/focustrap';
import { ChevronDownIcon } from '@anguless/angulux/icons/chevrondown';
import { ChevronLeftIcon } from '@anguless/angulux/icons/chevronleft';
import { ChevronRightIcon } from '@anguless/angulux/icons/chevronright';
import { ChevronUpIcon } from '@anguless/angulux/icons/chevronup';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { MotionModule } from '@anguless/angulux/motion';
import { Ripple } from '@anguless/angulux/ripple';
import type { GalleriaCaptionTemplateContext, GalleriaIndicatorTemplateContext, GalleriaItemTemplateContext, GalleriaPassThrough, GalleriaResponsiveOptions, GalleriaThumbnailTemplateContext } from '@anguless/angulux/types/galleria';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { GalleriaStyle } from './style/galleriastyle';

/** How far a finger moves, in pixels, to go to another item. */
const SWIPE = 20;

/**
 * Galleria shows pictures one at a time, with small ones of all of them to choose from.
 *
 * With `fullScreen` it lies over the page while `visible` is set. With `autoPlay` it goes on by
 * itself: not while the pointer or the focus is in it, and not for those who asked for less motion.
 * @group Components
 */
@Component({
    selector: 'agl-galleria',
    imports: [NgTemplateOutlet, Bind, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, FocusTrap, MotionModule, Ripple, TimesIcon],
    template: `
        <ng-template #gallery>
            @if (value?.length) {
                @if (fullScreen) {
                    <button #closeButton type="button" [class]="cx('closeButton')" [attr.aria-label]="config.translation.aria?.close" (click)="close()" [aglBind]="ptm('closeButton')">
                        @if (closeIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="times" [class]="cx('closeIcon')" aria-hidden="true" [aglBind]="ptm('closeIcon')" />
                        }
                    </button>
                }
                @if (headerTemplate(); as template) {
                    <div [class]="cx('header')" [aglBind]="ptm('header')"><ng-container *ngTemplateOutlet="template" /></div>
                }
                <div [class]="cx('content')" [attr.aria-live]="playing() ? 'off' : 'polite'" [aglBind]="ptm('content')">
                    <div [class]="cx('itemsContainer')" [aglBind]="ptm('itemsContainer')">
                        <div [class]="cx('items')" (touchstart)="onTouchStart($event)" (touchend)="onTouchEnd($event, false)" [aglBind]="ptm('items')">
                        @if (showItemNavigators) {
                            <button type="button" [class]="cx('prevButton')" [attr.aria-label]="config.translation.aria?.prevPageLabel" [attr.aria-disabled]="canGoBack() ? null : true" (click)="go(-1, $event)" [aglBind]="ptm('prevButton')">
                                @if (itemPreviousIconTemplate(); as template) {
                                    <ng-container *ngTemplateOutlet="template" />
                                } @else {
                                    <svg data-p-icon="chevron-left" [class]="cx('prevIcon')" aria-hidden="true" [aglBind]="ptm('prevIcon')" />
                                }
                            </button>
                        }
                            <div [class]="cx('item')" role="group" [attr.id]="id + '_item'" [attr.aria-label]="label('slideNumber', current())" [attr.aria-roledescription]="config.translation.aria?.slide" [aglBind]="ptm('item')">
                                <ng-container *ngTemplateOutlet="itemTemplate() ?? null; context: { $implicit: value![current()] }" />
                            </div>
                        @if (showItemNavigators) {
                            <button type="button" [class]="cx('nextButton')" [attr.aria-label]="config.translation.aria?.nextPageLabel" [attr.aria-disabled]="canGoOn() ? null : true" (click)="go(1, $event)" [aglBind]="ptm('nextButton')">
                                @if (itemNextIconTemplate(); as template) {
                                    <ng-container *ngTemplateOutlet="template" />
                                } @else {
                                    <svg data-p-icon="chevron-right" [class]="cx('nextIcon')" aria-hidden="true" [aglBind]="ptm('nextIcon')" />
                                }
                            </button>
                        }
                            @if (captionTemplate(); as template) {
                                <div [class]="cx('caption')" [aglBind]="ptm('caption')"><ng-container *ngTemplateOutlet="template; context: { $implicit: value![current()] }" /></div>
                            }
                        </div>
                        @if (showIndicators) {
                            <ul [class]="cx('indicatorList')" [aglBind]="ptm('indicatorList')">
                                @for (item of value; track $index) {
                                    <li [class]="cx('indicator', { index: $index })" [attr.data-p-active]="$index === current()" (pointerenter)="onIndicatorEnter($index)" [aglBind]="getPTOptions('indicator', $index)">
                                        <button
                                            type="button"
                                            [class]="indicatorTemplate() ? '' : cx('indicatorButton')"
                                            [attr.tabindex]="$index === current() ? 0 : -1"
                                            [attr.aria-label]="label('pageLabel', $index)"
                                            [attr.aria-current]="$index === current() ? true : null"
                                            [attr.aria-controls]="id + '_item'"
                                            (click)="choose($index)"
                                            (keydown)="onPickerKeyDown($event)"
                                            [aglBind]="getPTOptions('indicatorButton', $index)"
                                        >
                                            <ng-container *ngTemplateOutlet="indicatorTemplate() ?? null; context: { $implicit: $index }" />
                                        </button>
                                    </li>
                                }
                            </ul>
                        }
                    </div>
                    @if (showThumbnails) {
                        <div [class]="cx('thumbnails')" [aglBind]="ptm('thumbnails')">
                            <div [class]="cx('thumbnailContent')" [aglBind]="ptm('thumbnailContent')">
                                @if (showThumbnailNavigators) {
                                    <button type="button" aglRipple [class]="cx('thumbnailPrevButton')" [attr.aria-label]="config.translation.aria?.prevPageLabel" [attr.aria-disabled]="canGoBack() ? null : true" (click)="go(-1, $event)" [aglBind]="ptm('thumbnailPrevButton')">
                                        @if (previousThumbnailIconTemplate(); as template) {
                                            <ng-container *ngTemplateOutlet="template" />
                                        } @else if (vertical) {
                                            <svg data-p-icon="chevron-up" [class]="cx('thumbnailPrevIcon')" aria-hidden="true" [aglBind]="ptm('thumbnailPrevIcon')" />
                                        } @else {
                                            <svg data-p-icon="chevron-left" [class]="cx('thumbnailPrevIcon')" aria-hidden="true" [aglBind]="ptm('thumbnailPrevIcon')" />
                                        }
                                    </button>
                                }
                                <div [class]="cx('thumbnailsViewport')" [style.height]="vertical ? verticalThumbnailViewPortHeight : null" (touchstart)="onTouchStart($event)" (touchend)="onTouchEnd($event, vertical)" [aglBind]="ptm('thumbnailsViewport')">
                                    <div [class]="cx('thumbnailItems')" [style.transform]="transform()" [aglBind]="ptm('thumbnailItems')">
                                        @for (item of value; track $index) {
                                            <div [class]="cx('thumbnailItem', { index: $index })" [style.flex-basis.%]="100 / visibleThumbnails()" [attr.data-p-active]="$index === current()" [aglBind]="ptm('thumbnailItem')">
                                                <button
                                                    type="button"
                                                    [class]="cx('thumbnail')"
                                                    [attr.tabindex]="$index === current() ? 0 : -1"
                                                    [attr.aria-label]="label('pageLabel', $index)"
                                                    [attr.aria-current]="$index === current() ? true : null"
                                                    [attr.aria-controls]="id + '_item'"
                                                    (click)="choose($index)"
                                                    (keydown)="onPickerKeyDown($event)"
                                                    [aglBind]="ptm('thumbnail')"
                                                >
                                                    <ng-container *ngTemplateOutlet="thumbnailTemplate() ?? null; context: { $implicit: item }" />
                                                </button>
                                            </div>
                                        }
                                    </div>
                                </div>
                                @if (showThumbnailNavigators) {
                                    <button type="button" aglRipple [class]="cx('thumbnailNextButton')" [attr.aria-label]="config.translation.aria?.nextPageLabel" [attr.aria-disabled]="canGoOn() ? null : true" (click)="go(1, $event)" [aglBind]="ptm('thumbnailNextButton')">
                                        @if (nextThumbnailIconTemplate(); as template) {
                                            <ng-container *ngTemplateOutlet="template" />
                                        } @else if (vertical) {
                                            <svg data-p-icon="chevron-down" [class]="cx('thumbnailNextIcon')" aria-hidden="true" [aglBind]="ptm('thumbnailNextIcon')" />
                                        } @else {
                                            <svg data-p-icon="chevron-right" [class]="cx('thumbnailNextIcon')" aria-hidden="true" [aglBind]="ptm('thumbnailNextIcon')" />
                                        }
                                    </button>
                                }
                            </div>
                        </div>
                    }
                </div>
                @if (footerTemplate(); as template) {
                    <div [class]="cx('footer')" [aglBind]="ptm('footer')"><ng-container *ngTemplateOutlet="template" /></div>
                }
            }
        </ng-template>
        @if (!fullScreen) {
            <div [class]="cn(cx('root'), containerClass)" [style]="containerStyle" [aglBind]="ptm('root')">
                <ng-container *ngTemplateOutlet="gallery" />
            </div>
        } @else if (render()) {
            <div
                #mask
                [class]="cn(cx('mask'), maskClass)"
                role="dialog"
                aria-modal="true"
                [attr.aria-label]="name()"
                aglFocusTrap
                [aglMotion]="shown()"
                [aglMotionAppear]="true"
                aglMotionEnterActiveClass="p-overlay-mask-enter-active"
                aglMotionLeaveActiveClass="p-overlay-mask-leave-active"
                [aglMotionOptions]="computedMaskMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter()"
                (aglMotionOnAfterLeave)="onAfterLeave()"
                [aglBind]="ptm('mask')"
            >
                <div [class]="cn(cx('root'), containerClass)" [style]="containerStyle" [aglMotion]="shown()" [aglMotionAppear]="true" aglMotionName="p-galleria" [aglMotionOptions]="computedMotionOptions()" [aglBind]="ptm('root')">
                    <ng-container *ngTemplateOutlet="gallery" />
                </div>
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [GalleriaStyle, { provide: PARENT_INSTANCE, useExisting: Galleria }],
    host: {
        // Over the page it is the layer that has the name.
        '[attr.role]': "fullScreen ? null : 'region'",
        '(document:keydown.escape)': 'onEscape()'
    },
    hostDirectives: [Bind]
})
export class Galleria extends BaseComponent<GalleriaPassThrough> {
    componentName = 'Galleria';

    _componentStyle = inject(GalleriaStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    /** The element of the gallery, for one that an application puts on the full screen. */
    get element() {
        return this.el;
    }

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Place of the item that is shown, from 0.
     * @defaultValue 0
     * @group Props
     */
    @Input() get activeIndex(): number {
        return this.active();
    }
    set activeIndex(value: number) {
        this.active.set(value);
    }
    /**
     * Whether it lies over the page, while `visible` is set.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) fullScreen: boolean = false;
    /**
     * Id of the component.
     * @group Props
     */
    @Input() id: string | undefined;
    /**
     * The items.
     * @group Props
     */
    @Input() get value(): unknown[] | undefined {
        return this.items();
    }
    set value(value: unknown[] | undefined) {
        this.items.set(value);
    }
    /**
     * How many of the small pictures are seen at once.
     * @defaultValue 3
     * @group Props
     */
    @Input({ transform: numberAttribute }) get numVisible(): number {
        return this.wanted();
    }
    set numVisible(value: number) {
        this.wanted.set(value);
    }
    /**
     * Other numbers of them for smaller screens.
     * @group Props
     */
    @Input() responsiveOptions: GalleriaResponsiveOptions[] | undefined;
    /**
     * Whether there are buttons on the picture for the ones beside it.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showItemNavigators: boolean = false;
    /**
     * Whether there are buttons beside the small pictures.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showThumbnailNavigators: boolean = true;
    /**
     * Whether the buttons on the picture are only seen with the pointer over it, or the focus on one.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showItemNavigatorsOnHover: boolean = false;
    /**
     * Whether a dot shows its picture as soon as the pointer is over it.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) changeItemOnIndicatorHover: boolean = false;
    /**
     * Whether the first item comes after the last.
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
     * Whether it goes on by itself.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoPlay: boolean = false;
    /**
     * Whether it stops doing so once somebody has used it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) shouldStopAutoplayByClick: boolean = true;
    /**
     * How long an item is shown before the next one, in milliseconds.
     * @defaultValue 4000
     * @group Props
     */
    @Input({ transform: numberAttribute }) transitionInterval: number = 4000;
    /**
     * Whether the small pictures are shown.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showThumbnails: boolean = true;
    /**
     * Side of the picture that the small ones are on.
     * @defaultValue bottom
     * @group Props
     */
    @Input() thumbnailsPosition: 'bottom' | 'top' | 'left' | 'right' | undefined = 'bottom';
    /**
     * Height of the small pictures at the left or the right.
     * @defaultValue 300px
     * @group Props
     */
    @Input() verticalThumbnailViewPortHeight: string = '300px';
    /**
     * Whether there is a dot for each item.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showIndicators: boolean = false;
    /**
     * Whether the dots lie on the picture.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showIndicatorsOnItem: boolean = false;
    /**
     * Side of the picture that the dots are on.
     * @defaultValue bottom
     * @group Props
     */
    @Input() indicatorsPosition: 'bottom' | 'top' | 'left' | 'right' | undefined = 'bottom';
    /**
     * Base of the z-index over the page.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Style class of the layer over the page.
     * @group Props
     */
    @Input() maskClass: string | undefined;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() containerClass: string | undefined;
    /**
     * Inline style of the component.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) containerStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Transition as it opens.
     * @deprecated Use `motionOptions` instead.
     * @group Props
     */
    @Input() showTransitionOptions: string = '150ms cubic-bezier(0, 0, 0.2, 1)';
    /**
     * Transition as it closes.
     * @deprecated Use `motionOptions` instead.
     * @group Props
     */
    @Input() hideTransitionOptions: string = '150ms cubic-bezier(0, 0, 0.2, 1)';
    /**
     * Options of the animation.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Options of the animation of the layer over the page.
     * @group Props
     */
    maskMotionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Whether it is shown over the page.
     * @defaultValue false
     * @group Props
     */
    @Input() get visible(): boolean {
        return this.shown();
    }
    set visible(visible: boolean) {
        if (visible === this.shown()) return;
        if (visible && !this.render()) {
            this.opener = this.document.activeElement as HTMLElement | null;
            this.render.set(true);
        }
        if (!visible) this.giveBack();
        this.shown.set(!!visible);
        this.play();
    }
    /**
     * Emits when another item is shown.
     * @param {number} index - Place of the item.
     * @group Emits
     */
    @Output() activeIndexChange: EventEmitter<number> = new EventEmitter<number>();
    /**
     * Emits when it is closed.
     * @param {boolean} visible - Whether it is shown.
     * @group Emits
     */
    @Output() visibleChange: EventEmitter<boolean> = new EventEmitter<boolean>();
    /**
     * Content over the picture.
     * @group Templates
     */
    headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Content under all of it.
     * @group Templates
     */
    footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * A dot.
     * @group Templates
     */
    indicatorTemplate = contentChild<TemplateRef<GalleriaIndicatorTemplateContext>>('indicator', { descendants: false });
    /**
     * Content on the picture, at its foot.
     * @group Templates
     */
    captionTemplate = contentChild<TemplateRef<GalleriaCaptionTemplateContext>>('caption', { descendants: false });
    /**
     * Icon of the button that closes.
     * @group Templates
     */
    closeIconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });
    /**
     * Icon of the button before the small pictures.
     * @group Templates
     */
    previousThumbnailIconTemplate = contentChild<TemplateRef<void>>('previousthumbnailicon', { descendants: false });
    /**
     * Icon of the button after them.
     * @group Templates
     */
    nextThumbnailIconTemplate = contentChild<TemplateRef<void>>('nextthumbnailicon', { descendants: false });
    /**
     * Icon of the button for the item before.
     * @group Templates
     */
    itemPreviousIconTemplate = contentChild<TemplateRef<void>>('itempreviousicon', { descendants: false });
    /**
     * Icon of the button for the next item.
     * @group Templates
     */
    itemNextIconTemplate = contentChild<TemplateRef<void>>('itemnexticon', { descendants: false });
    /**
     * An item.
     * @group Templates
     */
    itemTemplate = contentChild<TemplateRef<GalleriaItemTemplateContext>>('item', { descendants: false });
    /**
     * A small picture.
     * @group Templates
     */
    thumbnailTemplate = contentChild<TemplateRef<GalleriaThumbnailTemplateContext>>('thumbnail', { descendants: false });

    private readonly items = signal<unknown[] | undefined>(undefined);

    private readonly active = signal(0);

    private readonly wanted = signal(3);

    private readonly round = signal(false);

    /** The number of small pictures for a screen of this size. */
    private readonly fitting = signal<number | undefined>(undefined);

    protected readonly current = computed(() => Math.max(0, Math.min(this.active(), (this.items()?.length ?? 0) - 1)));

    protected readonly visibleThumbnails = computed(() => Math.max(1, Math.min(this.fitting() ?? this.wanted(), this.items()?.length ?? 1)));

    /** The first of the small pictures that are seen: the one of the item is in the middle, but at the ends. */
    protected readonly first = computed(() => Math.max(0, Math.min(this.current() - Math.floor(this.visibleThumbnails() / 2), (this.items()?.length ?? 0) - this.visibleThumbnails())));

    protected readonly canGoBack = computed(() => this.round() || this.current() > 0);

    protected readonly canGoOn = computed(() => this.round() || this.current() < (this.items()?.length ?? 0) - 1);

    protected readonly playing = signal(false);

    protected readonly render = signal(false);

    protected readonly shown = signal(false);

    protected readonly name = signal<string | null>(null);

    protected readonly computedMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('motion'), ...this.motionOptions() }));

    protected readonly computedMaskMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('maskMotion'), ...this.maskMotionOptions() }));

    private readonly mask = viewChild<ElementRef<HTMLElement>>('mask');

    private readonly closeButton = viewChild<ElementRef<HTMLElement>>('closeButton');

    private opener: HTMLElement | null = null;

    private touch = { x: 0, y: 0 };

    private timer: ReturnType<typeof setInterval> | undefined;

    private stopWatching: (() => void) | undefined;

    constructor() {
        super();
        // It does not play while the server draws it.
        afterNextRender(() => this.play());
    }

    onInit(): void {
        this.id ||= uuid('pn_id_');
    }

    onChanges({ responsiveOptions, autoPlay, transitionInterval, fullScreen }: SimpleChanges): void {
        if (responsiveOptions && isPlatformBrowser(this.platformId)) {
            this.stopWatching?.();
            this.stopWatching = ɵwatchBreakpoints(this.document.defaultView!, this.responsiveOptions, (option) => this.fitting.set(option?.numVisible));
        }
        if ((autoPlay && !autoPlay.firstChange) || transitionInterval || fullScreen) this.play();
    }

    protected get vertical(): boolean {
        return this.thumbnailsPosition === 'left' || this.thumbnailsPosition === 'right';
    }

    protected transform(): string {
        const moved = (this.first() * 100) / this.visibleThumbnails();

        // The sheet turns the direction round where text goes from right to left.
        return this.vertical ? `translate3d(0, ${-moved}%, 0)` : `translate3d(calc(var(--p-galleria-direction, -1) * ${moved}%), 0, 0)`;
    }

    protected label(name: 'pageLabel' | 'slideNumber', index: number): string | undefined {
        return this.config.translation.aria?.[name]?.replace(/{(page|slideNumber)}/g, String(index + 1));
    }

    private play(): void {
        const { defaultView } = this.document;

        clearInterval(this.timer);
        this.playing.set(false);
        if (!isPlatformBrowser(this.platformId) || !this.autoPlay || (this.fullScreen && !this.shown()) || defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        this.playing.set(true);
        this.timer = setInterval(() => {
            // It waits for those who look at it, or cannot see it. Over the page the pointer and the focus are always in it.
            if (this.document.hidden || (!this.fullScreen && this.el.nativeElement.matches(':hover, :focus-within'))) return;
            this.show(this.current() < this.items()!.length - 1 ? this.current() + 1 : 0);
        }, this.transitionInterval);
    }

    private show(index: number): void {
        if (index === this.current()) return;
        this.active.set(index);
        this.activeIndexChange.emit(index);
    }

    /** What somebody asks for: it stops going on by itself, unless it is to go on. */
    protected choose(index: number): void {
        if (this.shouldStopAutoplayByClick) {
            clearInterval(this.timer);
            this.playing.set(false);
        }
        this.show(index);
    }

    protected go(by: number, event?: Event): void {
        const { length } = this.items() ?? [];

        event?.preventDefault();
        if (by > 0 ? this.canGoOn() : this.canGoBack()) this.choose((this.current() + by + length) % length);
    }

    protected onIndicatorEnter(index: number): void {
        if (this.changeItemOnIndicatorHover) this.choose(index);
    }

    /** From one dot, or small picture, to another. */
    protected onPickerKeyDown(event: KeyboardEvent): void {
        const target = event.target as HTMLElement;
        const [next, previous] = isRTL(target) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
        const last = this.items()!.length - 1;
        const to = { [next]: this.current() + 1, ArrowDown: this.current() + 1, [previous]: this.current() - 1, ArrowUp: this.current() - 1, Home: 0, End: last }[event.key];

        if (to === undefined) return;
        event.preventDefault();
        this.choose(Math.max(0, Math.min(to, last)));

        const buttons = target.parentElement!.parentElement!.querySelectorAll<HTMLElement>(':scope > * > button');

        // The list moves by itself; the browser would scroll it too.
        buttons[this.current()]?.focus({ preventScroll: true });
    }

    protected onTouchStart({ touches: [{ pageX: x, pageY: y }] }: TouchEvent): void {
        this.touch = { x, y };
    }

    protected onTouchEnd({ changedTouches: [{ pageX, pageY }] }: TouchEvent, vertical: boolean): void {
        const across = pageX - this.touch.x;
        const down = pageY - this.touch.y;
        const [along, aside] = vertical ? [down, across] : [across, down];

        if (Math.abs(along) < SWIPE || Math.abs(along) < Math.abs(aside)) return;
        this.go(along < 0 !== (!vertical && isRTL(this.el.nativeElement)) ? 1 : -1);
    }

    protected close(): void {
        this.visible = false;
        this.visibleChange.emit(false);
    }

    protected onEscape(): void {
        const layer = this.mask()?.nativeElement;

        if (layer && this.shown() && ZIndexUtils.get(layer) === ZIndexUtils.getCurrent()) this.close();
    }

    /** The focus goes back to where it was before it opened. */
    private giveBack(): void {
        const layer = this.mask()?.nativeElement;
        const { activeElement, body } = this.document;

        if (!layer || layer.contains(activeElement) || activeElement === body) this.opener?.focus({ preventScroll: true });
    }

    protected onBeforeEnter(): void {
        const layer = this.mask()!.nativeElement;

        this.name.set(this.el.nativeElement.getAttribute('aria-label') ?? this.config.translation.aria?.gallery ?? 'Gallery');
        blockBodyScroll();
        ZIndexUtils.set('modal', layer, this.baseZIndex || this.config.zIndex.modal);
        // A click beside it closes.
        this.renderer.listen(layer, 'click', ({ target }: Event) => {
            if (target === layer) this.close();
        });
        this.closeButton()?.nativeElement.focus({ preventScroll: true });
    }

    protected onAfterLeave(): void {
        if (!this.shown()) this.release();
    }

    private release(): void {
        const layer = this.mask()?.nativeElement;

        if (!this.render()) return;
        if (layer) ZIndexUtils.clear(layer);
        this.render.set(false);
        unblockBodyScroll();
    }

    protected getPTOptions(key: string, index: number) {
        return this.ptm(key, { context: { index, highlighted: index === this.current() } });
    }

    onDestroy(): void {
        clearInterval(this.timer);
        this.stopWatching?.();
        this.release();
    }
}

@NgModule({
    imports: [Galleria, SharedModule],
    exports: [Galleria, SharedModule]
})
export class GalleriaModule {}
