import { Component, inject, input, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { waitUntil } from '../spec-helpers';
import { DialogService } from './dialogservice';
import { DynamicDialogConfig } from './dynamicdialog-config';
import { DynamicDialogRef } from './dynamicdialog-ref';

@Component({ selector: 'spec-form', template: `<button type="button" class="save" (click)="ref.close(config.data!.id + 1)">Save {{ name() }}</button>` })
class Form {
    ref = inject(DynamicDialogRef);
    config = inject<DynamicDialogConfig<{ id: number }>>(DynamicDialogConfig);
    name = input('nothing');
}

@Component({ selector: 'spec-title', template: `<b>Title</b>` })
class Title {}

@Component({ providers: [DialogService], template: '' })
class Host {
    service = inject(DialogService);
}

describe('DynamicDialog', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();
        const dialog = () => document.querySelector('[role=dialog]') as HTMLElement;
        const open = async (config: DynamicDialogConfig = {}) => {
            const ref = fixture.componentInstance.service.open(Form, { data: { id: 4 }, inputValues: { name: 'Lan' }, header: 'Form', ...config });

            await waitUntil(() => !!dialog(), fixture);
            await waitUntil(() => dialog().dataset['phase'] !== 'enter', fixture);

            return ref as DynamicDialogRef<Form>;
        };
        const gone = () => waitUntil(() => !document.querySelector('agl-dynamicdialog'), fixture);

        return { fixture, service: fixture.componentInstance.service, dialog, open, gone };
    }

    afterEach(() => document.querySelectorAll('agl-dynamicdialog').forEach((element) => element.remove()));

    it('opens a component with its inputs, in a dialog with a name', async () => {
        const { service, dialog, open, gone } = await setup();
        const ref = await open({ width: '300px' });

        expect(dialog().textContent).toContain('Save Lan');
        expect(document.getElementById(dialog().getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Form');
        expect(dialog().offsetWidth).toBe(300);
        expect(service.getInstance(ref)?.childComponentType).toBe(Form);
        expect(service.getInstance(ref)?.data).toEqual({ id: 4 });
        ref.close();
        await gone();
        expect(service.getInstance(ref)).toBeUndefined();
    });

    it('takes the styles of the dialog as a string or as an object', async () => {
        const { dialog, open, gone } = await setup();
        for (const style of ['min-height: 200px; width: 1px', { minHeight: '200px', width: '1px' }]) {
            const ref = await open({ width: '300px', style, contentStyle: style });
            const content = dialog().querySelector<HTMLElement>('[data-pc-section=content]')!;

            expect([dialog().style.minHeight, dialog().offsetWidth, content.style.minHeight]).toEqual(['200px', 300, '200px']);
            ref.close();
            await gone();
        }
    });

    it('says once what it was closed with, and when it is off the page', async () => {
        const { dialog, open, gone } = await setup();
        const ref = await open();
        const log: unknown[] = [];

        ref.onClose.subscribe({ next: (result) => log.push(result), complete: () => log.push('closed') });
        ref.onDestroy.subscribe(() => log.push('off'));
        (dialog().querySelector('.save') as HTMLElement).click();
        ref.close('again');
        await gone();
        expect(log).toEqual([5, 'closed', 'off']);
    });

    it('is closed by a user with its button and with Escape, when it is closable', async () => {
        const { dialog, open, gone } = await setup();

        for (const way of [() => (dialog().querySelector('button[aria-label=Close]') as HTMLElement).click(), () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))]) {
            const ref = await open({ closable: true });
            const results: unknown[] = [];

            ref.onClose.subscribe((result) => results.push(result));
            way();
            await gone();
            expect(results).toEqual([undefined]);
        }
    });

    it('says when it takes the whole screen, and when it does not any more', async () => {
        const { dialog, open, gone } = await setup();
        const ref = await open({ maximizable: true });
        const log: boolean[] = [];

        ref.onMaximize.subscribe(({ maximized }) => log.push(maximized));
        for (let i = 0; i < 2; i++) (dialog().querySelector('[class~=p-dialog-maximize-button]') as HTMLElement).click();
        expect(log).toEqual([true, false]);
        ref.close();
        await gone();
    });

    it('gives the component that it opened', async () => {
        const { service, gone } = await setup();
        const ref = service.open(Form, { data: { id: 1 } }) as DynamicDialogRef<Form>;
        const loaded = new Promise<Form>((resolve) => ref.onChildComponentLoaded.subscribe(resolve));

        expect((await loaded).config.data?.id).toBe(1);
        ref.destroy();
        await gone();
    });

    it('opens a component once, unless it may be there twice', async () => {
        const { service, open, gone } = await setup();
        const refs = [await open()];

        expect(service.open(Form, {})).toBeNull();
        refs.push(await open({ duplicate: true }));
        expect(document.querySelectorAll('agl-dynamicdialog').length).toBe(2);
        refs.forEach((ref) => ref.destroy());
        await gone();
        await open().then((ref) => ref.destroy());
    });

    it('takes components for its other parts', async () => {
        const { fixture, service, dialog, open, gone } = await setup();
        const ref = await open({ templates: { header: Title }, footer: 'Last words' });

        expect(dialog().querySelector('div.p-dialog-header b')?.textContent).toBe('Title');
        expect(dialog().querySelector('div.p-dialog-footer')?.textContent).toContain('Last words');
        ref.destroy();
        await gone();
        const other = service.open(Form, { templates: { content: Title } }) as DynamicDialogRef;
        await waitUntil(() => !!dialog()?.querySelector('b'), fixture);
        expect(dialog().querySelector('.save')).toBeNull();
        other.destroy();
    });
});
