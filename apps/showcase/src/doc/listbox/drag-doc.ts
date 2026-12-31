import { Component, signal } from '@angular/core';
import { ListboxModule } from '@anguless/angulux/listbox';

@Component({
    selector: 'agl-listbox-drag-doc',
    imports: [ListboxModule],
    template: `
        <div class="card" style="align-items: flex-start">
            <agl-listbox ariaLabel="To do" [options]="todo()" [dragdrop]="true" dropScope="work" emptyMessage="Nothing to do" (onDrop)="$event.container === $event.previousContainer || done.set($event.previousValue); todo.set($event.value)">
                <ng-template #header>To do</ng-template>
            </agl-listbox>
            <agl-listbox ariaLabel="Done" [options]="done()" [dragdrop]="true" dropScope="work" emptyMessage="Nothing done yet" (onDrop)="$event.container === $event.previousContainer || todo.set($event.previousValue); done.set($event.value)">
                <ng-template #header>Done</ng-template>
            </agl-listbox>
        </div>
    `
})
export class DragDoc {
    todo = signal(['Write the invoice', 'Call the printer', 'Book the room']);
    done = signal(['Order the paper']);
}
