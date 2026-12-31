import { InjectOptions, Injector, ProviderToken } from '@angular/core';

/** Gives the component in a dialog the options and the reference of that dialog. */
export class DynamicDialogInjector implements Injector {
    constructor(
        private readonly parent: Injector,
        private readonly tokens: WeakMap<object, unknown>
    ) {}

    get<T>(token: ProviderToken<T>, notFoundValue?: T, options?: InjectOptions): T {
        return (this.tokens.get(token) as T | undefined) ?? this.parent.get(token, notFoundValue as T, options);
    }
}
