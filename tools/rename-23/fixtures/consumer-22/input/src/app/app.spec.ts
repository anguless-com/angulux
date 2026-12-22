import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';

describe('App', () => {
    it('renders the select and the button', async () => {
        const fixture = TestBed.createComponent(App);
        await fixture.whenStable();
        expect(fixture.debugElement.query(By.css('.p-select'))).toBeTruthy();
        const button: HTMLElement = fixture.nativeElement.querySelector('[data-pc-name="button"]');
        expect(button.classList).toContain('p-button-sm');
        expect(button.classList).toContain('p-mine');
        expect(document.querySelector("[data-pc-section=\"root\"]")).toBeTruthy();
        // The select has no filter, so nothing answers to its pass-through key; the app runs this test on 22 and on 23.
        expect(fixture.debugElement.query(By.css('[data-pc-name="pcfilter"]'))).toBeNull();
    });
});
