import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, inject, Input, NgModule, numberAttribute, TemplateRef, ViewEncapsulation } from '@angular/core';
import { uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import type { MeterGroupIconTemplateContext, MeterGroupLabelTemplateContext, MeterGroupMeterTemplateContext, MeterGroupPassThrough, MeterItem } from '@anguless/angulux/types/metergroup';
import { MeterGroupStyle } from './style/metergroupstyle';

/**
 * MeterGroup shows how much of a whole its parts take, one after the other on one bar.
 *
 * For a screen reader the bar is a meter: `ariaLabel` or `ariaLabelledBy` says what it measures,
 * and without them the list of its parts does.
 * @group Components
 */
@Component({
    selector: 'agl-meterGroup, agl-metergroup, agl-meter-group',
    imports: [NgTemplateOutlet, Bind],
    template: `
        <ng-template #labels>
            @if (labelTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: labelContext()" />
            } @else {
                <ol [id]="labelsId" [class]="cx('labelList')" [aglBind]="ptm('labelList')" [attr.data-p]="labelOrientation">
                    @for (item of value; track $index) {
                        <li [class]="cx('label')" [aglBind]="ptm('label')">
                            @if (iconTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: item, icon: item.icon }" />
                            } @else if (item.icon) {
                                <i [class]="cn(item.icon, cx('labelIcon'))" [aglBind]="ptm('labelIcon')" [style.color]="item.color" aria-hidden="true"></i>
                            } @else {
                                <span [class]="cx('labelMarker')" [aglBind]="ptm('labelMarker')" [style.background-color]="item.color"></span>
                            }
                            <span [class]="cx('labelText')" [aglBind]="ptm('labelText')">{{ item.label }} ({{ percentValue(item.value) }})</span>
                        </li>
                    }
                </ol>
            }
        </ng-template>

        @if (labelPosition === 'start') {
            <ng-container *ngTemplateOutlet="labels" />
        }
        @if (startTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: labelContext()" />
        }
        <div
            [class]="cx('meters')"
            [aglBind]="ptm('meters')"
            [attr.data-p]="orientation"
            role="meter"
            [attr.aria-label]="ariaLabel"
            [attr.aria-labelledby]="ariaLabelledBy ?? (ariaLabel || labelTemplate() ? null : labelsId)"
            [attr.aria-valuemin]="min"
            [attr.aria-valuemax]="max"
            [attr.aria-valuenow]="valueNow()"
            [attr.aria-valuetext]="totalPercent() + '%'"
        >
            @for (item of value; track $index) {
                @if (meterTemplate(); as template) {
                    <ng-container
                        *ngTemplateOutlet="template; context: { $implicit: item, index: $index, orientation: orientation, class: cx('meter'), size: percentValue(item.value), totalPercent: totalPercent(), dataP: orientation }"
                    />
                } @else if (item.value && item.value > 0) {
                    <span
                        [class]="cx('meter')"
                        [attr.data-p]="orientation"
                        [aglBind]="ptm('meter')"
                        [style.background-color]="item.color"
                        [style.width.%]="orientation === 'horizontal' ? share($index) : null"
                        [style.height.%]="orientation === 'vertical' ? share($index) : null"
                    ></span>
                }
            }
        </div>
        @if (endTemplate(); as template) {
            <ng-container *ngTemplateOutlet="template; context: labelContext()" />
        }
        @if (labelPosition === 'end') {
            <ng-container *ngTemplateOutlet="labels" />
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [MeterGroupStyle, { provide: PARENT_INSTANCE, useExisting: MeterGroup }],
    host: {
        '[attr.data-p]': 'orientation',
        '[class]': "cn(cx('root'), styleClass)"
    },
    hostDirectives: [Bind]
})
export class MeterGroup extends BaseComponent<MeterGroupPassThrough> {
    componentName = 'MeterGroup';

    _componentStyle = inject(MeterGroupStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * The parts.
     * @group Props
     */
    @Input() value: MeterItem[] | undefined;
    /**
     * Where the whole begins.
     * @defaultValue 0
     * @group Props
     */
    @Input({ transform: numberAttribute }) min: number = 0;
    /**
     * Where the whole ends.
     * @defaultValue 100
     * @group Props
     */
    @Input({ transform: numberAttribute }) max: number = 100;
    /**
     * Direction of the bar.
     * @defaultValue horizontal
     * @group Props
     */
    @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
    /**
     * Whether the list of the parts comes before the bar or after it.
     * @defaultValue end
     * @group Props
     */
    @Input() labelPosition: 'start' | 'end' = 'end';
    /**
     * Direction of the list of the parts.
     * @defaultValue horizontal
     * @group Props
     */
    @Input() labelOrientation: 'horizontal' | 'vertical' | undefined = 'horizontal';
    /**
     * Style class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    @Input() styleClass: string | undefined;
    /**
     * What the bar is called for a screen reader.
     * @group Props
     */
    @Input() ariaLabel: string | undefined;
    /**
     * Id of the element that names the bar for a screen reader.
     * @group Props
     */
    @Input() ariaLabelledBy: string | undefined;
    /**
     * In place of the list of the parts.
     * @param {MeterGroupLabelTemplateContext} context - label context.
     * @see {@link MeterGroupLabelTemplateContext}
     * @group Templates
     */
    labelTemplate = contentChild<TemplateRef<MeterGroupLabelTemplateContext>>('label', { descendants: false });
    /**
     * In place of a part of the bar.
     * @param {MeterGroupMeterTemplateContext} context - meter context.
     * @see {@link MeterGroupMeterTemplateContext}
     * @group Templates
     */
    meterTemplate = contentChild<TemplateRef<MeterGroupMeterTemplateContext>>('meter', { descendants: false });
    /**
     * What stands after the bar.
     * @param {MeterGroupLabelTemplateContext} context - end context.
     * @see {@link MeterGroupLabelTemplateContext}
     * @group Templates
     */
    endTemplate = contentChild<TemplateRef<MeterGroupLabelTemplateContext>>('end', { descendants: false });
    /**
     * What stands before the bar.
     * @param {MeterGroupLabelTemplateContext} context - start context.
     * @see {@link MeterGroupLabelTemplateContext}
     * @group Templates
     */
    startTemplate = contentChild<TemplateRef<MeterGroupLabelTemplateContext>>('start', { descendants: false });
    /**
     * In place of the mark of a part in the list.
     * @param {MeterGroupIconTemplateContext} context - icon context.
     * @see {@link MeterGroupIconTemplateContext}
     * @group Templates
     */
    iconTemplate = contentChild<TemplateRef<MeterGroupIconTemplateContext>>('icon', { descendants: false });

    protected labelsId = uuid('pn_id_') + '_labels';

    protected labelContext(): MeterGroupLabelTemplateContext {
        return { $implicit: this.value ?? [], totalPercent: this.totalPercent(), percentages: this.sums() };
    }

    /** The sums of the values up to each part. */
    private sums(): number[] {
        let sum = 0;

        return (this.value ?? []).map((item) => (sum += item.value || 0));
    }

    /** How far on the bar a value is, from 0 to 100. */
    private percent(value: number): number {
        // Where nothing lies between the two ends, every value is the whole.
        return this.max === this.min ? 100 : Math.max(0, Math.min(100, ((value - this.min) / (this.max - this.min)) * 100));
    }

    protected percentValue(value: number = 0): string {
        return Math.round(this.percent(value)) + '%';
    }

    /** What a part takes of the bar: from where the one before it ends. Together they never take more than there is. */
    protected share(index: number): number {
        const sums = this.sums();

        return this.percent(sums[index]) - (index ? this.percent(sums[index - 1]) : 0);
    }

    protected totalPercent(): number {
        return Math.round(this.percent(this.sums().pop() ?? this.min));
    }

    protected valueNow(): number {
        return Math.max(this.min, Math.min(this.max, this.sums().pop() ?? this.min));
    }
}

@NgModule({
    imports: [MeterGroup, SharedModule],
    exports: [MeterGroup, SharedModule]
})
export class MeterGroupModule {}
