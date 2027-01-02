import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { ConfirmationService } from '@anguless/angulux/api';
import { provideAngulux } from '@anguless/angulux/config';
import Lux from '@anguless/angulux-themes/lux';
import { StylesFixture } from './styles';

/** Every input that takes a style, with the style written as text: the strict build takes it, and the page draws it. */
bootstrapApplication(StylesFixture, { providers: [provideBrowserGlobalErrorListeners(), provideRouter([]), ConfirmationService, provideAngulux({ theme: { preset: Lux } })] }).catch((err) => console.error(err));
