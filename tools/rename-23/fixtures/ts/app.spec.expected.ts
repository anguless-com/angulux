import { By } from '@angular/platform-browser';

describe('App', () => {
    it('styles the select', () => {
        expect(fixture.debugElement.query(By.css('.agl-select'))).toBeTruthy();
        const button = fixture.nativeElement.querySelector('[data-agl-name="button"]');
        expect(button.classList.contains('agl-disabled')).toBe(true);
        expect(button.getAttribute('data-agl-disabled')).toBe('true');
        expect(button.classList).toContain('agl-button-loading');
        expect(button).toHaveClass('agl-button p-4');
        expect(button.closest('.agl-datatable')).toBeTruthy();
        expect(document.querySelectorAll(`.agl-toast-message-${severity}`).length).toBe(1);
    });
});
