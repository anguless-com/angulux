import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Badge } from '@anguless/angulux/badge';
import { OverlayBadge } from './overlaybadge';

@Component({
    imports: [OverlayBadge],
    template: `
        <agl-overlaybadge [value]="value()" [severity]="severity()" [badgeSize]="badgeSize()" [size]="size()" [dt]="tokens" [badgeDisabled]="disabled()" styleClass="mine" [style]="{ color: 'rgb(1, 2, 3)' }" [pt]="{ root: { 'data-test': 'root' }, pcBadge: { root: { 'data-test': 'badge' } } }">
            <i class="icon"></i>
        </agl-overlaybadge>
    `
})
class Host {
    value = signal<string | number | null>('4');
    severity = signal<'danger' | null>(null);
    badgeSize = signal<'small' | 'large' | 'xlarge' | null>(null);
    size = signal<'small' | 'large' | 'xlarge' | null>(null);
    disabled = signal(false);
    tokens = { root: { fontWeight: '900' } };
}

describe('OverlayBadge', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();
        const root: HTMLElement = fixture.nativeElement.querySelector('div');

        return { fixture, host: fixture.componentInstance, root, badge: root.querySelector('agl-badge') as HTMLElement };
    }

    it('holds what the badge is pinned to, and the badge after it', async () => {
        const { root, badge } = await setup();

        expect(root.className).toBe('p-overlaybadge');
        expect(root.firstElementChild?.className).toBe('icon');
        expect(root.lastElementChild).toBe(badge);
        expect(badge.textContent?.trim()).toBe('4');
    });

    it('gives the badge the tokens of its own', async () => {
        const { fixture, host } = await setup();

        expect(fixture.debugElement.query(By.directive(Badge)).componentInstance.dt()).toBe(host.tokens);
    });

    it('gives the badge its value, its color and its size', async () => {
        const { fixture, host, badge } = await setup();

        host.value.set(12);
        host.severity.set('danger');
        host.badgeSize.set('large');
        await fixture.whenStable();
        expect(badge.textContent?.trim()).toBe('12');
        expect(badge.classList).toContain('p-badge-danger');
        expect(badge.classList).toContain('p-badge-lg');

        host.value.set(null);
        await fixture.whenStable();
        expect(badge.classList).toContain('p-badge-dot');
    });

    it('takes the size by its old name too, and the new one before it', async () => {
        const { fixture, host, badge } = await setup();

        host.size.set('xlarge');
        await fixture.whenStable();
        expect(badge.classList).toContain('p-badge-xl');

        host.badgeSize.set('small');
        await fixture.whenStable();
        expect(badge.classList).toContain('p-badge-sm');
        expect(badge.classList).not.toContain('p-badge-xl');
    });

    it('hides the badge, and not what it is pinned to', async () => {
        const { fixture, host, root, badge } = await setup();

        host.disabled.set(true);
        await fixture.whenStable();
        expect(badge.style.display).toBe('none');
        expect(root.style.display).toBe('');
    });

    it('puts class and style on the badge, and attributes where they are asked for', async () => {
        const { root, badge } = await setup();

        expect(badge.classList).toContain('mine');
        expect(badge.style.color).toBe('rgb(1, 2, 3)');
        expect(root.dataset['test']).toBe('root');
        expect(badge.dataset['test']).toBe('badge');
    });
});
