import { booleanAttribute, Component, computed, inject, Input, NgModule, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BadgeModule } from '@anguless/angulux/badge';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import type { OverlayBadgePassThrough } from '@anguless/angulux/types/overlaybadge';
import { OverlayBadgeStyle } from './style/overlaybadgestyle';

/**
 * OverlayBadge pins a badge to the corner of what is written in it.
 * @group Components
 */
@Component({
    selector: 'agl-overlayBadge, agl-overlay-badge, agl-overlaybadge',
    imports: [BadgeModule, Bind],
    template: `
        <div [class]="cx('root')" [aglBind]="ptm('root')">
            <ng-content />
            <agl-badge [dt]="tokens()" [pt]="ptm('pcBadge')" [class]="styleClass" [style]="style" [badgeSize]="badgeSize ?? size" [severity]="severity" [value]="value" [badgeDisabled]="badgeDisabled" [unstyled]="unstyled()" />
        </div>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [OverlayBadgeStyle, { provide: PARENT_INSTANCE, useExisting: OverlayBadge }],
    hostDirectives: [Bind]
})
export class OverlayBadge extends BaseComponent<OverlayBadgePassThrough> {
    componentName = 'OverlayBadge';

    _componentStyle = inject(OverlayBadgeStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    /** The tokens are of the badge: what is around it has none. */
    protected readonly tokens = computed(() => this.dt());

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptm('host'));
    }

    /**
     * Class of the badge.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Inline style of the badge.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Size of the badge.
     * @group Props
     */
    @Input() badgeSize: 'small' | 'large' | 'xlarge' | null | undefined;
    /**
     * Severity type of the badge.
     * @group Props
     */
    @Input() severity: 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast' | null | undefined;
    /**
     * Value of the badge. Without one the badge is a dot.
     * @group Props
     */
    @Input() value: string | number | null | undefined;
    /**
     * Whether the badge is hidden.
     * @defaultValue false
     * @group Props
     */
    @Input({ transform: booleanAttribute }) badgeDisabled: boolean = false;
    /**
     * Size of the badge.
     * @group Props
     * @deprecated use `badgeSize` instead.
     */
    @Input() size: 'large' | 'xlarge' | 'small' | undefined | null;
}

@NgModule({
    imports: [OverlayBadge, SharedModule],
    exports: [OverlayBadge, SharedModule]
})
export class OverlayBadgeModule {}
