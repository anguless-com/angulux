import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChild, inject, Input, NgModule, numberAttribute, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import type { ImageComparePassThrough } from '@anguless/angulux/types/imagecompare';
import { ImageCompareStyle } from './style/imagecomparestyle';

/**
 * ImageCompare lays one image over another and shows as much of it as its handle says. The handle
 * is a slider: the arrow keys move it too.
 * @group Components
 */
@Component({
    selector: 'agl-imageCompare, agl-imagecompare, agl-image-compare',
    imports: [NgTemplateOutlet, BindModule],
    template: `
        <ng-container *ngTemplateOutlet="leftTemplate() ?? null" />
        <ng-container *ngTemplateOutlet="rightTemplate() ?? null" />

        <input
            type="range"
            min="0"
            max="100"
            [value]="shown()"
            [disabled]="disabled"
            [attr.tabindex]="tabindex"
            [attr.aria-labelledby]="ariaLabelledby"
            [attr.aria-label]="ariaLabel"
            [attr.aria-valuetext]="shown() + '%'"
            (input)="onSlide($event)"
            [class]="cx('slider')"
            [aglBind]="ptm('slider')"
        />
    `,
    host: {
        '[class]': "cx('root')",
        '[style.--p-imagecompare-scope-x]': "shown() + '%'"
    },
    hostDirectives: [Bind],
    encapsulation: ViewEncapsulation.None,
    providers: [ImageCompareStyle, { provide: PARENT_INSTANCE, useExisting: ImageCompare }]
})
export class ImageCompare extends BaseComponent<ImageComparePassThrough> {
    componentName = 'ImageCompare';

    _componentStyle = inject(ImageCompareStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Place of the handle in the order of Tab.
     * @group Props
     */
    @Input({ transform: numberAttribute }) tabindex: number | undefined;
    /**
     * Id of the element that names the handle.
     * @group Props
     */
    @Input() ariaLabelledby: string | undefined;
    /**
     * What the handle is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Whether the handle stays where it is.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) disabled: boolean = false;
    /**
     * The image underneath.
     * @group Templates
     */
    leftTemplate = contentChild<TemplateRef<void>>('left', { descendants: false });
    /**
     * The image on top, which is shown from its start to the handle.
     * @group Templates
     */
    rightTemplate = contentChild<TemplateRef<void>>('right', { descendants: false });

    protected shown = signal(50);

    protected onSlide(event: Event) {
        this.shown.set(+(event.target as HTMLInputElement).value);
    }
}

@NgModule({
    imports: [ImageCompare, SharedModule],
    exports: [ImageCompare, SharedModule]
})
export class ImageCompareModule {}
