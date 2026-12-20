import type { ApplicationConfig } from '@angular/core';
import { provideAngulux } from '@anguless/angulux/config';
import { AppPreset } from './theme/preset';

export const appConfig: ApplicationConfig = {
    providers: [provideAngulux({ theme: { preset: AppPreset }, pt: { select: { aglOverlay: { root: 'p-mine' } } } })]
};
