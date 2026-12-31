import { Component, inject, Input, NgModule, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { InputGroupPassThrough } from '@anguless/angulux/types/inputgroup';
import { InputGroupStyle } from './style/inputgroupstyle';

/**
 * InputGroup joins a field with the text, the icons and the buttons that stand beside it, so that they read as one field.
 * @group Components
 */
@Component({
    selector: 'agl-inputgroup, agl-inputGroup, agl-input-group',
    template: `<ng-content />`,
    encapsulation: ViewEncapsulation.None,
    providers: [InputGroupStyle, { provide: PARENT_INSTANCE, useExisting: InputGroup }],
    hostDirectives: [Bind],
    host: {
        '[class]': "cn(cx('root'), styleClass)"
    }
})
export class InputGroup extends BaseComponent<InputGroupPassThrough> {
    componentName = 'InputGroup';

    _componentStyle = inject(InputGroupStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
}

@NgModule({
    imports: [InputGroup, SharedModule],
    exports: [InputGroup, SharedModule]
})
export class InputGroupModule {}
