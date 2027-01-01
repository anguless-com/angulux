import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, contentChild, ElementRef, EventEmitter, inject, input, Input, NgModule, Output, signal, TemplateRef, viewChild, ViewEncapsulation } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { MotionOptions } from '@anguless/angulux-motion';
import { appendChild } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { blockBodyScroll, unblockBodyScroll, ɵstyleOf } from '@anguless/angulux/dom';
import { FocusTrap } from '@anguless/angulux/focustrap';
import { EyeIcon } from '@anguless/angulux/icons/eye';
import { RefreshIcon } from '@anguless/angulux/icons/refresh';
import { SearchMinusIcon } from '@anguless/angulux/icons/searchminus';
import { SearchPlusIcon } from '@anguless/angulux/icons/searchplus';
import { TimesIcon } from '@anguless/angulux/icons/times';
import { UndoIcon } from '@anguless/angulux/icons/undo';
import { MotionModule } from '@anguless/angulux/motion';
import type { ImageImageTemplateContext, ImagePassThrough, ImagePreviewTemplateContext } from '@anguless/angulux/types/image';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { ImageStyle } from './style/imagestyle';

/** Sizes that the image in the layer can have, in hundredths of its own. */
const ZOOM = { min: 50, max: 150, step: 10 };

/**
 * Image draws an image, and with `preview` opens it over the page, where it can be turned and
 * made larger. For several images see Galleria.
 * @group Components
 */
@Component({
    selector: 'agl-image',
    imports: [NgTemplateOutlet, Bind, EyeIcon, FocusTrap, MotionModule, RefreshIcon, SearchMinusIcon, SearchPlusIcon, TimesIcon, UndoIcon],
    template: `
        @if (imageTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: { errorCallback: imageError }" />
        } @else {
            <img
                [attr.src]="src"
                [attr.srcset]="srcSet"
                [attr.sizes]="sizes"
                [attr.alt]="alt"
                [attr.width]="width"
                [attr.height]="height"
                [attr.loading]="loading"
                [style]="imageStyle"
                [class]="imageClass"
                (error)="imageError($event)"
                [aglBind]="ptm('image')"
            />
        }

        @if (preview) {
            <button #previewButton type="button" [attr.aria-label]="previewLabel" aria-haspopup="dialog" [class]="cx('previewMask')" (click)="openPreview()" [aglBind]="ptm('previewMask')">
                @if (indicatorTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template" />
                } @else {
                    <svg data-p-icon="eye" [class]="cx('previewIcon')" [aglBind]="ptm('previewIcon')" />
                }
            </button>
        }
        @if (render()) {
            <div
                #mask
                [class]="cx('mask')"
                role="dialog"
                aria-modal="true"
                [attr.aria-label]="alt || previewLabel"
                aglFocusTrap
                [aglBind]="ptm('mask')"
                [aglMotion]="visible()"
                [aglMotionAppear]="true"
                aglMotionEnterActiveClass="p-overlay-mask-enter-active"
                aglMotionLeaveActiveClass="p-overlay-mask-leave-active"
                [aglMotionOptions]="computedMaskMotionOptions()"
                (aglMotionOnBeforeEnter)="onBeforeEnter()"
                (aglMotionOnAfterLeave)="onAfterLeave()"
            >
                <div [class]="cx('toolbar')" [aglBind]="ptm('toolbar')">
                    <button [class]="cx('rotateRightButton')" (click)="turn(90)" type="button" [attr.aria-label]="label('rotateRight')" [aglBind]="ptm('rotateRightButton')">
                        @if (rotateRightIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="refresh" />
                        }
                    </button>
                    <button [class]="cx('rotateLeftButton')" (click)="turn(-90)" type="button" [attr.aria-label]="label('rotateLeft')" [aglBind]="ptm('rotateLeftButton')">
                        @if (rotateLeftIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="undo" />
                        }
                    </button>
                    <button [class]="cx('zoomOutButton')" (click)="zoom(-1)" type="button" [attr.aria-disabled]="isZoomOutDisabled || null" [attr.aria-label]="label('zoomOut')" [aglBind]="ptm('zoomOutButton')">
                        @if (zoomOutIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="search-minus" />
                        }
                    </button>
                    <button [class]="cx('zoomInButton')" (click)="zoom(1)" type="button" [attr.aria-disabled]="isZoomInDisabled || null" [attr.aria-label]="label('zoomIn')" [aglBind]="ptm('zoomInButton')">
                        @if (zoomInIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="search-plus" />
                        }
                    </button>
                    <button #closeButton [class]="cx('closeButton')" type="button" (click)="closePreview()" [attr.aria-label]="label('close')" [aglBind]="ptm('closeButton')">
                        @if (closeIconTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template" />
                        } @else {
                            <svg data-p-icon="times" />
                        }
                    </button>
                </div>
                <agl-motion [visible]="visible()" name="p-image-original" [appear]="true" [options]="computedMotionOptions()">
                    @if (previewTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template; context: { class: cx('original'), style: previewStyle(), previewCallback: keepOpen }" />
                    } @else {
                        <img [attr.src]="previewImageSrc || src" [attr.srcset]="previewImageSrcSet" [attr.sizes]="previewImageSizes" [attr.alt]="alt" [class]="cx('original')" [style]="previewStyle()" [aglBind]="ptm('original')" />
                    }
                </agl-motion>
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ImageStyle, { provide: PARENT_INSTANCE, useExisting: Image }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        '(document:keydown.escape)': 'onEscape()'
    },
    hostDirectives: [Bind]
})
export class Image extends BaseComponent<ImagePassThrough> {
    componentName = 'Image';

    _componentStyle = inject(ImageStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Style class of the image.
     * @group Props
     */
    @Input() imageClass: string | undefined;
    /**
     * Inline style of the image.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) imageStyle: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Address of the image.
     * @group Props
     */
    @Input() src: string | SafeUrl | undefined;
    /**
     * `srcset` of the image.
     * @group Props
     */
    @Input() srcSet: string | SafeUrl | undefined;
    /**
     * `sizes` of the image.
     * @group Props
     */
    @Input() sizes: string | undefined;
    /**
     * Address of the image that is opened, where it is another one.
     * @group Props
     */
    @Input() previewImageSrc: string | SafeUrl | undefined;
    /**
     * `srcset` of the image that is opened.
     * @group Props
     */
    @Input() previewImageSrcSet: string | SafeUrl | undefined;
    /**
     * `sizes` of the image that is opened.
     * @group Props
     */
    @Input() previewImageSizes: string | undefined;
    /**
     * What the image shows, in words.
     * @group Props
     */
    @Input() alt: string | undefined;
    /**
     * Width of the image.
     * @group Props
     */
    @Input() width: string | undefined;
    /**
     * Height of the image.
     * @group Props
     */
    @Input() height: string | undefined;
    /**
     * When the browser loads the image.
     * @group Props
     */
    @Input() loading: 'lazy' | 'eager' | undefined;
    /**
     * Whether the image can be opened over the page.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) preview: boolean = false;
    /**
     * Element that the layer is appended to.
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<unknown> | string | null | undefined>(undefined);
    /**
     * Options of the animation of the layer.
     * @group Props
     */
    maskMotionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Options of the animation of the image in it.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);
    /**
     * Emits when the image is opened.
     * @group Emits
     */
    @Output() onShow: EventEmitter<unknown> = new EventEmitter<unknown>();
    /**
     * Emits when it is closed.
     * @group Emits
     */
    @Output() onHide: EventEmitter<unknown> = new EventEmitter<unknown>();
    /**
     * Emits when the image cannot be loaded.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    @Output() onImageError: EventEmitter<Event> = new EventEmitter<Event>();
    /**
     * What lies on the image and says that it can be opened.
     * @group Templates
     */
    indicatorTemplate = contentChild<TemplateRef<void>>('indicator', { descendants: false });
    /**
     * Icon of the button that turns the image to the right.
     * @group Templates
     */
    rotateRightIconTemplate = contentChild<TemplateRef<void>>('rotaterighticon', { descendants: false });
    /**
     * Icon of the button that turns the image to the left.
     * @group Templates
     */
    rotateLeftIconTemplate = contentChild<TemplateRef<void>>('rotatelefticon', { descendants: false });
    /**
     * Icon of the button that makes the image smaller.
     * @group Templates
     */
    zoomOutIconTemplate = contentChild<TemplateRef<void>>('zoomouticon', { descendants: false });
    /**
     * Icon of the button that makes the image larger.
     * @group Templates
     */
    zoomInIconTemplate = contentChild<TemplateRef<void>>('zoominicon', { descendants: false });
    /**
     * Icon of the button that closes.
     * @group Templates
     */
    closeIconTemplate = contentChild<TemplateRef<void>>('closeicon', { descendants: false });
    /**
     * The image that is opened.
     * @group Templates
     */
    previewTemplate = contentChild<TemplateRef<ImagePreviewTemplateContext>>('preview', { descendants: false });
    /**
     * The image.
     * @group Templates
     */
    imageTemplate = contentChild<TemplateRef<ImageImageTemplateContext>>('image', { descendants: false });

    private readonly mask = viewChild<ElementRef<HTMLElement>>('mask');

    private readonly previewButton = viewChild<ElementRef<HTMLElement>>('previewButton');

    private readonly closeButton = viewChild<ElementRef<HTMLElement>>('closeButton');

    protected readonly render = signal(false);

    protected readonly visible = signal(false);

    private readonly angle = signal(0);

    private readonly scale = signal(100);

    protected readonly previewStyle = computed(() => ({ transform: `rotate(${this.angle()}deg) scale(${this.scale() / 100})` }));

    protected readonly computedMaskMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('maskMotion'), ...this.maskMotionOptions() }));

    protected readonly computedMotionOptions = computed<MotionOptions>(() => ({ ...this.ptm('motion'), ...this.motionOptions() }));

    get isZoomOutDisabled(): boolean {
        return this.scale() <= ZOOM.min;
    }

    get isZoomInDisabled(): boolean {
        return this.scale() >= ZOOM.max;
    }

    protected get previewLabel(): string | undefined {
        return [this.label('zoomImage'), this.alt].filter(Boolean).join(': ') || undefined;
    }

    protected label(name: 'close' | 'rotateLeft' | 'rotateRight' | 'zoomImage' | 'zoomIn' | 'zoomOut'): string | undefined {
        return this.config.translation.aria?.[name];
    }

    /**
     * Opens the image over the page.
     * @group Method
     */
    openPreview(): void {
        if (!this.preview || this.visible()) return;
        if (!this.render()) blockBodyScroll();
        this.angle.set(0);
        this.scale.set(100);
        this.render.set(true);
        this.visible.set(true);
    }

    /**
     * Closes it.
     * @group Method
     */
    closePreview(): void {
        const layer = this.mask()?.nativeElement;

        this.visible.set(false);
        if (!layer || layer.contains(this.document.activeElement) || this.document.activeElement === this.document.body) this.previewButton()?.nativeElement.focus({ preventScroll: true });
    }

    protected onBeforeEnter(): void {
        const layer = this.mask()!.nativeElement;
        const parent = this.appendTo() || this.config.overlayAppendTo();

        layer.setAttribute(this.$attrSelector, '');
        // A click beside the image and the buttons closes.
        this.renderer.listen(layer, 'click', ({ target }: Event) => {
            if (target === layer || (target as Element).localName === 'agl-motion') this.closePreview();
        });
        if (parent && parent !== 'self') appendChild(parent === 'body' ? this.document.body : parent, layer);
        ZIndexUtils.set('modal', layer, this.config.zIndex.modal);
        this.closeButton()?.nativeElement.focus({ preventScroll: true });
        this.onShow.emit({});
    }

    protected onAfterLeave(): void {
        if (this.visible()) return;
        this.release();
        this.onHide.emit({});
    }

    private release(): void {
        const layer = this.mask()?.nativeElement;

        if (!this.render()) return;
        if (layer) ZIndexUtils.clear(layer);
        layer?.remove();
        this.render.set(false);
        unblockBodyScroll();
    }

    protected onEscape(): void {
        const layer = this.mask()?.nativeElement;

        if (layer && this.visible() && ZIndexUtils.get(layer) === ZIndexUtils.getCurrent()) this.closePreview();
    }

    protected turn(by: number): void {
        this.angle.update((angle) => angle + by);
    }

    protected zoom(steps: number): void {
        this.scale.update((scale) => Math.min(ZOOM.max, Math.max(ZOOM.min, scale + steps * ZOOM.step)));
    }

    protected readonly imageError = (event: Event) => this.onImageError.emit(event);

    /** Only for templates written when a click on the image closed it unless this was called. */
    protected readonly keepOpen = () => {};

    onDestroy(): void {
        this.release();
    }
}

@NgModule({
    imports: [Image, SharedModule],
    exports: [Image, SharedModule]
})
export class ImageModule {}
