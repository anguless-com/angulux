import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { timersDue } from '../spec-helpers';
import { PickList } from './picklist';

interface Tool {
    name: string;
    off?: boolean;
}

const tools = (names: string): Tool[] => [...names].map((name) => ({ name }));

@Component({
    imports: [PickList],
    template: `
        <div [dir]="dir()">
            <agl-picklist
                [source]="source()"
                [target]="target()"
                (sourceChange)="log.push('source ' + names($event))"
                (targetChange)="log.push('target ' + names($event))"
                sourceHeader="Available"
                targetHeader="Selected"
                [targetAriaLabel]="label()"
                [filterBy]="filterBy()"
                [sourceOptionDisabled]="off()"
                [dragdrop]="drags()"
                [keepSelection]="keep()"
                [disabled]="disabled()"
                [responsive]="responsive()"
                [breakpoint]="'99999px'"
                [showSourceControls]="controls()"
                [showTargetControls]="controls()"
                [moveToTargetProps]="{ severity: 'primary' }"
                (onMoveToTarget)="log.push('to target ' + names($any($event.items)))"
                (onMoveToSource)="log.push('to source ' + names($any($event.items)))"
                (onMoveAllToTarget)="log.push('all to target ' + names($any($event.items)))"
                (onMoveAllToSource)="log.push('all to source ' + names($any($event.items)))"
                (onSourceReorder)="log.push('reorder source ' + names($any($event.items)))"
                (onTargetReorder)="log.push('reorder target ' + names($any($event.items)))"
                (onSourceSelect)="log.push('select source ' + names($any($event.items)))"
                (onTargetSelect)="log.push('select target ' + names($any($event.items)))"
                (onSourceFilter)="log.push('filter source ' + $event.query + ' ' + $event.value!.length)"
                (onTargetFilter)="log.push('filter target ' + $event.query + ' ' + $event.value!.length)"
            >
                @if (custom()) {
                    <ng-template #item let-tool let-index="index" let-selected="selected" let-disabled="disabled"><i>{{ index }} {{ tool.name }} {{ selected }} {{ disabled }}</i></ng-template>
                    <ng-template #sourceHeader><u>Tools</u></ng-template>
                    <ng-template #movetotargeticon let-stacked><b>{{ stacked }}</b></ng-template>
                    <ng-template #sourcefiltericon><s>?</s></ng-template>
                    <ng-template #emptymessagetarget>None yet</ng-template>
                    <ng-template #emptyfiltermessagesource>Not found</ng-template>
                }
            </agl-picklist>
        </div>
    `
})
class Host {
    log: string[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    source = signal<Tool[]>(tools('ABCD'));
    target = signal<Tool[]>(tools('XY'));
    label = signal<string | undefined>(undefined);
    filterBy = signal<string | undefined>(undefined);
    off = signal<string | ((tool: Tool) => boolean) | undefined>(undefined);
    drags = signal(false);
    keep = signal(false);
    disabled = signal(false);
    responsive = signal(false);
    controls = signal(true);
    custom = signal(false);
    list = viewChild.required<PickList<Tool>>(PickList);

    names(tools: Tool[]): string {
        return tools.map(({ name }) => name).join('');
    }
}

describe('PickList', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const host = fixture.componentInstance;
        const root = fixture.nativeElement.querySelector('agl-picklist') as HTMLElement;
        const lists = () => [...root.querySelectorAll('ul')] as HTMLElement[];
        const options = (list: number) => [...lists()[list].querySelectorAll<HTMLElement>('[role=option]')];
        const texts = (list: number) => options(list).map((item) => item.textContent!.trim());
        /** What is in both lists. */
        const state = () => `${texts(0).join('')} ${texts(1).join('')}`;
        const chosen = (list: number) =>
            options(list)
                .filter((item) => item.getAttribute('aria-selected') === 'true')
                .map((item) => item.textContent!.trim())
                .join('');
        const button = (name: string, at = 0) => root.querySelectorAll(`button[aria-label="${name}"]`)[at] as HTMLButtonElement;
        const status = (list: number) => root.querySelectorAll('agl-listbox > [role=status]')[list].textContent;
        const click = async (element: Element) => {
            element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            await fixture.whenStable();
        };
        const press = async (name: string, at = 0) => click(button(name, at));
        const choose = async (list: number, names: string) => {
            for (const name of names) await click(options(list).find((item) => item.textContent!.trim() === name)!);
        };
        const type = async (list: number, text: string) => {
            const field = root.querySelectorAll('input')[list];

            field.value = text;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            await fixture.whenStable();
        };

        return { fixture, host, root, lists, options, texts, state, chosen, button, status, click, press, choose, type };
    }

    it('moves what is chosen to the other list and back, in the order of the list', async () => {
        const { host, state, button, choose, press, chosen, status } = await setup();

        expect(button('Move to Target').disabled).toBeTrue();
        await choose(0, 'CA');
        await press('Move to Target');
        expect(state()).toBe('BD XYAC');
        expect(host.log).toEqual(['select source C', 'select source CA', 'source BD', 'target XYAC', 'to target AC']);
        expect(chosen(0) + chosen(1)).toBe('');
        expect(status(1)).toBe('A 3 / 4, C 4 / 4');

        await choose(1, 'X');
        await press('Move to Source');
        expect(state()).toBe('BDX YAC');
        expect(host.log.at(-1)).toBe('to source X');
    });

    it('changes the arrays of the application each time, though it does not listen', async () => {
        const { host, choose, press } = await setup();

        await choose(0, 'A');
        await press('Move to Target');
        await choose(0, 'B');
        await press('Move to Target');
        expect(host.names(host.source()) + ' ' + host.names(host.target())).toBe('CD XYAB');
    });

    it('moves all that are seen and in use', async () => {
        const { host, state, press, type, fixture } = await setup((host) => {
            host.source.set([{ name: 'A' }, { name: 'B', off: true }, { name: 'C' }]);
            host.off.set('off');
            host.filterBy.set('name');
        });

        await press('Move All to Target');
        expect(state()).toBe('B XYAC');
        expect(host.log.at(-1)).toBe('all to target AC');
        await type(1, 'x');
        expect(host.log.at(-1)).toBe('filter target x 1');
        await press('Move All to Source');
        host.list().resetFilter();
        await fixture.whenStable();
        expect(state()).toBe('BX YAC');
        host.off.set((tool: Tool) => tool.name === 'X');
        await fixture.whenStable();
        await press('Move All to Target');
        expect(state()).toBe('X YACB');
    });

    it('moves what is chosen though a filter hides it', async () => {
        const { state, choose, press, type, host, fixture } = await setup((host) => host.filterBy.set('name'));

        await choose(0, 'A');
        await type(0, 'b');
        await choose(0, 'B');
        await press('Move to Target');
        host.list().resetFilter();
        await fixture.whenStable();
        expect(state()).toBe('CD XYAB');
    });

    it('keeps what is chosen with keepSelection, in both directions', async () => {
        const { choose, press, chosen } = await setup((host) => host.keep.set(true));

        await choose(0, 'AB');
        await press('Move to Target');
        expect(chosen(1)).toBe('AB');
        await press('Move to Source');
        expect(chosen(0)).toBe('AB');
        expect(chosen(1)).toBe('');
    });

    it('moves an item with a double click, and leaves what is chosen', async () => {
        const { host, options, state, choose, click, chosen } = await setup();

        await choose(0, 'A');

        const item = options(0)[2];

        await click(item);
        await click(item);
        await click(item);
        await click(item);
        item.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        await click(options(0)[1]);
        expect(state()).toBe('ABD XYC');
        expect(host.log).toContain('to target C');
        expect(chosen(0)).toBe('AB');
    });

    it('puts a list in another order, each with its own buttons', async () => {
        const { host, state, choose, press } = await setup();

        await choose(0, 'CD');
        await press('Move Up');
        expect(state()).toBe('ACDB XY');
        expect(host.log).toContain('reorder source CD');
        await choose(1, 'X');
        await press('Move Bottom', 1);
        expect(state()).toBe('ACDB YX');
        expect(host.log.at(-1)).toBe('reorder target X');
    });

    it('names both lists and the buttons of each', async () => {
        const { fixture, host, root } = await setup();
        const name = (element: Element) => element.getAttribute('aria-label') ?? document.getElementById(element.getAttribute('aria-labelledby') ?? '')?.textContent!.trim();
        const names = (selector: string) => [...root.querySelectorAll(selector)].map(name);

        expect(names('ul')).toEqual(['Available', 'Selected']);
        expect(names('[role=group]')).toEqual(['Available', 'Selected']);
        host.label.set('Mine');
        await fixture.whenStable();
        expect(names('ul')).toEqual(['Available', 'Mine']);
        expect(names('[role=group]')).toEqual(['Available', 'Mine']);
    });

    it('takes the focus to the list when the button has nothing more to do', async () => {
        const { lists, button, choose, press } = await setup();

        await choose(0, 'A');
        button('Move to Target').focus();
        await press('Move to Target');
        expect(document.activeElement).toBe(lists()[0]);
    });

    it('moves an item to the other list by dragging, with all that is chosen', async () => {
        const { fixture, host, options, state, choose, chosen } = await setup((host) => host.drags.set(true));
        const point = async (type: string, target: EventTarget, element: Element, share: number) => {
            const { left, top, height } = element.getBoundingClientRect();

            target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse', clientX: left + 8, clientY: top + height * share }));
            await timersDue();
        };
        const drag = async (from: Element, to: Element, share: number) => {
            await point('pointerdown', from, from, 0.5);
            await point('pointermove', from, from, 0.9);
            await point('pointermove', window, to, share);
            await point('pointerup', window, to, share);
            await fixture.whenStable();
        };

        await choose(0, 'AC');
        await drag(options(0)[0], options(1)[1], 0.2);
        expect(state()).toBe('BD XACY');
        expect(host.log.slice(-3)).toEqual(['source BD', 'target XACY', 'to target AC']);
        expect(host.names(host.target())).toBe('XACY');
        expect(chosen(1)).toBe('');
        await drag(options(1)[3], options(1)[0], 0.2);
        expect(state()).toBe('BD YXAC');
        expect(host.log.at(-1)).toBe('reorder target Y');
        await drag(options(1)[0], options(0)[1], 0.8);
        expect(state()).toBe('BDY XAC');
        expect(host.log.at(-1)).toBe('to source Y');
    });

    it('is out of use with disabled', async () => {
        const { root, options, state } = await setup((host) => host.disabled.set(true));

        expect([...root.querySelectorAll('button')].every((button) => button.disabled)).toBeTrue();
        options(0)[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        expect(state()).toBe('ABCD XY');
    });

    it('puts the lists under one another with responsive, and tells the icons', async () => {
        const { fixture, host, root, button } = await setup((host) => host.custom.set(true));

        expect(button('Move to Target').textContent!.trim()).toBe('false');
        host.responsive.set(true);
        await fixture.whenStable();
        expect(root.className).toContain('p-picklist-stacked');
        expect(button('Move to Target').textContent!.trim()).toBe('true');
    });

    it('shows the content of the templates, and leaves out what is not wanted', async () => {
        const { fixture, host, root, texts, type, button } = await setup((host) => {
            host.custom.set(true);
            host.filterBy.set('name');
            host.target.set([]);
        });

        expect(texts(0)[1]).toBe('1 B false false');
        expect(texts(1)).toEqual(['None yet']);
        expect(root.querySelector('u')!.textContent).toBe('Tools');
        expect(root.querySelectorAll('s').length).toBe(1);
        expect(button('Move to Target').className).not.toContain('p-button-secondary');
        expect(button('Move to Source').className).toContain('p-button-secondary');
        await type(0, 'q');
        expect(texts(0)).toEqual(['Not found']);
        expect(host.log).toEqual(['filter source q 0']);
        host.controls.set(false);
        await fixture.whenStable();
        expect(root.querySelectorAll('button').length).toBe(4);
    });
});
