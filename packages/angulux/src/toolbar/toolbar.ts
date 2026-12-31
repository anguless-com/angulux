import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, inject, Input, NgModule, TemplateRef, ViewEncapsulation } from '@angular/core';
import { BlockableUI, SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind, BindModule } from '@anguless/angulux/bind';
import type { ToolbarPassThrough } from '@anguless/angulux/types/toolbar';
import { ToolbarStyle } from './style/toolbarstyle';

/**
 * Toolbar holds the buttons, the fields and the words that belong to one piece of work, at its
 * start, in its center and at its end.
 * @group Components
 */
@Component({
    selector: 'agl-toolbar',
    imports: [NgTemplateOutlet, BindModule],
    template: `
        <ng-content />
        @if (startTemplate(); as template) {
            <div [class]="cx('start')" [aglBind]="ptm('start')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
        @if (centerTemplate(); as template) {
            <div [class]="cx('center')" [aglBind]="ptm('center')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
        @if (endTemplate(); as template) {
            <div [class]="cx('end')" [aglBind]="ptm('end')">
                <ng-container *ngTemplateOutlet="template" />
            </div>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ToolbarStyle, { provide: PARENT_INSTANCE, useExisting: Toolbar }],
    host: {
        '[class]': "cn(cx('root'), styleClass)",
        role: 'toolbar',
        '[attr.aria-labelledby]': 'ariaLabelledBy'
    },
    hostDirectives: [Bind]
})
export class Toolbar extends BaseComponent<ToolbarPassThrough> implements BlockableUI {
    componentName = 'Toolbar';

    _componentStyle = inject(ToolbarStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Style class of the component.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Id of the element that names the toolbar. An `aria-label` on the toolbar itself names it too.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * What stands at the start.
     * @group Templates
     */
    startTemplate = contentChild<TemplateRef<void>>('start', { descendants: false });
    /**
     * What stands at the end.
     * @group Templates
     */
    endTemplate = contentChild<TemplateRef<void>>('end', { descendants: false });
    /**
     * What stands in the center.
     * @group Templates
     */
    centerTemplate = contentChild<TemplateRef<void>>('center', { descendants: false });

    getBlockableElement(): HTMLElement {
        return this.el.nativeElement;
    }
}

@NgModule({
    imports: [Toolbar, SharedModule, BindModule],
    exports: [Toolbar, SharedModule, BindModule]
})
export class ToolbarModule {}
