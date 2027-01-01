import { JsonPipe } from '@angular/common';
import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@anguless/angulux/button';
import { DialogModule } from '@anguless/angulux/dialog';
import { ListboxModule } from '@anguless/angulux/listbox';
import { OrderListModule } from '@anguless/angulux/orderlist';
import { PickListModule } from '@anguless/angulux/picklist';

interface City {
    name: string;
    off?: boolean;
}

const cities = (...names: string[]): City[] => names.map((name) => ({ name }));

/**
 * The lists that something is chosen, ordered and moved in, the way applications write them.
 * e2e/invariants-lists.spec.ts uses them the way a person does: with a mouse, a finger and the keyboard. `#model` says
 * what is where.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts). `?dir=rtl` turns the page round.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [ButtonModule, DialogModule, FormsModule, JsonPipe, ListboxModule, OrderListModule, PickListModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
            max-width: 960px;
            min-height: 2400px;
            align-content: start;
            padding: 20px;
            background: var(--p-content-background);
            color: var(--p-text-color);
            font:
                14px/1.5 system-ui,
                sans-serif;
        }
        main h1,
        main pre {
            margin: 0;
        }
        main h1 {
            font-size: 20px;
        }
        main pre {
            white-space: pre-wrap;
        }
        main .sides {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            gap: 24px;
            align-items: start;
        }
        main .sides > * {
            min-width: 0;
        }
        @media (max-width: 600px) {
            main {
                padding: 12px;
            }
        }
    `,
    template: `
        <main [attr.dir]="dir">
            <h1>Lists</h1>
            <div class="sides">
                <agl-listbox id="city" ariaLabel="City" [(ngModel)]="city" [options]="many" optionLabel="name" optionDisabled="off" [checkmark]="true" />
                <agl-listbox id="days" ariaLabel="Days" [(ngModel)]="days" [options]="week" [multiple]="true" [checkbox]="true" [filter]="true" filterPlaceHolder="Search days" />
                <agl-listbox id="offices" ariaLabel="Office" [(ngModel)]="office" [options]="countries" [group]="true" optionLabel="name" optionGroupLabel="name" optionGroupChildren="cities" [striped]="true" />
                <agl-listbox id="numbers" ariaLabel="Number" [options]="numbers()" [virtualScroll]="true" [virtualScrollItemSize]="36" [dragdrop]="true" scrollHeight="216px" (onDrop)="numbers.set($event.value)" />
            </div>
            <div class="sides">
                <agl-listbox id="todo" ariaLabel="To do" [options]="todo()" [dragdrop]="true" dropScope="work" (onDrop)="$event.container === $event.previousContainer || done.set($event.previousValue); todo.set($event.value)" />
                <agl-listbox id="done" ariaLabel="Done" [options]="done()" [dragdrop]="true" dropScope="work" (onDrop)="$event.container === $event.previousContainer || todo.set($event.previousValue); done.set($event.value)" />
                <agl-listbox id="other" ariaLabel="Other" [options]="['Alone']" [dragdrop]="true" />
            </div>
            <agl-orderlist id="agenda" header="Agenda" [(value)]="agenda" [(selection)]="picked" filterBy="name" [dragdrop]="true" />
            <agl-picklist id="team" sourceHeader="Team" targetHeader="Project" [(source)]="team" [(target)]="project" [dragdrop]="true" />
            <div><agl-button label="Columns" severity="secondary" (onClick)="asks.set(true)" /></div>
            <agl-dialog header="Columns of the report" [(visible)]="asks" [modal]="true" [style]="{ width: '40rem' }" [breakpoints]="{ '700px': '92vw' }">
                <agl-picklist sourceHeader="Columns" targetHeader="Shown" [source]="columns" [target]="shown" [dragdrop]="true" [showSourceControls]="false" [showTargetControls]="false" />
            </agl-dialog>
            <pre id="model">{{ model() | json }}</pre>
        </main>
    `
})
export class LuxLists {
    readonly dir = new URLSearchParams(location.search).get('dir');
    readonly many: City[] = [...cities('Berlin', 'Boston', 'Cairo', 'Chicago', 'Da Nang'), { name: 'Dubai', off: true }, ...cities('Hanoi', 'Hue', 'Lagos', 'Lima', 'London', 'Paris')];
    readonly week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    readonly countries = [
        { name: 'Japan', cities: cities('Osaka', 'Tokyo') },
        { name: 'Vietnam', cities: cities('Can Tho', 'Hai Phong') }
    ];
    /** Changed where they are: the page does not listen. */
    readonly columns = cities('Address', 'Discount', 'Phone', 'Tax');
    readonly shown = cities('Customer');
    readonly city = signal<City | null>(null);
    readonly days = signal(['Monday']);
    readonly office = signal<City | null>(null);
    readonly numbers = signal(Array.from({ length: 1000 }, (_, at) => `Number ${at}`));
    readonly todo = signal(['Write', 'Call', 'Book']);
    readonly done = signal<string[]>([]);
    readonly agenda = signal(cities('Aria', 'Ballad', 'Canon', 'Duet', 'Etude', 'Fugue', 'Gigue', 'Hymn'));
    readonly picked = signal<City[]>([]);
    readonly team = signal(cities('An', 'Binh', 'Chi', 'Dung'));
    readonly project = signal(cities('Giang'));
    readonly asks = signal(false);
    readonly model = computed(() => {
        const names = (cities: City[]) => cities.map(({ name }) => name).join(' ');

        return {
            city: this.city()?.name ?? null,
            days: this.days().join(' '),
            office: this.office()?.name ?? null,
            numbers: this.numbers().slice(0, 4).join(', '),
            last: this.numbers().at(-1),
            todo: this.todo().join(' '),
            done: this.done().join(' '),
            agenda: names(this.agenda()),
            picked: names(this.picked()),
            team: names(this.team()),
            project: names(this.project())
        };
    });
}
