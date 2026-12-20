// A component of the library, the shape the repo codemod meets.
import { Component, input } from '@angular/core';

export const style = /* css */ `
    .p-button { color: var(--p-button-color); }
    .p-button-icon-left[data-p-disabled="true"] { order: -1; }
`;

export const classes = {
    root: ({ instance }) => ['p-button p-component', { 'p-button-loading': instance.loading, [`p-button-${instance.severity}`]: instance.severity }],
    icon: 'p-button-icon',
    pcSortBadge: 'p-sortable-column-badge'
};

export enum ButtonClasses {
    pcBadge = 'pcBadge'
}

@Component({
    selector: 'agl-thing',
    template: `<button [class]="cx('root')" [attr.data-pc-section]="'root'" [pt]="ptm('pcBadge')">{{ $pcButton?.label }}</button>`,
    host: { '[attr.data-p]': 'dataP', '[class.p-button-fluid]': 'pcFluid' }
})
export class Thing {
    pButtonPT = input<any>(undefined, { alias: 'pButtonPT' });
    $pcButton: Thing | undefined;
    pcFluid = inject(Fluid, { optional: true });

    get icon() {
        return this.ptm('pcHeaderCheckbox.icon', { context: this.$pcButton?.pButtonPT() });
    }

    mark(el: HTMLElement, kind: string) {
        el.setAttribute('data-pc-section', 'root');
        el.classList.add('p-' + kind);
    }
}
