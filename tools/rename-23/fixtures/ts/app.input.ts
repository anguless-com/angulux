// An app's component, preset and providers, as the AC-10 fixture seeds them.
import { Component, HostBinding, signal } from '@angular/core';
import type { SelectPassThrough } from '@anguless/angulux/types/select';

export const selectPt: SelectPassThrough = {
    pcOverlay: { root: { class: 'p-select-overlay p-mine' } },
    pcFilter: { root: 'p-4' },
    root: 'p-select'
};

export const appConfig = [provideAngulux({ pt: { select: { pcOverlay: 'p-select-overlay' } } })];

export const MyPreset = definePreset(Aura, {
    components: {
        button: {
            css: ({ dt }) => `
.p-button.p-button-success { background: ${dt('button.success.background')}; }
.p-mine { color: var(--p-primary-color); }
`
        }
    }
});

@Component({
    selector: 'app-root',
    template: `<button aglButton class="p-button-sm p-4" [pButtonPT]="buttonPt" pTooltipUnstyled></button>`,
    styles: [`.p-button { gap: 2px; } .p-2 { padding: 0; }`]
})
export class App {
    @HostBinding('class.p-component') component = true;
    buttonPt = signal<ButtonPassThrough>({ pcBadge: { root: 'p-badge-sm' } });
    loose = { pcFilter: 'x' };
    kind = 'success';

    paint(el: HTMLElement) {
        el.classList.add('p-focus');
        el.classList.toggle('p-mine');
        el.setAttribute('data-p-disabled', 'true');
        el.classList.add('p-' + this.kind);
        return el.querySelector('.p-select-label, [data-pc-section="root"]') ?? 'p-button';
    }
}
