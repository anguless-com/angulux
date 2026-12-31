import { Observable, Subject } from 'rxjs';

/**
 * Reference to a dialog that `DialogService.open` opened. The component in it injects it too.
 * @group Components
 */
export class DynamicDialogRef<ComponentType = any> {
    private readonly closed = new Subject<any>();

    private readonly destroyed = new Subject<any>();

    private readonly dragStarted = new Subject<any>();

    private readonly dragEnded = new Subject<any>();

    private readonly resizeStarted = new Subject<any>();

    private readonly resizeEnded = new Subject<any>();

    private readonly maximized = new Subject<any>();

    /**
     * Emits once, when the dialog is closed, with what `close` was given.
     * @group Emits
     */
    readonly onClose: Observable<any> = this.closed.asObservable();
    /**
     * Emits when the dialog is off the page.
     * @group Emits
     */
    readonly onDestroy: Observable<any> = this.destroyed.asObservable();
    /**
     * Emits when a drag of the dialog begins.
     * @group Emits
     */
    readonly onDragStart: Observable<any> = this.dragStarted.asObservable();
    /**
     * Emits when a drag of the dialog ends.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onDragEnd: Observable<any> = this.dragEnded.asObservable();
    /**
     * Emits when a user begins to change the size of the dialog.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeInit: Observable<any> = this.resizeStarted.asObservable();
    /**
     * Emits when that ends.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeEnd: Observable<any> = this.resizeEnded.asObservable();
    /**
     * Emits when the dialog takes the whole screen, and when it does not any more.
     * @param {*} value - Size of the dialog.
     * @group Emits
     */
    readonly onMaximize: Observable<any> = this.maximized.asObservable();
    /**
     * Emits the component in the dialog, once it is there.
     * @param {*} value - The component.
     * @group Emits
     */
    readonly onChildComponentLoaded = new Subject<ComponentType>();

    /**
     * Closes the dialog.
     * @param {*} result - What `onClose` emits.
     * @group Method
     */
    close(result?: any): void {
        this.closed.next(result);
        this.closed.complete();
    }

    /**
     * Takes the dialog off the page at once.
     * @group Method
     */
    destroy(): void {
        this.destroyed.next(null);
        this.destroyed.complete();
    }

    dragStart(event: MouseEvent): void {
        this.dragStarted.next(event);
    }

    dragEnd(event: MouseEvent): void {
        this.dragEnded.next(event);
    }

    resizeInit(event: MouseEvent): void {
        this.resizeStarted.next(event);
    }

    resizeEnd(event: MouseEvent): void {
        this.resizeEnded.next(event);
    }

    maximize(value: any): void {
        this.maximized.next(value);
    }
}
