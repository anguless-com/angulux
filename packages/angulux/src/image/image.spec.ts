import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { waitUntil } from '../spec-helpers';
import { Image } from './image';

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

@Component({
    imports: [Image],
    template: `
        <agl-image [src]="src()" alt="Sunset" width="200" height="100" imageClass="mine" [preview]="preview()" (onShow)="log.push('show')" (onHide)="log.push('hide')" (onImageError)="log.push('error')">
            @if (template()) {
                <ng-template #preview let-class="class" let-style="style" let-previewCallback="previewCallback"><img class="own" alt="Own" [class]="class" [style]="style" [src]="src()" (click)="previewCallback()" (keydown.enter)="previewCallback()" /></ng-template>
            }
        </agl-image>
    `
})
class Host {
    src = signal(PIXEL);
    preview = signal(true);
    template = signal(false);
    log: string[] = [];
}

describe('Image', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        const image: HTMLElement = fixture.nativeElement.querySelector('agl-image');
        const layer = () => document.querySelector('[role=dialog]') as HTMLElement;
        const button = (name: string) => layer().querySelector(`button[aria-label="${name}"]`) as HTMLElement;
        const press = async (name: string) => {
            button(name).click();
            await fixture.whenStable();
        };
        const open = async () => {
            (image.querySelector('button') as HTMLElement).click();
            await waitUntil(() => fixture.componentInstance.log.at(-1) === 'show', fixture);
            await waitUntil(() => layer().dataset['phase'] !== 'enter', fixture);
        };
        const closed = () => waitUntil(() => fixture.componentInstance.log.at(-1) === 'hide', fixture);

        return { fixture, host: fixture.componentInstance, image, layer, button, press, open, closed };
    }

    it('is an image, with a button that says what it opens', async () => {
        const { fixture, host, image } = await setup();
        const img = image.querySelector('img') as HTMLImageElement;

        expect([img.alt, img.width, img.height, img.className]).toEqual(['Sunset', 200, 100, 'mine']);
        expect(image.querySelector('button')?.getAttribute('aria-label')).toBe('Zoom Image: Sunset');
        host.preview.set(false);
        await fixture.whenStable();
        expect(image.querySelector('button')).toBeNull();
        host.src.set('data:image/gif;base64,none');
        await waitUntil(() => host.log.includes('error'), fixture);
        expect(host.log).toEqual(['error']);
    });

    it('opens over the page, and takes the focus', async () => {
        const { layer, button, open } = await setup();

        await open();
        expect([layer().getAttribute('aria-label'), layer().getAttribute('aria-modal')]).toEqual(['Sunset', 'true']);
        expect((layer().querySelector('img') as HTMLImageElement).alt).toBe('Sunset');
        expect(document.activeElement).toBe(button('Close'));
    });

    it('closes with its button, with Escape and with a click beside the image, and gives the focus back', async () => {
        const { host, image, layer, press, open, closed } = await setup();
        const ways = [() => press('Close'), () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })), () => layer().click()];

        for (const way of ways) {
            await open();
            way();
            await closed();
            expect(layer()).toBeNull();
            expect(document.activeElement).toBe(image.querySelector('button'));
        }
        expect(host.log.length).toBe(6);
    });

    it('stays open on a click on the image or beside a button', async () => {
        const { host, layer, open, fixture } = await setup();

        await open();
        (layer().querySelector('img') as HTMLElement).click();
        (layer().querySelector('div.p-image-toolbar') as HTMLElement).click();
        await fixture.whenStable();
        expect(host.log).toEqual(['show']);
    });

    it('turns the image and makes it larger, to an end that can be reached', async () => {
        const { layer, button, press, open, closed } = await setup();
        const transform = () => (layer().querySelector('img') as HTMLElement).style.transform;

        await open();
        await press('Rotate Right');
        expect(transform()).toBe('rotate(90deg) scale(1)');
        for (let times = 0; times < 7; times++) await press('Zoom In');
        expect(transform()).toBe('rotate(90deg) scale(1.5)');
        expect(button('Zoom In').getAttribute('aria-disabled')).toBe('true');
        await press('Rotate Left');
        await press('Zoom Out');
        expect(transform()).toBe('rotate(0deg) scale(1.4)');
        expect(button('Zoom In').hasAttribute('aria-disabled')).toBeFalse();

        await press('Close');
        await closed();
        await open();
        expect(transform()).toBe('rotate(0deg) scale(1)');
    });

    it('opens what the application writes', async () => {
        const { host, layer, open } = await setup((host) => host.template.set(true));

        await open();
        const own = layer().querySelector('img.own') as HTMLElement;
        own.click();
        expect(own.style.transform).toBe('rotate(0deg) scale(1)');
        expect(own.classList).toContain('p-image-original');
        expect(host.log).toEqual(['show']);
    });

    it('leaves nothing on the page when it goes', async () => {
        const { fixture, layer, open } = await setup();

        await open();
        fixture.destroy();
        expect(layer()).toBeNull();
        expect(document.body.className).not.toContain('p-overflow-hidden');
    });
});
