import { booleanAttribute, ChangeDetectionStrategy, Component, HostAttributeToken, inject, Input, ViewEncapsulation } from '@angular/core';
import { cn } from '@anguless/angulux-utils';
import { BaseComponent } from '@anguless/angulux/basecomponent';
import { BaseIconStyle } from './style/baseiconstyle';

@Component({
    template: ` <ng-content></ng-content> `,
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [BaseIconStyle],
    host: {
        width: '14',
        height: '14',
        viewBox: '0 0 14 14',
        fill: 'none',
        xmlns: 'http://www.w3.org/2000/svg',
        '[class]': 'getClassNames()',
        '[attr.aria-hidden]': 'hostRole ? null : true'
    }
})
export class BaseIcon extends BaseComponent {
    @Input({ transform: booleanAttribute }) spin: boolean = false;

    _componentStyle = inject(BaseIconStyle);

    /**
     * An icon is decoration, so it is hidden from assistive technology: Chrome listed every one as an
     * image with no name. One the template makes a control (Password's toggle, Chip's remove icon,
     * both `role="button"`) stays exposed.
     */
    protected hostRole = inject(new HostAttributeToken('role'), { optional: true });

    getClassNames() {
        return cn('p-icon', {
            'p-icon-spin': this.spin
        });
    }
}
