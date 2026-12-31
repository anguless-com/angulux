import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DragDropModule } from './dragdrop';

@Component({
    imports: [DragDropModule],
    template: `
        <div class="item" aglDraggable="files" [aglDraggableDisabled]="fixed()" [dragHandle]="handle()" dragEffect="move" (onDragStart)="log.push('start')" (onDragEnd)="log.push('end')">
            <span class="handle"><i>=</i></span>
            <span class="words">File</span>
            <div class="inner" aglDraggable="parts" (onDragStart)="log.push('inner')">Part</div>
        </div>
        <div class="files" [aglDroppable]="['files', 'mail']" [aglDroppableDisabled]="closed()" dropEffect="move" (onDragEnter)="log.push('enter')" (onDragLeave)="log.push('leave')" (onDrop)="log.push('drop')"><p>Here</p></div>
        <div class="parts" aglDroppable="parts" (onDragEnter)="log.push('parts')" (onDrop)="log.push('parts')">There</div>
    `
})
class Host {
    fixed = signal(false);
    handle = signal<string | undefined>(undefined);
    closed = signal(false);
    log: string[] = [];
}

describe('DragDrop', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const dataTransfer = new DataTransfer();
        const find = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
        const send = (selector: string, type: string) => {
            const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });

            find(selector).dispatchEvent(event);

            return event.defaultPrevented;
        };

        return { fixture, host: fixture.componentInstance, find, send, dataTransfer };
    }

    it('drags the element and drops it on one with the same scope', async () => {
        const { fixture, host, find, send, dataTransfer } = await setup();

        expect(find('.item').draggable).toBeTrue();
        send('.item', 'dragstart');
        expect(dataTransfer.getData('text')).toBe('');
        expect(send('.files', 'dragenter')).toBeTrue();
        expect(send('.files', 'dragover')).toBeTrue();
        await fixture.whenStable();
        expect(find('.files').classList).toContain('p-draggable-enter');
        expect(send('.files', 'drop')).toBeTrue();
        send('.item', 'dragend');
        await fixture.whenStable();
        expect(find('.files').className).toBe('files');
        expect(host.log).toEqual(['start', 'enter', 'drop', 'end']);
    });

    it('is not taken where it does not belong', async () => {
        const { host, send } = await setup();

        send('.item', 'dragstart');
        expect([send('.parts', 'dragenter'), send('.parts', 'dragover'), send('.parts', 'drop')]).toEqual([false, false, false]);
        send('.item', 'dragend');
        expect(host.log).toEqual(['start', 'end']);
    });

    it('is over the element until it leaves all of it', async () => {
        const { host, send } = await setup();

        send('.item', 'dragstart');
        send('.files', 'dragenter');
        send('.files p', 'dragenter');
        send('.files', 'dragleave');
        expect(host.log).toEqual(['start', 'enter']);
        send('.files p', 'dragleave');
        expect(host.log).toEqual(['start', 'enter', 'leave']);
        send('.item', 'dragend');
    });

    it('is dragged by its handle, and by what is in the handle', async () => {
        const { host, find, send } = await setup((host) => host.handle.set('.handle'));
        const press = (selector: string) => find(selector).dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));

        press('.words');
        expect(send('.item', 'dragstart')).toBeTrue();
        press('.handle i');
        expect(send('.item', 'dragstart')).toBeFalse();
        expect(host.log).toEqual(['start']);
        send('.item', 'dragend');
    });

    it('leaves a drag of an element in it to that one', async () => {
        const { host, send } = await setup();

        send('.inner', 'dragstart');
        send('.parts', 'dragenter');
        send('.parts', 'drop');
        expect(host.log).toEqual(['inner', 'parts', 'parts']);
        send('.inner', 'dragend');
    });

    it('stays where it is when it is out of use, and is not taken by what is', async () => {
        const { fixture, host, find, send } = await setup((host) => {
            host.fixed.set(true);
            host.closed.set(true);
        });

        expect(find('.item').draggable).toBeFalse();
        send('.item', 'dragstart');
        expect(host.log).toEqual([]);
        host.fixed.set(false);
        await fixture.whenStable();
        send('.item', 'dragstart');
        expect(send('.files', 'dragenter')).toBeFalse();
        expect(host.log).toEqual(['start']);
        send('.item', 'dragend');
    });
});
