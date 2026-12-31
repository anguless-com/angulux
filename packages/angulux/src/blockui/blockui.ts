import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, inject, Input, NgModule, numberAttribute, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { BlockableUI, SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { blockBodyScroll, unblockBodyScroll } from '@anguless/angulux/dom';
import type { BlockUIPassThrough } from '@anguless/angulux/types/blockui';
import { ZIndexUtils } from '@anguless/angulux/utils';
import { BlockUiStyle } from './style/blockuistyle';

/**
 * BlockUI lays a mask over a component, or over the page, while it cannot be used.
 *
 * What is under the mask takes neither the pointer nor the keyboard. Focus goes back to where it
 * was when the mask is gone.
 * @group Components
 */
@Component({
    selector: 'agl-blockUI, agl-blockui, agl-block-ui',
    imports: [NgTemplateOutlet],
    template: `
        <ng-content />
        <ng-container *ngTemplateOutlet="contentTemplate()" />
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [BlockUiStyle, { provide: PARENT_INSTANCE, useExisting: BlockUI }],
    host: {
        '[attr.aria-busy]': 'blocked',
        '[class]': "cn(cx('root'), styleClass)",
        '[style.display]': 'shown() ? "flex" : "none"',
        '(animationend)': 'onAnimationEnd($event)'
    },
    hostDirectives: [Bind]
})
export class BlockUI extends BaseComponent<BlockUIPassThrough> {
    componentName = 'BlockUI';

    _componentStyle = inject(BlockUiStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The component to cover, by the name of its template variable. Without one the page is covered.
     * @group Props
     */
    @Input() target: BlockableUI | null | undefined;
    /**
     * Whether to automatically manage layering.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) autoZIndex: boolean = true;
    /**
     * Base zIndex value to use in layering.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) baseZIndex: number = 0;
    /**
     * Class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether the mask is there.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute })
    get blocked(): boolean {
        return this._blocked();
    }
    set blocked(value: boolean) {
        this._blocked.set(value);

        if (this.ready) {
            this.apply();
        }
    }
    /**
     * What stands on the mask, in its center.
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<void>>('content', { descendants: false });

    private _blocked = signal<boolean>(false);

    /** Whether the mask is drawn: it is, too, while it fades. */
    protected shown = signal<boolean>(false);

    /** The other inputs are there only then. */
    private ready = false;

    /** What the mask lies on, while it cannot be used. */
    private covered: { box: HTMLElement; parts: HTMLElement[]; focused: HTMLElement | null } | undefined;

    /** Puts the style of the covered element back, when the mask is gone. */
    private restore: (() => void) | undefined;

    onAfterViewInit() {
        if (this.target && !this.target.getBlockableElement) {
            throw 'Target of BlockUI must implement BlockableUI interface';
        }

        this.ready = isPlatformBrowser(this.platformId);
        this.ready && this.apply();
    }

    onDestroy() {
        this.uncover();
        this.clear();
    }

    private apply() {
        if (this.blocked) this.cover();
        else if (this.covered) this.leave();
    }

    private cover() {
        const host: HTMLElement = this.el.nativeElement;

        this.phase('enter');

        if (this.covered) {
            return;
        }

        const box = this.target?.getBlockableElement() ?? this.document.body;
        const focused = this.document.activeElement as HTMLElement | null;

        if (!this.shown()) {
            this.target || blockBodyScroll();
            this.autoZIndex && ZIndexUtils.set('modal', host, this.baseZIndex + this.config.zIndex.modal);
        }

        this.shown.set(true);
        box.appendChild(host);

        const parts = ([...box.children] as HTMLElement[]).filter((part) => part !== host && !part.inert);

        this.covered = { box, parts, focused: focused !== this.document.body && box.contains(focused) ? focused : null };
        parts.forEach((part) => (part.inert = true));

        if (this.target) {
            box.setAttribute('aria-busy', 'true');

            if (!this.restore) {
                const { isolation, position } = box.style;

                this.restore = () => Object.assign(box.style, { isolation, position });
                // The mask is above all that is in the target, and not above what the page draws over the target.
                box.style.isolation = 'isolate';
                box.style.position = getComputedStyle(box).position === 'static' ? 'relative' : position;
            }
        }
    }

    /** What was covered can be used again at once, while the mask fades. */
    private leave() {
        this.uncover();
        this.phase('leave');

        // A mask without an animation has no end of one either: reduced motion, or no style.
        if (parseFloat(getComputedStyle(this.el.nativeElement).animationDuration || '0') === 0) {
            this.clear();
        }
    }

    private uncover() {
        const { covered } = this;

        if (covered) {
            this.covered = undefined;
            covered.parts.forEach((part) => (part.inert = false));

            if (this.document.activeElement === this.document.body) {
                covered.focused?.focus({ preventScroll: true });
            }

            if (this.target) {
                covered.box.removeAttribute('aria-busy');
            }
        }
    }

    protected onAnimationEnd(event: AnimationEvent) {
        if (event.target === this.el.nativeElement && !this.blocked) {
            this.clear();
        }
    }

    private clear() {
        if (this.shown()) {
            const host: HTMLElement = this.el.nativeElement;

            this.shown.set(false);
            this.phase();
            ZIndexUtils.clear(host);

            this.restore?.();
            this.restore = undefined;

            if (!this.target) {
                unblockBodyScroll();
                host.remove();
            }
        }
    }

    private phase(name?: 'enter' | 'leave') {
        const { classList } = this.el.nativeElement as HTMLElement;

        classList.toggle('p-overlay-mask', !!name);
        classList.toggle('p-overlay-mask-enter-active', name === 'enter');
        classList.toggle('p-overlay-mask-leave-active', name === 'leave');
    }
}

@NgModule({
    imports: [BlockUI, SharedModule],
    exports: [BlockUI, SharedModule]
})
export class BlockUIModule {}
