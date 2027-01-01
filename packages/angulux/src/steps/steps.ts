import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, EventEmitter, inject, Input, NgModule, numberAttribute, Output, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { MenuItem, SharedModule } from '@anguless/angulux/api';
import { BaseComponent } from '@anguless/angulux/basecomponent';
import { ɵstyleOf } from '@anguless/angulux/dom';
import { TooltipModule } from '@anguless/angulux/tooltip';
import { StepsStyle } from './style/stepsstyle';

/**
 * Steps shows how far somebody is in a row of steps. With `readonly` off it also leads to them.
 * Stepper holds the content of the steps as well.
 * @group Components
 */
@Component({
    selector: 'agl-steps',
    imports: [NgTemplateOutlet, RouterLink, TooltipModule],
    template: `
        <ng-template #content let-item let-index="index">
            <span [class]="cx('itemNumber')">{{ index + 1 }}</span>
            @if (item.escape !== false) {
                <span [class]="cx('itemLabel')">{{ item.label }}</span>
            } @else {
                <span [class]="cx('itemLabel')" [innerHTML]="item.label"></span>
            }
        </ng-template>
        <nav [class]="cn(cx('root'), styleClass)" [style]="style" data-pc-name="steps" [attr.aria-label]="ariaLabel" [attr.aria-labelledby]="ariaLabelledBy">
            <ol data-pc-section="menu" [class]="cx('list')">
                @for (item of model; track item; let i = $index) {
                    @if (item.visible !== false) {
                        @let current = isActive(item, i) ? 'step' : null;
                        <li [class]="cn(cx('item', { item, index: i }), item.styleClass)" [style]="item.style" [attr.id]="item.id" aglTooltip [tooltipOptions]="item.tooltipOptions" [pTooltipUnstyled]="unstyled()" data-pc-section="menuitem">
                            @if (readonly || item.disabled) {
                                <span [class]="cx('itemLink')" [attr.aria-current]="current" [attr.title]="item.title">
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                </span>
                            } @else if (item.routerLink) {
                                <a
                                    [routerLink]="item.routerLink"
                                    [queryParams]="item.queryParams"
                                    [class]="cx('itemLink')"
                                    (click)="onItemClick($event, item, i)"
                                    [target]="item.target"
                                    [attr.title]="item.title"
                                    [attr.tabindex]="item.tabindex"
                                    [attr.aria-current]="current"
                                    [fragment]="item.fragment"
                                    [queryParamsHandling]="item.queryParamsHandling"
                                    [preserveFragment]="item.preserveFragment"
                                    [skipLocationChange]="item.skipLocationChange"
                                    [replaceUrl]="item.replaceUrl"
                                    [state]="item.state"
                                >
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                </a>
                            } @else if (item.url) {
                                <a [attr.href]="item.url" [class]="cx('itemLink')" (click)="onItemClick($event, item, i)" [attr.target]="item.target" [attr.title]="item.title" [attr.tabindex]="item.tabindex" [attr.aria-current]="current">
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                </a>
                            } @else {
                                <button type="button" [class]="cx('itemLink')" (click)="onItemClick($event, item, i)" [attr.title]="item.title" [attr.tabindex]="item.tabindex" [attr.aria-current]="current">
                                    <ng-container *ngTemplateOutlet="content; context: { $implicit: item, index: i }" />
                                </button>
                            }
                        </li>
                    }
                }
            </ol>
        </nav>
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [StepsStyle]
})
export class Steps extends BaseComponent {
    componentName = 'Steps';

    _componentStyle = inject(StepsStyle);

    private readonly router = inject(Router);

    private readonly route = inject(ActivatedRoute, { optional: true });

    /**
     * Index of the step that is active. A step with a `routerLink` is active on its route instead.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) activeIndex: number = 0;
    /**
     * The steps.
     * @group Props
     */
    @Input() model: MenuItem[] | undefined;
    /**
     * Whether the steps only show where one is, and lead nowhere.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) readonly: boolean = true;
    /**
     * Inline style of the component.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) style: { [klass: string]: unknown } | null | undefined;
    /**
     * Style class of the component.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Whether a step with a `routerLink` is active only on exactly its route, not on the ones under it.
     * @defaultValue true
     * @group Props
     */
    @Input({ transform: booleanAttribute }) exact: boolean = true;
    /**
     * What the steps are called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the steps for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * Emits the index of the step that a user chooses.
     * @param {number} number - Index of the step.
     * @group Emits
     */
    @Output() activeIndexChange: EventEmitter<number> = new EventEmitter<number>();

    constructor() {
        super();
        this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
            if (event instanceof NavigationEnd) this.cd.markForCheck();
        });
    }

    isActive(item: MenuItem, index: number): boolean {
        if (!item.routerLink) return index === this.activeIndex;

        const commands = Array.isArray(item.routerLink) ? item.routerLink : [item.routerLink];

        return this.router.isActive(this.router.createUrlTree(commands, { relativeTo: this.route }), { paths: this.exact ? 'exact' : 'subset', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored' });
    }

    protected onItemClick(event: Event, item: MenuItem, index: number): void {
        this.activeIndexChange.emit(index);
        item.command?.({ originalEvent: event, item, index });
    }
}

@NgModule({
    imports: [Steps, SharedModule],
    exports: [Steps, SharedModule]
})
export class StepsModule {}
