import { Observable, Observer, Subject, Subscription } from 'rxjs';

/**
 * What a dialog was closed with. The dialog cannot know the type of it: whoever subscribes says it,
 * as in `ref.onClose.subscribe((order: Order) => …)`.
 * @group Interface
 */
export interface DialogResult extends Observable<unknown> {
    subscribe<Result = unknown>(next?: Partial<Observer<Result>> | ((result: Result) => void) | null): Subscription;
}

/**
 * Reference to a dialog that `DialogService.open` opened. The component in it injects it too.
 * @group Components
 */
export class DynamicDialogRef<ComponentType = unknown> {
    private readonly closed = new Subject<unknown>();

    private readonly destroyed = new Subject<unknown>();

    private readonly dragStarted = new Subject<MouseEvent>();

    private readonly dragEnded = new Subject<MouseEvent>();

    private readonly resizeStarted = new Subject<MouseEvent>();

    private readonly resizeEnded = new Subject<MouseEvent>();

    private readonly maximized = new Subject<{ maximized: boolean }>();

    /**
     * Emits once, when the dialog is closed, with what `close` was given.
     * @group Emits
     */
    readonly onClose: DialogResult = this.closed.asObservable();
    /**
     * Emits when the dialog is off the page.
     * @group Emits
     */
    readonly onDestroy: Observable<unknown> = this.destroyed.asObservable();
    /**
     * Emits when a drag of the dialog begins.
     * @group Emits
     */
    readonly onDragStart: Observable<MouseEvent> = this.dragStarted.asObservable();
    /**
     * Emits when a drag of the dialog ends.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onDragEnd: Observable<MouseEvent> = this.dragEnded.asObservable();
    /**
     * Emits when a user begins to change the size of the dialog.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeInit: Observable<MouseEvent> = this.resizeStarted.asObservable();
    /**
     * Emits when that ends.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onResizeEnd: Observable<MouseEvent> = this.resizeEnded.asObservable();
    /**
     * Emits when the dialog takes the whole screen, and when it does not any more.
     * @param {*} value - Whether it does.
     * @group Emits
     */
    readonly onMaximize: Observable<{ maximized: boolean }> = this.maximized.asObservable();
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
    close(result?: unknown): void {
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

    maximize(value: { maximized: boolean }): void {
        this.maximized.next(value);
    }
}
