import { Type, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import Aura from '@primeuix/themes/aura';
import { provideRouter } from '@angular/router';
import { provideAngulux } from '@anguless/angulux/config';
import { AppComponent } from './app';
import { Upstream221 } from './upstream-22-1';
import { Upstream2215 } from './upstream-22-1-5';
import { Upstream2216 } from './upstream-22-1-6';
import { Upstream2217 } from './upstream-22-1-7';
import { UpstreamSelect } from './upstream-select';

const path = location.pathname;
/* `?motion=off` turns motion off for the whole application (e2e/invariants-motion-switch.spec.ts). */
const motionOn = new URLSearchParams(location.search).get('motion') !== 'off';

if (path.startsWith('/upstream-zone')) {
    /* The one zone-based page (upstream-zone.ts). zone.js is loaded here, before bootstrap, and
       only for this path, so every other page keeps running zoneless. */
    import('zone.js')
        .then(() => import('./upstream-zone'))
        .then(({ UpstreamZone }) =>
            bootstrapApplication(UpstreamZone, {
                providers: [provideBrowserGlobalErrorListeners(), provideZoneChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/table-edge')) {
    /* The line above a selected row (table-edge.ts), in the preset `?preset=` names, so the
       comparison in e2e/table-selected-edge.spec.ts covers every preset the themes package ships. */
    const loadPreset = (): Promise<{ default: unknown }> => {
        switch (new URLSearchParams(location.search).get('preset')) {
            case 'lara':
                return import('@primeuix/themes/lara');
            case 'nora':
                return import('@primeuix/themes/nora');
            case 'material':
                return import('@primeuix/themes/material');
            default:
                return import('@primeuix/themes/aura');
        }
    };
    Promise.all([loadPreset(), import('./table-edge')])
        .then(([preset, { TableEdge }]) =>
            bootstrapApplication(TableEdge, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: preset.default } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/contrast')) {
    /* Severity colours for the contrast sweep (contrast.ts, e2e/contrast.spec.ts), in the preset
       `?preset=` names: the stock one, the one the Theming guide prints, the one it warns against,
       and Lux, the preset angulux ships, which has the guide's override written into its tokens. */
    const loadPreset = (): Promise<unknown> => {
        switch (new URLSearchParams(location.search).get('preset')) {
            case 'accessible':
                return import('./contrast-preset').then((m) => m.Accessible);
            case 'primitive-shift':
                return import('./contrast-preset').then((m) => m.PrimitiveShift);
            case 'lux':
                return import('@anguless/angulux-themes/lux').then((m) => m.default);
            default:
                return Promise.resolve(Aura);
        }
    };
    Promise.all([loadPreset(), import('./contrast')])
        .then(([preset, { Contrast }]) =>
            bootstrapApplication(Contrast, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/lux-shape') || path.startsWith('/lux-layers') || path.startsWith('/lux-invalid') || path.startsWith('/lux-disabled') || path.startsWith('/lux-hover') || path.startsWith('/lux-table') || path.startsWith('/lux-level') || path.startsWith('/lux-size') || path.startsWith('/lux-badge') || path.startsWith('/lux-paginator') || path.startsWith('/lux-font') || path.startsWith('/lux-phone') || path.startsWith('/lux-slider') || path.startsWith('/lux-accordion') || path.startsWith('/lux-breadcrumb') || path.startsWith('/lux-panel') || path.startsWith('/lux-inputgroup') || path.startsWith('/lux-stepper') || path.startsWith('/lux-parts') || path.startsWith('/lux-tools') || path.startsWith('/lux-ask') || path.startsWith('/lux-menus') || path.startsWith('/lux-choose') || path.startsWith('/lux-lists') || path.startsWith('/lux-editor')) {
    /* The shape of a preset, measured, in the preset `?preset=` names: the upstream one Lux was
       derived from, Lux, or Lux Compact. /lux-shape is a page of ordinary UI (lux-shape.ts,
       e2e/lux-shape.spec.ts); /lux-layers is one floating layer at a time (lux-layers.ts,
       e2e/lux-layers.spec.ts); /lux-invalid is one of each control marked invalid (lux-invalid.ts,
       e2e/invariants-invalid-mark.spec.ts); /lux-disabled is the same controls disabled (lux-disabled.ts,
       e2e/invariants-lux-states.spec.ts); /lux-hover is the days of a calendar that carry a mark, and a
       chip that can be removed (lux-hover.ts, the same spec); /lux-table is the parts of a data table
       (lux-table.ts, e2e/invariants-lux-table.spec.ts); /lux-level is what stands beside a line of words
       (lux-level.ts, e2e/invariants-lux-level.spec.ts); /lux-size is every control in its three sizes, and a
       dialog wider than a phone (lux-size.ts, e2e/invariants-lux-size.spec.ts); /lux-badge is a badge pinned to an icon, a button and the
       rest (lux-badge.ts, e2e/invariants-badge-host.spec.ts); /lux-paginator is a paginator with each of its parts, for the
       screen of a phone (lux-paginator.ts, e2e/invariants-paginator-phone.spec.ts); /lux-font is every component that writes
       words in a native button or field, on a page without a reset (lux-font.ts, e2e/invariants-native-font.spec.ts); /lux-phone is everything that opens a panel beside itself, for the
       screen of a phone (lux-phone.ts, e2e/invariants-phone-panels.spec.ts); /lux-slider is a slider in each of its states
       (lux-slider.ts, e2e/invariants-slider.spec.ts); /lux-accordion is an accordion as applications write it
       (lux-accordion.ts, e2e/invariants-accordion.spec.ts); /lux-breadcrumb is a trail in each of its states, with a router
       that takes any address (lux-breadcrumb.ts, e2e/invariants-breadcrumb.spec.ts); /lux-panel is a panel as applications write it
       (lux-panel.ts, e2e/invariants-panel.spec.ts); /lux-inputgroup is a field joined with each thing that can stand beside it
       (lux-inputgroup.ts, e2e/invariants-inputgroup.spec.ts); /lux-stepper is a stepper as applications write it
       (lux-stepper.ts, e2e/invariants-stepper.spec.ts); /lux-parts is the small parts around fields and buttons
       (lux-parts.ts, e2e/invariants-parts.spec.ts); /lux-tools is what is moved, measured and typed into (lux-tools.ts,
       e2e/invariants-tools.spec.ts); /lux-ask is what asks, opens and draws records (lux-ask.ts,
       e2e/invariants-ask.spec.ts); /lux-menus is the menus of an application and a carousel (lux-menus.ts,
       e2e/invariants-menus.spec.ts); /lux-choose is the fields to choose in from a long list, a tree and a gallery (lux-choose.ts,
       e2e/invariants-choose.spec.ts); /lux-lists is the lists to choose, order and move in (lux-lists.ts,
       e2e/invariants-lists.spec.ts); /lux-editor is the editor (lux-editor.ts, e2e/invariants-editor.spec.ts). `lux-large` is a preset an application built on Lux, with fields of
       18px (e2e/invariants-touch-field-size.spec.ts). */
    const loadPreset = (): Promise<unknown> => {
        switch (new URLSearchParams(location.search).get('preset')) {
            case 'aura':
                return Promise.resolve(Aura);
            case 'compact':
                return import('@anguless/angulux-themes/lux-compact').then((m) => m.default);
            case 'lux-large':
                return Promise.all([import('@anguless/angulux-themes'), import('@anguless/angulux-themes/lux')]).then(([{ definePreset }, lux]) =>
                    definePreset(lux.default, { semantic: { formField: { fontSize: '1.125rem' } } })
                );
            default:
                return import('@anguless/angulux-themes/lux').then((m) => m.default);
        }
    };
    const loadScene = (): Promise<Type<unknown>> => {
        if (path.startsWith('/lux-layers')) return import('./lux-layers').then((m) => m.LuxLayers);
        if (path.startsWith('/lux-invalid')) return import('./lux-invalid').then((m) => m.LuxInvalid);
        if (path.startsWith('/lux-disabled')) return import('./lux-disabled').then((m) => m.LuxDisabled);
        if (path.startsWith('/lux-hover')) return import('./lux-hover').then((m) => m.LuxHover);
        if (path.startsWith('/lux-table')) return import('./lux-table').then((m) => m.LuxTable);
        if (path.startsWith('/lux-level')) return import('./lux-level').then((m) => m.LuxLevel);
        if (path.startsWith('/lux-size')) return import('./lux-size').then((m) => m.LuxSize);
        if (path.startsWith('/lux-paginator')) return import('./lux-paginator').then((m) => m.LuxPaginator);
        if (path.startsWith('/lux-font')) return import('./lux-font').then((m) => m.LuxFont);
        if (path.startsWith('/lux-phone')) return import('./lux-phone').then((m) => m.LuxPhone);
        if (path.startsWith('/lux-slider')) return import('./lux-slider').then((m) => m.LuxSlider);
        if (path.startsWith('/lux-accordion')) return import('./lux-accordion').then((m) => m.LuxAccordion);
        if (path.startsWith('/lux-breadcrumb')) return import('./lux-breadcrumb').then((m) => m.LuxBreadcrumb);
        if (path.startsWith('/lux-panel')) return import('./lux-panel').then((m) => m.LuxPanel);
        if (path.startsWith('/lux-inputgroup')) return import('./lux-inputgroup').then((m) => m.LuxInputGroup);
        if (path.startsWith('/lux-stepper')) return import('./lux-stepper').then((m) => m.LuxStepper);
        if (path.startsWith('/lux-parts')) return import('./lux-parts').then((m) => m.LuxParts);
        if (path.startsWith('/lux-tools')) return import('./lux-tools').then((m) => m.LuxTools);
        if (path.startsWith('/lux-choose')) return import('./lux-choose').then((m) => m.LuxChoose);
        if (path.startsWith('/lux-editor')) return import('./lux-editor').then((m) => m.LuxEditor);
        if (path.startsWith('/lux-lists')) return import('./lux-lists').then((m) => m.LuxLists);
        if (path.startsWith('/lux-menus')) return import('./lux-menus').then((m) => m.LuxMenus);
        if (path.startsWith('/lux-ask')) return import('./lux-ask').then((m) => m.LuxAsk);
        if (path.startsWith('/lux-badge')) return import('./lux-badge').then((m) => m.LuxBadge);

        return import('./lux-shape').then((m) => m.LuxShape);
    };
    Promise.all([loadPreset(), loadScene()])
        .then(([preset, scene]) =>
            bootstrapApplication(scene, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset }, motion: motionOn }), ...(path.startsWith('/lux-breadcrumb') ? [provideRouter([{ path: '**', children: [] }])] : [])]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/overlay-race')) {
    /* Panels closed again before their enter motion starts (overlay-race.ts, e2e/overlay-race.spec.ts). */
    import('./overlay-race')
        .then(({ OverlayRace }) =>
            bootstrapApplication(OverlayRace, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/opener-focus')) {
    /* One of each overlay that a button opens (opener-focus.ts, e2e/probe-opener-focus.spec.ts). */
    import('./opener-focus')
        .then(({ OpenerFocus }) =>
            bootstrapApplication(OpenerFocus, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/layer-focus')) {
    /* Where focus goes in a dialog, a drawer and a popover (layer-focus.ts, e2e/probe-layer-focus.spec.ts). */
    import('./layer-focus')
        .then(({ LayerFocus }) =>
            bootstrapApplication(LayerFocus, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/cell-edit')) {
    /* Cell editing in Table and TreeTable (cell-edit.ts, e2e/probe-cell-edit-escape.spec.ts). */
    import('./cell-edit')
        .then(({ CellEdit }) =>
            bootstrapApplication(CellEdit, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/no-model')) {
    /* One of each form control with no model (no-model.ts, e2e/invariants-no-model.spec.ts). */
    import('./no-model')
        .then(({ NoModel }) =>
            bootstrapApplication(NoModel, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/menu-links')) {
    /* Menu items that are plain links (menu-links.ts, e2e/menu-links.spec.ts). */
    import('./menu-links')
        .then(({ MenuLinks }) =>
            bootstrapApplication(MenuLinks, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/reported')) {
    /* Defects reported against a published version (reported.ts, e2e/reported-issues.spec.ts), one per `?case=`. */
    import('./reported')
        .then(({ Reported }) =>
            bootstrapApplication(Reported, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/invariants')) {
    /* Defects the property tests found (invariants.ts, e2e/invariants-<case>.spec.ts), one per `?case=`. */
    import('./invariants')
        .then(({ Invariants }) =>
            bootstrapApplication(Invariants, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/reduced-motion')) {
    /* Decorative motion under prefers-reduced-motion (reduced-motion.ts, e2e/probe-reduced-motion.spec.ts). Ripple is on. */
    import('./reduced-motion')
        .then(({ ReducedMotion }) =>
            bootstrapApplication(ReducedMotion, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ ripple: true, theme: { preset: Aura }, motion: motionOn })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/probes')) {
    /* Defects a browser probe of a consumer app found (probes.ts, e2e/probe-<case>.spec.ts), one per `?case=`. */
    import('./probes')
        .then(({ Probes }) =>
            bootstrapApplication(Probes, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/speed')) {
    /* The scenes tools/measure-speed.mjs times (speed.ts), one per `?scene=`. */
    import('./speed')
        .then(({ Speed }) =>
            bootstrapApplication(Speed, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/focus-trap')) {
    /* A focus trap between two buttons, driven with the real Tab key (focus-trap.ts, e2e/focus-trap.spec.ts). */
    import('./focus-trap')
        .then(({ FocusTrapPage }) =>
            bootstrapApplication(FocusTrapPage, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else if (path.startsWith('/narrow')) {
    /* Components at phone widths (narrow.ts, e2e/narrow-reflow.spec.ts). */
    import('./narrow')
        .then(({ Narrow }) =>
            bootstrapApplication(Narrow, {
                providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
            })
        )
        .catch((err) => console.error(err));
} else {
    /* `/upstream-22-1`, `/upstream-22-1-5`, `/upstream-22-1-6`, `/upstream-22-1-7` and `/upstream-select` are the upstream probe pages, one scenario per `?case=`,
       so a table of two thousand rows is only built by the test that measures it. */
    const root = path.startsWith('/upstream-select')
        ? UpstreamSelect
        : path.startsWith('/upstream-22-1-7')
          ? Upstream2217
          : path.startsWith('/upstream-22-1-6')
            ? Upstream2216
            : path.startsWith('/upstream-22-1-5')
              ? Upstream2215
              : path.startsWith('/upstream-22-1')
                ? Upstream221
                : AppComponent;

    /* Zoneless — the same mode the inherited spec suite runs in, and the one Angular 22 is
       moving toward by default. Running the verification app in a different mode than the specs
       would hollow out the browser gate: what needs proving is that the library is correct in
       the very mode real projects will ship it in. */
    bootstrapApplication(root, {
        providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(), provideAngulux({ theme: { preset: Aura } })]
    }).catch((err) => console.error(err));
}
