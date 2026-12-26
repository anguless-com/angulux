import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideAngulux } from '@anguless/angulux/config';
import Lux from '@anguless/angulux-themes/lux';

export const appConfig: ApplicationConfig = {
    providers: [provideBrowserGlobalErrorListeners(), provideAngulux({ theme: { preset: Lux } })]
};
