// A component of the library, the shape the repo codemod meets.
import { Component, input } from '@angular/core';

export const style = /* css */ `
    .agl-button { color: var(--agl-button-color); }
    .agl-button-icon-left[data-agl-disabled="true"] { order: -1; }
`;

export const classes = {
    root: ({ instance }) => ['agl-button agl-component', { 'agl-button-loading': instance.loading, [`agl-button-${instance.severity}`]: instance.severity }],
    icon: 'agl-button-icon',
    aglSortBadge: 'agl-sortable-column-badge'
};

export enum ButtonClasses {
    aglBadge = 'aglBadge'
}

@Component({
    selector: 'agl-thing',
    template: `<button [class]="cx('root')" [attr.data-agl-section]="'root'" [pt]="ptm('aglBadge')">{{ $aglButton?.label }}</button>`,
    host: { '[attr.data-agl]': 'dataP', '[class.agl-button-fluid]': 'aglFluid' }
})
export class Thing {
    aglButtonPT = input<any>(undefined, { alias: 'aglButtonPT' });
    $aglButton: Thing | undefined;
    aglFluid = inject(Fluid, { optional: true });

    get icon() {
        return this.ptm('aglHeaderCheckbox.icon', { context: this.$aglButton?.aglButtonPT() });
    }

    mark(el: HTMLElement, kind: string) {
        el.setAttribute('data-agl-section', 'root');
        el.classList.add('agl-' + kind);
    }
}
