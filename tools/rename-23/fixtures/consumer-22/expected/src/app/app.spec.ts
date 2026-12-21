import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';

describe('App', () => {
    it('renders the select and the button', async () => {
        const fixture = TestBed.createComponent(App);
        await fixture.whenStable();
        expect(fixture.debugElement.query(By.css('.agl-select'))).toBeTruthy();
        const button: HTMLElement = fixture.nativeElement.querySelector('[data-agl-name="button"]');
        expect(button.classList).toContain('agl-button-sm');
        expect(button.classList).toContain('p-mine');
        expect(document.querySelector("[data-agl-section=\"root\"]")).toBeTruthy();
        expect(fixture.debugElement.query(By.css('[data-agl-name="aglfilter"]'))).toBeTruthy();
    });
});
