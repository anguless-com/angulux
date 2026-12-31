import { computed, Directive, input, NgModule } from '@angular/core';
import { cn } from '@anguless/angulux-utils';

/**
 * What `aglClass` takes: a string, an object whose keys are classes, or an array of them, nested as deep as you like.
 * @group Types
 */
export type PClassValue = string | number | boolean | undefined | null | { [key: string]: unknown } | PClassValue[];

/**
 * ClassNames puts classes on an element from strings, arrays and objects, mixed.
 * @group Components
 */
@Directive({
    selector: '[aglClass]',
    host: {
        '[class]': 'classes()'
    }
})
export class ClassNames {
    /**
     * The classes.
     * @group Props
     */
    classNames = input<PClassValue>(undefined, { alias: 'aglClass' });

    classes = computed(() => cn(this.classNames()));
}

@NgModule({
    imports: [ClassNames],
    exports: [ClassNames]
})
export class ClassNamesModule {}
