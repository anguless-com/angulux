import { Component, inject, NgModule, ViewEncapsulation } from '@angular/core';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ButtonGroupStyle } from './style/buttongroupstyle';

/**
 * ButtonGroup joins buttons that belong together into one. An `aria-label` on it says what they
 * are for.
 * @group Components
 */
@Component({
    selector: 'agl-buttonGroup, agl-buttongroup, agl-button-group',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    providers: [ButtonGroupStyle, { provide: PARENT_INSTANCE, useExisting: ButtonGroup }],
    host: {
        '[class]': "cx('root')",
        role: 'group'
    },
    hostDirectives: [Bind]
})
export class ButtonGroup extends BaseComponent {
    componentName = 'ButtonGroup';

    _componentStyle = inject(ButtonGroupStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
}

@NgModule({
    imports: [ButtonGroup],
    exports: [ButtonGroup]
})
export class ButtonGroupModule {}
