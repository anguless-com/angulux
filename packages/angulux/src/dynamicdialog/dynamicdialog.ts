import { NgComponentOutlet } from '@angular/common';
import { AfterViewInit, Component, inject, NgModule, signal, Type, viewChild, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Dialog } from '@anguless/angulux/dialog';
import { ɵstyleOf } from '@anguless/angulux/dom';
import type { DialogPassThrough } from '@anguless/angulux/types/dialog';
import { DynamicDialogConfig } from './dynamicdialog-config';
import { DynamicDialogRef } from './dynamicdialog-ref';
import { DynamicDialogStyle } from './style/dynamicdialogstyle';

/**
 * The dialog that `DialogService.open` puts on the page. An application does not write it itself.
 * @group Components
 */
@Component({
    selector: 'agl-dynamicDialog, agl-dynamicdialog, agl-dynamic-dialog',
    imports: [NgComponentOutlet, Dialog],
    template: `
        <agl-dialog
            [visible]="visible()"
            [header]="ddconfig.header"
            [draggable]="ddconfig.draggable !== false"
            [resizable]="ddconfig.resizable !== false"
            [contentStyle]="ddconfig.contentStyle"
            [modal]="ddconfig.modal !== false"
            [closeOnEscape]="ddconfig.closeOnEscape !== false"
            [dismissableMask]="!!ddconfig.dismissableMask"
            [rtl]="!!ddconfig.rtl"
            [closable]="!!ddconfig.closable"
            [breakpoints]="ddconfig.breakpoints"
            [styleClass]="ddconfig.styleClass"
            [maskStyleClass]="ddconfig.maskStyleClass"
            [showHeader]="ddconfig.showHeader !== false"
            [autoZIndex]="ddconfig.autoZIndex !== false"
            [baseZIndex]="ddconfig.baseZIndex ?? 0"
            [minX]="ddconfig.minX ?? 0"
            [minY]="ddconfig.minY ?? 0"
            [focusOnShow]="ddconfig.focusOnShow !== false"
            [initialFocus]="ddconfig.initialFocus"
            [maximizable]="!!ddconfig.maximizable"
            [keepInViewport]="ddconfig.keepInViewport !== false"
            [focusTrap]="ddconfig.focusTrap !== false"
            [closeAriaLabel]="ddconfig.closeAriaLabel"
            [minimizeIcon]="ddconfig.minimizeIcon"
            [maximizeIcon]="ddconfig.maximizeIcon"
            [style]="style"
            [position]="ddconfig.position ?? 'center'"
            (onHide)="dialogRef.destroy()"
            (onMaximize)="dialogRef.maximize($event)"
            (onResizeInit)="dialogRef.resizeInit($event)"
            (onResizeEnd)="dialogRef.resizeEnd($event)"
            (onDragEnd)="dialogRef.dragEnd($event)"
            (visibleChange)="onVisibleChange($event)"
            [pt]="ddconfig.pt"
            appendTo="self"
            hostName="DynamicDialog"
            [unstyled]="ddconfig.unstyled || $unstyled()"
        >
            @if (ddconfig.templates?.header; as part) {
                <ng-template #header><ng-container *ngComponentOutlet="part" /></ng-template>
            }
            @if (ddconfig.templates?.footer; as part) {
                <ng-template #footer><ng-container *ngComponentOutlet="part" /></ng-template>
            } @else if (ddconfig.footer) {
                <ng-template #footer>{{ ddconfig.footer }}</ng-template>
            }
            @if (ddconfig.templates?.closeicon; as part) {
                <ng-template #closeicon><ng-container *ngComponentOutlet="part" /></ng-template>
            }
            @if (ddconfig.templates?.maximizeicon; as part) {
                <ng-template #maximizeicon><ng-container *ngComponentOutlet="part" /></ng-template>
            }
            @if (ddconfig.templates?.minimizeicon; as part) {
                <ng-template #minimizeicon><ng-container *ngComponentOutlet="part" /></ng-template>
            }
            <ng-template #child="ngComponentOutlet" [ngComponentOutlet]="ddconfig.templates?.content ?? childComponentType" [ngComponentOutletInputs]="ddconfig.templates?.content ? undefined : inputValues" />
        </agl-dialog>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [DynamicDialogStyle, { provide: PARENT_INSTANCE, useExisting: DynamicDialog }],
    hostDirectives: [Bind]
})
export class DynamicDialog extends BaseComponent<DialogPassThrough> implements AfterViewInit {
    componentName = 'Dialog';

    _componentStyle = inject(DynamicDialogStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    readonly ddconfig = inject(DynamicDialogConfig);

    protected readonly dialogRef = inject(DynamicDialogRef);

    /** The component in the dialog. */
    childComponentType: Type<unknown> | null = null;

    /** Its inputs. */
    inputValues: Record<string, unknown> | undefined;

    protected readonly visible = signal(true);

    private readonly child = viewChild.required<NgComponentOutlet<unknown>>('child');

    /** What the component in the dialog was given, `data` of the configuration. */
    get data() {
        return this.ddconfig.data;
    }

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    onAfterViewInit(): void {
        const { componentInstance } = this.child();

        if (componentInstance) this.dialogRef.onChildComponentLoaded.next(componentInstance);
    }

    protected get style(): { [name: string]: unknown } {
        const { style, width, height } = this.ddconfig;

        return { ...ɵstyleOf(style), ...(width && { width }), ...(height && { height }) };
    }

    /** Closed by a user. */
    protected onVisibleChange(visible: boolean): void {
        if (!visible) this.dialogRef.close();
    }

    close(): void {
        this.visible.set(false);
    }
}

@NgModule({
    imports: [DynamicDialog, SharedModule],
    exports: [DynamicDialog, SharedModule]
})
export class DynamicDialogModule {}
