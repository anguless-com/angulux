import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MeterItem } from '@anguless/angulux/types/metergroup';
import { MeterGroup } from './metergroup';

@Component({
    imports: [MeterGroup],
    template: `
        <agl-metergroup
            style="width: 200px; height: 200px"
            [value]="value()"
            [min]="min()"
            [max]="max()"
            [orientation]="orientation()"
            [labelPosition]="labelPosition()"
            [ariaLabel]="ariaLabel()"
            [pt]="{ root: { 'data-test': 'root' }, labelText: 'my-text' }"
        >
            @if (templates()) {
                <ng-template #start let-total="totalPercent">{{ total }}% used</ng-template>
                <ng-template #end let-percentages="percentages">{{ percentages.join() }}</ng-template>
                <ng-template #meter let-item let-class="class" let-size="size"
                    ><b [class]="class" [style.width]="size">{{ item.label }}</b></ng-template
                >
                <ng-template #icon let-item
                    ><i>{{ item.value }}</i></ng-template
                >
            }
        </agl-metergroup>
    `
})
class Host {
    value = signal<MeterItem[] | undefined>([{ label: 'Apps', value: 20, color: 'rgb(1, 2, 3)', icon: 'pi pi-table' }, { label: 'Mail', value: 30 }, { label: 'Nothing' }]);
    min = signal(0);
    max = signal(100);
    orientation = signal<'horizontal' | 'vertical'>('horizontal');
    labelPosition = signal<'start' | 'end'>('end');
    ariaLabel = signal<string | undefined>(undefined);
    templates = signal(false);
}

describe('MeterGroup', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const group: HTMLElement = fixture.nativeElement.querySelector('agl-metergroup');
        const bar = group.querySelector('[role=meter]') as HTMLElement;

        return { fixture, host: fixture.componentInstance, group, bar, sizes: () => [...bar.children].map((part) => (part as HTMLElement).style.width || (part as HTMLElement).style.height) };
    }

    it('is a meter with its sum, named by the list of its parts, which can be read', async () => {
        const { fixture, host, group, bar } = await setup();
        const read = (names: string[]) => names.map((name) => bar.getAttribute(name));
        const list = group.querySelector('ol') as HTMLElement;

        expect(read(['aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'])).toEqual(['0', '100', '50', '50%']);
        expect(bar.getAttribute('aria-labelledby')).toBe(list.id);
        expect(bar.contains(list)).toBeFalse();
        expect([...list.children].map((item) => item.textContent?.trim())).toEqual(['Apps (20%)', 'Mail (30%)', 'Nothing (0%)']);

        host.ariaLabel.set('Space');
        await fixture.whenStable();
        expect(read(['aria-label', 'aria-labelledby'])).toEqual(['Space', null]);
    });

    it('gives each part its share, also of a whole that does not begin at zero, and never more than there is', async () => {
        const { fixture, host, bar, sizes } = await setup();

        expect(sizes()).toEqual(['20%', '30%']);
        host.min.set(10);
        host.max.set(110);
        await fixture.whenStable();
        expect(sizes()).toEqual(['10%', '30%']);
        expect(bar.getAttribute('aria-valuetext')).toBe('40%');
        host.min.set(0);
        host.max.set(40);
        await fixture.whenStable();
        expect(sizes()).toEqual(['50%', '50%']);
        expect(bar.getAttribute('aria-valuenow')).toBe('40');
    });

    it('stands up, as high as it is', async () => {
        const { bar, sizes } = await setup((host) => host.orientation.set('vertical'));

        expect(sizes()).toEqual(['20%', '30%']);
        expect(bar.getBoundingClientRect().height).toBe(200);
        expect((bar.firstElementChild as HTMLElement).getBoundingClientRect().height).toBe(40);
    });

    it('puts the list where it is asked for, and has none for nothing', async () => {
        const { fixture, host, group, bar } = await setup((host) => host.labelPosition.set('start'));

        expect(group.firstElementChild?.tagName).toBe('OL');
        host.value.set(undefined);
        await fixture.whenStable();
        expect([bar.children.length, bar.getAttribute('aria-valuenow'), group.querySelectorAll('li').length]).toEqual([0, '0', 0]);
    });

    it('colors the parts, and draws what the application writes for them', async () => {
        const { group, bar, fixture, host } = await setup();

        expect((bar.firstElementChild as HTMLElement).style.backgroundColor).toBe('rgb(1, 2, 3)');
        expect((group.querySelector('i.pi-table') as HTMLElement).style.color).toBe('rgb(1, 2, 3)');
        host.templates.set(true);
        await fixture.whenStable();
        expect(group.textContent).toContain('50% used');
        expect(group.textContent).toContain('20,50,50');
        expect([...bar.querySelectorAll('b.p-metergroup-meter')].map((part) => part.textContent)).toEqual(['Apps', 'Mail', 'Nothing']);
        expect(group.querySelector('li i')?.textContent).toBe('20');
        expect(group.dataset['test']).toBe('root');
        expect(group.querySelector('.my-text')).not.toBeNull();
    });
});
