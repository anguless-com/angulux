import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FloatLabel } from './floatlabel';

@Component({
    imports: [FloatLabel],
    template: `
        <agl-floatlabel [variant]="variant()" class="mine" [pt]="{ root: { 'data-test': 'root' } }">
            <input id="field" />
            <label for="field">Name</label>
        </agl-floatlabel>
        <agl-float-label><input id="other" /><label for="other">Other</label></agl-float-label>
    `
})
class Host {
    variant = signal<'in' | 'over' | 'on'>('over');
}

describe('FloatLabel', () => {
    async function setup() {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();
        const [first, second] = fixture.nativeElement.children as HTMLCollectionOf<HTMLElement>;

        return { fixture, first, second };
    }

    it('holds the field and its label, and goes by each of its names', async () => {
        const { first, second } = await setup();

        expect(first.querySelector('label')?.htmlFor).toBe('field');
        expect(second.classList).toContain('p-floatlabel-over');
        expect(first.dataset['pcName']).toBe('floatlabel');
    });

    it('changes its place with the variant, and keeps the class of the application', async () => {
        const { fixture, first } = await setup();

        for (const variant of ['over', 'on', 'in'] as const) {
            fixture.componentInstance.variant.set(variant);
            await fixture.whenStable();
            expect([...first.classList].filter((name) => name.startsWith('p-floatlabel-'))).toEqual([`p-floatlabel-${variant}`]);
            expect(first.classList).toContain('mine');
        }
    });

    it('gives its attributes to the pass-through', async () => {
        const { first } = await setup();

        expect(first.dataset['test']).toBe('root');
    });
});
