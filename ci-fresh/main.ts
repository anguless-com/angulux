import { NgComponentOutlet } from '@angular/common';
import { Component, provideBrowserGlobalErrorListeners, signal, Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideAngulux } from '@anguless/angulux/config';
import Lux from '@anguless/angulux-themes/lux';
import { DEMO_SECTIONS } from './doc/registry';

const sections = Object.values(DEMO_SECTIONS).flat();

/** One demo of the documentation, as a reader copies it: `?demo=<id>`. */
@Component({ selector: 'app-root', imports: [NgComponentOutlet], template: `<main><ng-container *ngComponentOutlet="demo()" /></main>` })
export class App {
    readonly demo = signal<Type<unknown> | null>(null);

    constructor() {
        const id = new URLSearchParams(location.search).get('demo');

        (globalThis as unknown as { demos: string[] }).demos = sections.map((s) => s.id);
        sections.find((s) => s.id === id)?.load().then((demo) => this.demo.set(demo));
    }
}

bootstrapApplication(App, { providers: [provideBrowserGlobalErrorListeners(), provideRouter([]), provideAngulux({ theme: { preset: Lux } })] }).catch((err) => console.error(err));
