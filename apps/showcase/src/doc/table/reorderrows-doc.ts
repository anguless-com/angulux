import { afterNextRender, Component, computed, ElementRef, inject, Injector, signal } from '@angular/core';
import { ButtonModule } from '@anguless/angulux/button';
import { TableModule } from '@anguless/angulux/table';

type Step = { id: string; title: string };

@Component({
    selector: 'agl-table-reorderrows-doc',
    imports: [ButtonModule, TableModule],
    template: `
        <div class="card card-block">
            <div style="width: 100%">
                <agl-table [value]="steps()" dataKey="id" (onRowReorder)="steps.set([...steps()])" [tableStyle]="{ 'min-width': '28rem' }">
                    <ng-template #header>
                        <tr>
                            <th style="width: 3rem"><span class="sr-only">Drag handle</span></th>
                            <th>Step</th>
                            <th style="width: 7rem"><span class="sr-only">Move</span></th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-step let-index="rowIndex">
                        <tr [aglReorderableRow]="index">
                            <td><span class="pi pi-bars cursor-move" aglReorderableRowHandle aria-hidden="true"></span></td>
                            <td>{{ step.title }}</td>
                            <td>
                                <agl-button [attr.data-move]="step.id + ' up'" icon="pi pi-arrow-up" [text]="true" [rounded]="true" severity="secondary" [ariaLabel]="'Move ' + step.title + ' up'" [disabled]="index === 0" (onClick)="move(step, -1)" />
                                <agl-button [attr.data-move]="step.id + ' down'" icon="pi pi-arrow-down" [text]="true" [rounded]="true" severity="secondary" [ariaLabel]="'Move ' + step.title + ' down'" [disabled]="index === steps().length - 1" (onClick)="move(step, 1)" />
                            </td>
                        </tr>
                    </ng-template>
                </agl-table>
                <p class="mt-4">Order: {{ order() }}</p>
            </div>
        </div>
    `
})
export class ReorderRowsDoc {
    private readonly host = inject(ElementRef<HTMLElement>);
    private readonly injector = inject(Injector);

    steps = signal<Step[]>([
        { id: 'plan', title: 'Plan' },
        { id: 'build', title: 'Build' },
        { id: 'test', title: 'Test' },
        { id: 'ship', title: 'Ship' }
    ]);

    order = computed(() => this.steps().map((step) => step.title).join(', '));

    /** Moves a step one place, and keeps focus on its button, or on the other one at the end. */
    move(step: Step, by: -1 | 1) {
        const steps = [...this.steps()];
        const from = steps.indexOf(step);
        const to = from + by;
        [steps[from], steps[to]] = [steps[to], steps[from]];
        this.steps.set(steps);

        afterNextRender(
            () => {
                const button = (direction: string) => this.host.nativeElement.querySelector(`[data-move="${step.id} ${direction}"] button`) as HTMLButtonElement | null;
                const same = button(by < 0 ? 'up' : 'down');
                (same && !same.disabled ? same : button(by < 0 ? 'down' : 'up'))?.focus();
            },
            { injector: this.injector }
        );
    }
}
