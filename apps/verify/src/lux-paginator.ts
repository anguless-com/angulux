import { Component, ViewEncapsulation } from '@angular/core';
import { PaginatorModule } from '@anguless/angulux/paginator';
import { TableModule } from '@anguless/angulux/table';

/**
 * A paginator with each of its parts, 16px from the edges of the screen, as in an application on a phone,
 * and in places too narrow for five page links (`.narrow`). e2e/invariants-paginator-phone.spec.ts and, on a wider screen, e2e/invariants-lux-paginator.spec.ts
 * measure them.
 *
 * `?preset=` names the preset, as on lux-shape.ts (main.ts).
 */
@Component({
    selector: 'agl-verify-root',
    imports: [PaginatorModule, TableModule],
    encapsulation: ViewEncapsulation.None,
    styles: `
        body:has(> agl-verify-root > main) {
            padding: 0;
        }
        main :where(input, button) {
            font: inherit;
        }
        main {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 16px;
            padding: 16px;
            background: var(--p-surface-50);
            color: var(--p-text-color);
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        @media (prefers-color-scheme: dark) {
            main {
                background: var(--p-surface-950);
            }
        }
    `,
    template: `
        <main>
            <agl-paginator id="pages" [first]="20" [rows]="10" [totalRecords]="120" />
            <agl-paginator id="rows" [first]="20" [rows]="10" [totalRecords]="120" [rowsPerPageOptions]="[10, 20, 30]" />
            <agl-paginator id="report" [first]="20" [rows]="10" [totalRecords]="120" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords}" />
            <agl-paginator id="few" [first]="10" [rows]="10" [totalRecords]="30" [rowsPerPageOptions]="[10, 20, 30]" />
            <agl-paginator id="numbers" [first]="12340" [rows]="10" [totalRecords]="99990" />
            <agl-paginator id="words" [first]="20" [rows]="10" [totalRecords]="120" [showPageLinks]="false" [showCurrentPageReport]="true" />
            <agl-paginator id="jump" [first]="20" [rows]="10" [totalRecords]="120" [showJumpToPageDropdown]="true" [showJumpToPageInput]="true" [rowsPerPageOptions]="[10, 20, 30]" />
            <agl-table id="table" [value]="orders" [rows]="2" [paginator]="true">
                <ng-template #header>
                    <tr>
                        <th>Order</th>
                        <th>Total</th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td>{{ order.id }}</td>
                        <td>{{ order.total }}</td>
                    </tr>
                </ng-template>
            </agl-table>
            <div class="narrow" style="width: 222px"><agl-paginator id="card" [first]="20" [rows]="10" [totalRecords]="120" /></div>
            <div class="narrow" style="width: 160px"><agl-paginator id="tight" [first]="20" [rows]="10" [totalRecords]="120" [alwaysShow]="false" /></div>
            <div class="narrow" style="width: 100px"><agl-paginator id="hopeless" [first]="20" [rows]="10" [totalRecords]="120" /></div>
            <div class="narrow" style="width: 250px"><agl-paginator id="column" [first]="20" [rows]="10" [totalRecords]="120" /></div>
            <agl-paginator id="beside" [first]="20" [rows]="10" [totalRecords]="120" [templateLeft]="saved" />
            <ng-template #saved><span style="display: block; width: 96px">Saved at 10:42</span></ng-template>
        </main>
    `
})
export class LuxPaginator {
    readonly orders = Array.from({ length: 24 }, (_, i) => ({ id: `o${i + 1}`, total: 40 + i }));
}
