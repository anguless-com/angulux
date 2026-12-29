import { effect, EnvironmentProviders, inject, InjectionToken, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { AnguluxConfig } from './anguluxconfig';
import type { AnguluxConfigType } from './anguluxconfig.types';

// What `motion: false` adds to the page. A duration of 0s and not `none`: the mask of a drawer and of a touch DatePicker
// is removed on its animationend, which still fires. What says that work is going on keeps moving: the spinners and the
// indeterminate progress bar are not named here.
const still = `[data-phase],.p-overlay-mask,.p-message,.p-ink,.p-skeleton::after{animation-duration:0s!important}[data-phase],[data-pc-name],[data-pc-section],[data-pc-section]::before{transition-duration:0s!important}.p-tablist-viewport{scroll-behavior:auto!important}`;

/**
 * Stops what moves by CSS while `motion` is off. It is here and not in AnguluxConfig, which every component carries: only
 * an application calls provideAngulux, so no component grows by it.
 */
function followMotion(config: AnguluxConfig): void {
    let added = false;

    effect(() => {
        const motion = config.motion();

        // An application that never turns motion off gets no style element for it.
        if (motion && !added) return;

        added = true;
        config.baseStyle.useStyle.use(motion ? '' : still, { name: 'motion', nonce: config.csp().nonce });
    });
}

export const ANGULUX_CONFIG = new InjectionToken<AnguluxConfigType>('ANGULUX_CONFIG');

export function provideAngulux(...features: AnguluxConfigType[]): EnvironmentProviders {
    const providers = features?.map((feature) => ({
        provide: ANGULUX_CONFIG,
        useValue: feature,
        multi: false
    }));

    const initializer = provideAppInitializer(() => {
        const config = inject(AnguluxConfig);
        features?.forEach((feature) => config.setConfig(feature));
        followMotion(config);
        return;
    });

    return makeEnvironmentProviders([...providers, initializer]);
}
