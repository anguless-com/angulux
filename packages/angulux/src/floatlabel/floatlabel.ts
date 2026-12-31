import { Component, inject, Input, NgModule, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import type { FloatLabelPassThrough } from '@anguless/angulux/types/floatlabel';
import { FloatLabelStyle } from './style/floatlabelstyle';

/**
 * FloatLabel draws the label of a field inside the field while it is empty, and out of the way of
 * its value once it has one or is in use.
 *
 * The field and its `label` are written in it, the label with the `for` of the field.
 * @group Components
 */
@Component({
    selector: 'agl-floatlabel, agl-floatLabel, agl-float-label',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    providers: [FloatLabelStyle, { provide: PARENT_INSTANCE, useExisting: FloatLabel }],
    host: {
        '[class]': "cx('root')"
    },
    hostDirectives: [Bind]
})
export class FloatLabel extends BaseComponent<FloatLabelPassThrough> {
    componentName = 'FloatLabel';

    _componentStyle = inject(FloatLabelStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Where the label goes: over the field, on its border, or inside it above the value.
     * @defaultValue over
     * @group Props
     */
    @Input() variant: 'in' | 'over' | 'on' = 'over';
}

@NgModule({
    imports: [FloatLabel, SharedModule],
    exports: [FloatLabel, SharedModule]
})
export class FloatLabelModule {}
