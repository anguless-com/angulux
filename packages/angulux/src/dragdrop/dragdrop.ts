import { booleanAttribute, Directive, ElementRef, EventEmitter, inject, Input, NgModule, Output } from '@angular/core';

/** What a drag carries for the drop, which a field that text is dropped into does not take. */
const TYPE = 'application/x-angulux-scope';

/** Scope of the drag that is under way on this page: the browser tells it only to the drop. */
let dragged: string | null = null;

/**
 * The element can be dragged with a mouse, and with a long press on most phones, onto an
 * `aglDroppable` with the same scope. Dragging is not for everybody: give the same action a button
 * or a menu too.
 * @group Components
 */
@Directive({
    selector: '[aglDraggable]',
    host: {
        '[attr.draggable]': '!aglDraggableDisabled || null',
        '(mousedown)': 'pressed = $event.target',
        '(dragstart)': 'dragStart($event)',
        '(drag)': 'onDrag.emit($event)',
        '(dragend)': 'dragEnd($event)'
    }
})
export class Draggable {
    /**
     * Name that says where the element can be dropped.
     * @group Props
     */
    @Input('aglDraggable') scope: string | undefined;
    /**
     * What the drop may do, as the browser shows it at the pointer.
     * @group Props
     */
    @Input() dragEffect: 'none' | 'copy' | 'copyLink' | 'copyMove' | 'link' | 'linkMove' | 'move' | 'all' | 'uninitialized' | undefined;
    /**
     * Selector of the part of the element that it is dragged by.
     * @group Props
     */
    @Input() dragHandle: string | undefined;
    /**
     * Whether the element stays where it is.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) aglDraggableDisabled: boolean = false;
    /**
     * Emits when the drag begins.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDragStart: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();
    /**
     * Emits when the drag ends, on something or not.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDragEnd: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();
    /**
     * Emits all the time while the element is dragged.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDrag: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();

    private readonly element: HTMLElement = inject(ElementRef).nativeElement;

    protected pressed: EventTarget | null = null;

    protected dragStart(event: DragEvent): void {
        const from = event.target instanceof Element ? event.target : (event.target as Node).parentElement;

        // Another element that can be dragged, which stands in this one, has answered it.
        if (this.aglDraggableDisabled || from?.closest('[draggable=true]') !== this.element) return;
        if (this.dragHandle && !(this.pressed instanceof Element && this.pressed.closest(this.dragHandle))) {
            event.preventDefault();

            return;
        }

        dragged = this.scope ?? '';
        if (event.dataTransfer) {
            if (this.dragEffect) event.dataTransfer.effectAllowed = this.dragEffect;
            event.dataTransfer.setData(TYPE, dragged);
        }
        this.onDragStart.emit(event);
    }

    protected dragEnd(event: DragEvent): void {
        dragged = null;
        this.onDragEnd.emit(event);
    }
}

/**
 * What is dragged can be dropped on the element, when it has the same scope.
 * @group Components
 */
@Directive({
    selector: '[aglDroppable]',
    host: {
        '[class.p-draggable-enter]': 'depth > 0',
        '(dragenter)': 'dragEnter($event)',
        '(dragover)': 'dragOver($event)',
        '(dragleave)': 'dragLeave($event)',
        '(drop)': 'drop($event)'
    }
})
export class Droppable {
    /**
     * Scope, or scopes, of what can be dropped here.
     * @group Props
     */
    @Input('aglDroppable') scope: string | string[] | undefined;
    /**
     * Whether nothing can be dropped here.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) aglDroppableDisabled: boolean = false;
    /**
     * What the drop does, as the browser shows it at the pointer.
     * @group Props
     */
    @Input() dropEffect: 'none' | 'copy' | 'link' | 'move' | undefined;
    /**
     * Emits when something that can be dropped here comes over the element.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDragEnter: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();
    /**
     * Emits when it goes away again.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDragLeave: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();
    /**
     * Emits when it is dropped.
     * @param {DragEvent} event - Drag event.
     * @group Emits
     */
    @Output() onDrop: EventEmitter<DragEvent> = new EventEmitter<DragEvent>();

    /** How many elements, this one and what is in it, the pointer has come over and not left. */
    protected depth = 0;

    /** From another window only the drop itself says the scope. */
    private takes(event: DragEvent, scope: string | null | undefined = dragged): boolean {
        if (this.aglDroppableDisabled || !event.dataTransfer?.types.includes(TYPE)) return false;

        return scope === null || [this.scope ?? ''].flat().includes(scope ?? '');
    }

    protected dragEnter(event: DragEvent): void {
        if (!this.takes(event)) return;
        event.preventDefault();
        if (++this.depth === 1) this.onDragEnter.emit(event);
    }

    protected dragOver(event: DragEvent): void {
        if (!this.takes(event)) return;
        event.preventDefault();
        if (this.dropEffect) event.dataTransfer!.dropEffect = this.dropEffect;
    }

    protected dragLeave(event: DragEvent): void {
        if (this.depth && !--this.depth) this.onDragLeave.emit(event);
    }

    protected drop(event: DragEvent): void {
        this.depth = 0;
        if (!this.takes(event, event.dataTransfer?.getData(TYPE))) return;
        event.preventDefault();
        this.onDrop.emit(event);
    }
}

@NgModule({
    imports: [Draggable, Droppable],
    exports: [Draggable, Droppable]
})
export class DragDropModule {}
