import { CommonModule, isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, contentChild, inject, InjectionToken, Input, NgModule, numberAttribute, TemplateRef, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ProgressBarContentTemplateContext, ProgressBarPassThrough } from '@anguless/angulux/types/progressbar';
import { ProgressBarStyle } from './style/progressbarstyle';

const PROGRESSBAR_INSTANCE = new InjectionToken<ProgressBar>('PROGRESSBAR_INSTANCE');

/**
 * ProgressBar is a process status indicator.
 * @group Components
 */
@Component({
    selector: 'agl-progressBar, agl-progressbar, agl-progress-bar',
    standalone: true,
    imports: [CommonModule, SharedModule, Bind],
    template: `
        <div *ngIf="mode === 'determinate'" [class]="cn(cx('value'), valueStyleClass)" [aglBind]="ptm('value')" [style.width]="value + '%'" [style.display]="'flex'" [style.background]="color" [attr.data-p]="dataP">
            <div [class]="cx('label')" [aglBind]="ptm('label')" [attr.data-p]="dataP">
                <div *ngIf="showValue && !contentTemplate()" [style.display]="value != null && value !== 0 ? 'flex' : 'none'">{{ value }}{{ unit }}</div>
                <ng-container *ngTemplateOutlet="contentTemplate(); context: { $implicit: value }"></ng-container>
            </div>
        </div>
        <div *ngIf="mode === 'indeterminate'" [class]="cn(cx('value'), valueStyleClass)" [aglBind]="ptm('value')" [style.background]="color" [attr.data-p]="dataP"></div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ProgressBarStyle, { provide: PROGRESSBAR_INSTANCE, useExisting: ProgressBar }, { provide: PARENT_INSTANCE, useExisting: ProgressBar }],
    host: {
        role: 'progressbar',
        '[attr.aria-valuemin]': '0',
        // The value is told only when there is one to tell: a determinate bar with a number
        // (`value === value` is false for NaN). WAI-ARIA has an indeterminate progressbar omit
        // aria-valuenow. The value with its unit goes in aria-valuetext; it was in aria-level, which
        // a progressbar does not take and which must be an integer. Without a value the two read
        // "NaN" and "undefined%".
        '[attr.aria-valuenow]': "mode === 'determinate' && value != null && value === value ? value : null",
        '[attr.aria-valuemax]': '100',
        '[attr.aria-valuetext]': "mode === 'determinate' && value != null && value === value ? value + unit : null",
        '[class]': "cn(cx('root'), styleClass)",
        '[attr.data-p]': 'dataP'
    },
    hostDirectives: [Bind]
})
export class ProgressBar extends BaseComponent<ProgressBarPassThrough> {
    componentName = 'ProgressBar';

    $pcProgressBar: ProgressBar | undefined = inject(PROGRESSBAR_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Current value of the progress.
     * @group Props
     */
    @Input({ transform: numberAttribute }) value: number | undefined;
    /**
     * Whether to display the progress bar value.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) showValue: boolean = true;
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * Style class of the value element.
     * @group Props
     */
    @Input() valueStyleClass: string | undefined;
    /**
     * Unit sign appended to the value.
     * @group Props
     */
    @Input() unit: string = '%';
    /**
     * Defines the mode of the progress
     * @defaultValue 'determinate'
     * @group Props
     */
    @Input() mode: 'determinate' | 'indeterminate' = 'determinate';
    /**
     * Color for the background of the progress.
     * @group Props
     */
    @Input() color: string | undefined;
    /**
     * Template of the content.
     * @param {ProgressBarContentTemplateContext} context - content context.
     * @see {@link ProgressBarContentTemplateContext}
     * @group Templates
     */
    contentTemplate = contentChild<TemplateRef<ProgressBarContentTemplateContext>>('content', { descendants: false });

    private observer: ResizeObserver | undefined;

    private observed: Element | null = null;

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));

        // The label sits in the filled part, which clips what overflows it: at 5 % of a 20rem bar, "5MB" lost both
        // ends. A label wider than the filled part goes right after it, on the track, when the track has room for it
        // there, 4px after it (the stylesheet). Measured whenever the filled part or the label changes size (a value, a
        // unit, the bar's width, a font). The filled part is created again when the mode changes, so it is looked up
        // after each check.
        const fill: HTMLElement | null = this.el.nativeElement.firstElementChild;
        const label = fill?.firstElementChild as HTMLElement | null;
        // jsdom, the default environment of Angular's Vitest runner, has no ResizeObserver: the label stays inside.
        if (fill != this.observed && isPlatformBrowser(this.platformId) && typeof ResizeObserver !== 'undefined') {
            this.observed = fill;
            this.observer?.disconnect();
            if (fill && label) {
                this.observer = new ResizeObserver(() => {
                    const width = label.offsetWidth;
                    const room = fill.clientWidth;
                    fill.classList.toggle('p-progressbar-label-outside', width > room && room + 4 + width <= this.el.nativeElement.clientWidth);
                });
                this.observer.observe(fill);
                this.observer.observe(label);
            }
        }
    }

    onDestroy() {
        this.observer?.disconnect();
    }

    _componentStyle = inject(ProgressBarStyle);

    get dataP() {
        return this.cn({
            determinate: this.mode === 'determinate',
            indeterminate: this.mode === 'indeterminate'
        });
    }
}

@NgModule({
    imports: [ProgressBar, SharedModule],
    exports: [ProgressBar, SharedModule]
})
export class ProgressBarModule {}
