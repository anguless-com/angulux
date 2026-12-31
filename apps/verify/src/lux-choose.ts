import { JsonPipe } from '@angular/common';
import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { AutoCompleteModule } from '@anguless/angulux/autocomplete';
import { ButtonModule } from '@anguless/angulux/button';
import { CascadeSelectModule } from '@anguless/angulux/cascadeselect';
import { ContextMenuModule } from '@anguless/angulux/contextmenu';
import { DialogModule } from '@anguless/angulux/dialog';
import { FloatLabelModule } from '@anguless/angulux/floatlabel';
import { GalleriaModule } from '@anguless/angulux/galleria';
import { InputMaskModule } from '@anguless/angulux/inputmask';
import { InputTextModule } from '@anguless/angulux/inputtext';
import { TreeModule } from '@anguless/angulux/tree';
import { TreeSelectModule } from '@anguless/angulux/treeselect';

interface City {
    name: string;
    code: string;
}

const CITIES: City[] = ['Berlin', 'Boston', 'Cairo', 'Chicago', 'Da Nang', 'Dubai', 'Hanoi', 'Ho Chi Minh City', 'Hue', 'Lagos', 'Lima', 'London', 'Paris', 'Prague', 'Rome'].map((name) => ({ name, code: name.slice(0, 3).toUpperCase() }));

const picture = (name: string, hue: number): string => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="hsl(${hue} 45% 45%)"/><circle cx="500" cy="90" r="46" fill="hsl(${hue + 40} 80% 80%)"/><path d="M0 360 190 150l130 130 90-90 230 170z" fill="hsl(${hue} 45% 25%)"/><title>${name}</title></svg>`)}`;

/**
 * The fields that something is chosen in from a long list, the way applications write them: suggestions, cities in
 * countries, folders, a field with a mask; and a tree and a gallery by themselves.
 * e2e/invariants-choose.spec.ts uses it the way a person does. `#model` says what is chosen.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts). `?dir=rtl` turns the page round.
 */
@Component({
    selector: 'agl-verify-root',
    imports: [AutoCompleteModule, ButtonModule, CascadeSelectModule, ContextMenuModule, DialogModule, FloatLabelModule, FormsModule, GalleriaModule, InputMaskModule, InputTextModule, JsonPipe, TreeModule, TreeSelectModule],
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
            min-height: 1700px;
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
        main .fields {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
            gap: 24px 16px;
            align-items: end;
        }
        main .field {
            display: grid;
            gap: 4px;
            min-width: 0;
        }
        main .sides {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 24px;
            align-items: start;
        }
        main .sides > * {
            min-width: 0;
        }
        main .picture {
            display: block;
            width: 100%;
        }
        @media (max-width: 600px) {
            main {
                padding: 12px;
            }
        }
    `,
    template: `
        <main [attr.dir]="dir">
            <h1>Fields to choose in</h1>
            <div class="fields">
                <div class="field">
                    <label for="city">City</label>
                    <agl-autocomplete inputId="city" [(ngModel)]="city" [suggestions]="found()" optionLabel="name" [delay]="50" [showClear]="true" placeholder="Type a name" [fluid]="true" (completeMethod)="find($event.query)" />
                </div>
                <div class="field">
                    <label for="strict">One of the list</label>
                    <agl-autocomplete inputId="strict" [(ngModel)]="strict" [suggestions]="found()" optionLabel="name" optionValue="code" [delay]="50" [dropdown]="true" [forceSelection]="true" [fluid]="true" (completeMethod)="find($event.query)" />
                </div>
                <div class="field">
                    <label for="several">Several cities</label>
                    <agl-autocomplete inputId="several" [(ngModel)]="several" [suggestions]="found()" optionLabel="name" dataKey="code" [delay]="50" [multiple]="true" [fluid]="true" (completeMethod)="find($event.query)" />
                </div>
                <div class="field">
                    <label for="words">Words</label>
                    <agl-autocomplete inputId="words" [(ngModel)]="words" [multiple]="true" [typeahead]="false" separator="," [addOnBlur]="true" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="place">Place</label>
                    <agl-cascadeselect inputId="place" [(ngModel)]="place" [options]="countries" optionLabel="name" optionValue="code" optionGroupLabel="name" [optionGroupChildren]="['states', 'cities']" placeholder="Choose a city" [showClear]="true" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="folder">Folder</label>
                    <agl-treeselect inputId="folder" [(ngModel)]="folder" [options]="folders" placeholder="Choose a folder" [filter]="true" [filterInputAutoFocus]="true" [showClear]="true" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="folders">Several folders</label>
                    <agl-treeselect inputId="folders" [(ngModel)]="chosen" [options]="shelves" selectionMode="checkbox" display="chip" placeholder="Choose folders" ariaLabel="Several folders" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="phone">Phone</label>
                    <agl-inputmask inputId="phone" [(ngModel)]="phone" mask="(999) 999-9999" placeholder="(000) 000-0000" [showClear]="true" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="date">Date, in a field of your own</label>
                    <input id="date" aglInputText aglInputMask="99/99/9999" slotChar="dd/mm/yyyy" [(ngModel)]="date" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="wrong">Not valid, small</label>
                    <agl-autocomplete inputId="wrong" [ngModel]="'Atlantis'" size="small" [invalid]="true" [dropdown]="true" [fluid]="true" [suggestions]="[]" />
                </div>
                <div class="field">
                    <label for="off">Out of use</label>
                    <agl-cascadeselect inputId="off" [ngModel]="'HAN'" [disabled]="true" [options]="countries" optionLabel="name" optionValue="code" optionGroupLabel="name" [optionGroupChildren]="['states', 'cities']" [fluid]="true" />
                </div>
                <div class="field">
                    <label for="off-tree">Out of use</label>
                    <agl-treeselect inputId="off-tree" [ngModel]="folders[0]" [disabled]="true" [options]="folders" [fluid]="true" />
                </div>
            </div>
            <div class="fields" id="floats">
                <agl-floatlabel variant="on">
                    <agl-autocomplete inputId="float-city" [(ngModel)]="floatCity" [suggestions]="found()" optionLabel="name" [delay]="50" [fluid]="true" (completeMethod)="find($event.query)" />
                    <label for="float-city">City</label>
                </agl-floatlabel>
                <agl-floatlabel variant="on">
                    <agl-cascadeselect inputId="float-place" [(ngModel)]="floatPlace" [options]="countries" optionLabel="name" optionValue="code" optionGroupLabel="name" [optionGroupChildren]="['states', 'cities']" [fluid]="true" />
                    <label for="float-place">Place</label>
                </agl-floatlabel>
                <agl-floatlabel variant="on">
                    <agl-treeselect inputId="float-folder" [(ngModel)]="floatFolder" [options]="folders" [fluid]="true" />
                    <label for="float-folder">Folder</label>
                </agl-floatlabel>
                <agl-floatlabel variant="on">
                    <agl-inputmask inputId="float-phone" [(ngModel)]="floatPhone" mask="(999) 999-9999" [fluid]="true" />
                    <label for="float-phone">Phone</label>
                </agl-floatlabel>
            </div>
            <div><agl-button label="Move" severity="secondary" (onClick)="moving.set(true)" /></div>
            <agl-dialog header="Move" [visible]="moving()" (visibleChange)="moving.set($event)" [modal]="true" [style]="{ width: '320px' }">
                <div class="field" style="display: grid; gap: 12px">
                    <agl-treeselect ariaLabel="To" [(ngModel)]="to" [options]="folders" [filter]="true" [fluid]="true" />
                    <agl-autocomplete ariaLabel="Near" [(ngModel)]="near" [suggestions]="found()" optionLabel="name" [delay]="50" [fluid]="true" (completeMethod)="find($event.query)" />
                </div>
            </agl-dialog>
            <div class="sides">
                <agl-tree
                    id="files"
                    ariaLabel="Files"
                    [contextMenu]="fileMenu"
                    [value]="files()"
                    selectionMode="checkbox"
                    [(selection)]="ticked"
                    [filter]="true"
                    filterPlaceholder="Search"
                    [draggableNodes]="true"
                    [droppableNodes]="true"
                    draggableScope="files"
                    droppableScope="files"
                    (onNodeDrop)="files.set([...files()])"
                />
                <agl-contextmenu #fileMenu ariaLabel="File" [model]="fileActions" />
                <agl-tree id="many" ariaLabel="Many" [value]="many" selectionMode="single" [(selection)]="one" [virtualScroll]="true" [virtualScrollItemSize]="36" scrollHeight="280px" />
            </div>
            <div class="sides">
                <agl-galleria id="holiday" aria-label="Holiday" [value]="pictures" [(activeIndex)]="at" [numVisible]="3" [circular]="true" [showItemNavigators]="true">
                    <ng-template #item let-picture><img class="picture" [src]="picture.src" [alt]="picture.name" /></ng-template>
                    <ng-template #thumbnail let-picture><img [src]="picture.src" [alt]="picture.name" width="72" style="display: block" /></ng-template>
                    <ng-template #caption let-picture>{{ picture.name }}</ng-template>
                </agl-galleria>
                <agl-galleria id="dots" aria-label="Rooms" [value]="pictures" [showThumbnails]="false" [showIndicators]="true" [showIndicatorsOnItem]="true" [showItemNavigators]="true">
                    <ng-template #item let-picture><img class="picture" [src]="picture.src" [alt]="picture.name" /></ng-template>
                </agl-galleria>
            </div>
            <div><agl-button label="Show all" severity="secondary" (onClick)="full.set(true)" /></div>
            <agl-galleria id="full" aria-label="All pictures" [value]="pictures" [fullScreen]="true" [visible]="full()" (visibleChange)="full.set($event)" [numVisible]="4" [showItemNavigators]="true" [containerStyle]="{ 'max-width': '640px' }">
                <ng-template #item let-picture><img class="picture" [src]="picture.src" [alt]="picture.name" /></ng-template>
                <ng-template #thumbnail let-picture><img [src]="picture.src" [alt]="picture.name" width="72" style="display: block" /></ng-template>
            </agl-galleria>
            <pre id="model">{{ model() | json }}</pre>
        </main>
    `
})
export class LuxChoose {
    readonly dir = new URLSearchParams(location.search).get('dir') === 'rtl' ? 'rtl' : 'ltr';

    readonly found = signal<City[]>([]);

    readonly city = signal<City | string | null>(null);

    readonly strict = signal<string | null>('PAR');

    readonly several = signal<City[]>([CITIES[6], CITIES[7]]);

    readonly words = signal<string[]>(['red']);

    readonly place = signal<string | null>(null);

    readonly folder = signal<TreeNode | null>(null);

    readonly chosen = signal<TreeNode[]>([]);

    readonly phone = signal('');

    readonly date = signal('');

    readonly floatCity = signal<City | null>(null);

    readonly floatPlace = signal<string | null>(null);

    readonly floatFolder = signal<TreeNode | null>(null);

    readonly floatPhone = signal('');

    readonly moving = signal(false);

    readonly to = signal<TreeNode | null>(null);

    readonly near = signal<City | null>(null);

    readonly ticked = signal<TreeNode[]>([]);

    readonly one = signal<TreeNode | null>(null);

    readonly at = signal(0);

    readonly full = signal(false);

    readonly model = computed(() => ({
        city: this.city(),
        strict: this.strict(),
        several: this.several().map(({ code }) => code),
        words: this.words(),
        place: this.place(),
        folder: this.folder()?.key ?? null,
        chosen: this.chosen()?.map(({ key }) => key),
        phone: this.phone(),
        date: this.date(),
        ticked: this.ticked()?.map(({ key }) => key),
        one: this.one()?.key ?? null,
        at: this.at(),
        files: this.files().map(({ key, children }) => `${key}:${children?.map(({ key }) => key)}`)
    }));

    find(query: string): void {
        this.found.set(CITIES.filter(({ name }) => name.toLowerCase().startsWith(query.toLowerCase())));
    }

    private tree(prefix: string): TreeNode[] {
        const node = (key: string, label: string, children?: TreeNode[], rest: TreeNode = {}): TreeNode => ({ key: prefix + key, label, icon: children ? 'pi pi-folder' : 'pi pi-file', children, ...rest });

        return [
            node('work', 'Work', [node('plans', 'Plans', [node('spring', 'Spring'), node('autumn', 'Autumn')]), node('notes', 'Notes')]),
            node('home', 'Home', [node('bills', 'Bills'), node('letters', 'Letters')], { expanded: true }),
            node('old', 'Old', [node('taxes', 'Taxes')], { selectable: false }),
            node('music', 'Music')
        ];
    }

    readonly folders = this.tree('');

    readonly shelves = this.tree('s-');

    readonly files = signal(this.tree('f-'));

    readonly fileActions = [{ label: 'Copy' }, { label: 'Delete' }];

    readonly many: TreeNode[] = Array.from({ length: 1000 }, (_, index) => ({ key: `n${index}`, label: `Record ${index}` }));

    readonly countries = [
        {
            name: 'Vietnam',
            states: [
                {
                    name: 'North',
                    cities: [
                        { name: 'Hanoi', code: 'HAN' },
                        { name: 'Hai Phong', code: 'HPH' }
                    ]
                },
                { name: 'Centre', cities: [{ name: 'Hue', code: 'HUI' }] }
            ]
        },
        { name: 'France', states: [{ name: 'Provence', cities: [{ name: 'Marseille', code: 'MRS' }] }] }
    ];

    readonly pictures = ['Dunes', 'Coast', 'Forest', 'Lake', 'Harbour'].map((name, index) => ({ name, src: picture(name, index * 70) }));
}
