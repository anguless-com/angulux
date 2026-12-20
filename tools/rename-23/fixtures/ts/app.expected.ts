// An app's component, preset and providers, as the AC-10 fixture seeds them.
import { Component, HostBinding, signal } from '@angular/core';
import type { SelectPassThrough } from '@anguless/angulux/types/select';

export const selectPt: SelectPassThrough = {
    aglOverlay: { root: { class: 'agl-select-overlay p-mine' } },
    aglFilter: { root: 'p-4' },
    root: 'agl-select'
};

export const appConfig = [provideAngulux({ pt: { select: { aglOverlay: 'agl-select-overlay' } } })];

export const MyPreset = definePreset(Aura, {
    components: {
        button: {
            css: ({ dt }) => `
.agl-button.agl-button-success { background: ${dt('button.success.background')}; }
.p-mine { color: var(--agl-primary-color); }
`
        }
    }
});

@Component({
    selector: 'app-root',
    template: `<button aglButton class="agl-button-sm p-4" [aglButtonPT]="buttonPt" aglTooltipUnstyled></button>`,
    styles: [`.agl-button { gap: 2px; } .p-2 { padding: 0; }`]
})
export class App {
    @HostBinding('class.agl-component') component = true;
    buttonPt = signal<ButtonPassThrough>({ aglBadge: { root: 'agl-badge-sm' } });
    loose = { pcFilter: 'x' };
    kind = 'success';

    paint(el: HTMLElement) {
        el.classList.add('agl-focus');
        el.classList.toggle('p-mine');
        el.setAttribute('data-agl-disabled', 'true');
        el.classList.add('p-' + this.kind);
        return el.querySelector('.agl-select-label, [data-agl-section="root"]') ?? 'p-button';
    }
}
