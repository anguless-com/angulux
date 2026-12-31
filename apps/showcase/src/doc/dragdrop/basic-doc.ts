import { Component, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { DragDropModule } from '@anguless/angulux/dragdrop';

@Component({
    selector: 'agl-dragdrop-basic-doc',
    imports: [ButtonModule, DragDropModule],
    template: `
        <div class="card">
            @for (list of lists(); track list.name; let index = $index) {
                <div aglDroppable="products" (onDrop)="move(dragged, index)" style="min-width: 14rem; min-height: 8rem; padding: 1rem; border: 1px solid var(--p-content-border-color)">
                    <b>{{ list.name }}</b>
                    @for (product of list.products; track product) {
                        <div aglDraggable="products" (onDragStart)="dragged = product" style="display: flex; align-items: center; justify-content: space-between; cursor: grab">
                            {{ product }}
                            <agl-button [label]="index ? 'Put back' : 'Choose'" [ariaLabel]="(index ? 'Put back ' : 'Choose ') + product" size="small" [text]="true" (onClick)="move(product, index ? 0 : 1)" />
                        </div>
                    }
                </div>
            }
        </div>
    `
})
export class BasicDoc {
    dragged = '';
    lists = signal([
        { name: 'There is', products: ['Chair', 'Desk', 'Lamp'] },
        { name: 'I take', products: [] as string[] }
    ]);

    move(product: string, to: number) {
        this.lists.update((lists) => lists.map(({ name, products }, index) => ({ name, products: [...products.filter((other) => other !== product), ...(index === to ? [product] : [])] })));
    }
}
