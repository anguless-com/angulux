import { ApplicationRef, ComponentRef, createComponent, DOCUMENT, inject, Injectable, Injector, Type } from '@angular/core';
import { appendChild } from '@anguless/angulux-utils';
import { DynamicDialog } from './dynamicdialog';
import { DynamicDialogConfig } from './dynamicdialog-config';
import { DynamicDialogInjector } from './dynamicdialog-injector';
import { DynamicDialogRef } from './dynamicdialog-ref';

/**
 * Opens a component of the application in a dialog.
 * @group Service
 */
@Injectable()
export class DialogService {
    /** The dialogs that are open. */
    readonly dialogComponentRefMap = new Map<DynamicDialogRef<unknown>, ComponentRef<DynamicDialog>>();

    private readonly appRef = inject(ApplicationRef);

    private readonly injector = inject(Injector);

    private readonly document = inject(DOCUMENT);

    /**
     * Opens the dialog. There is one of a component at a time, unless `duplicate` says otherwise:
     * the answer is null when it is open already.
     * @param {*} componentType - Component for the content.
     * @param {DynamicDialogConfig} config - Options of the dialog.
     * @returns {DynamicDialogRef} Its reference, which closes it and says when it was closed.
     * @group Method
     */
    open<T, DataType = unknown, InputValuesType extends Record<string, unknown> = {}>(componentType: Type<T>, config: DynamicDialogConfig<DataType, InputValuesType>): DynamicDialogRef<T> | null {
        if (!config.duplicate && [...this.dialogComponentRefMap.values()].some(({ instance }) => instance.childComponentType === componentType)) return null;

        const dialogRef = new DynamicDialogRef<T>();
        const componentRef = createComponent(DynamicDialog, {
            environmentInjector: this.appRef.injector,
            elementInjector: new DynamicDialogInjector(
                this.injector,
                new WeakMap<object, unknown>([
                    [DynamicDialogConfig, config],
                    [DynamicDialogRef, dialogRef]
                ])
            )
        });
        const { instance, location } = componentRef;

        instance.childComponentType = componentType;
        instance.inputValues = config.inputValues;
        dialogRef.onClose.subscribe({ complete: () => instance.close() });
        dialogRef.onDestroy.subscribe(() => {
            this.dialogComponentRefMap.delete(dialogRef);
            componentRef.destroy();
        });
        this.dialogComponentRefMap.set(dialogRef, componentRef);
        appendChild(!config.appendTo || config.appendTo === 'body' ? this.document.body : config.appendTo, location.nativeElement);
        this.appRef.attachView(componentRef.hostView);

        return dialogRef;
    }

    /**
     * Returns the dialog of a reference.
     * @param {DynamicDialogRef} ref - Reference that `open` returned.
     * @group Method
     */
    getInstance(ref: DynamicDialogRef<unknown>): DynamicDialog | undefined {
        return this.dialogComponentRefMap.get(ref)?.instance;
    }
}
