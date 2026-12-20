import { By } from '@angular/platform-browser';

describe('App', () => {
    it('styles the select', () => {
        expect(fixture.debugElement.query(By.css('.p-select'))).toBeTruthy();
        const button = fixture.nativeElement.querySelector('[data-pc-name="button"]');
        expect(button.classList.contains('p-disabled')).toBe(true);
        expect(button.getAttribute('data-p-disabled')).toBe('true');
        expect(button.classList).toContain('p-button-loading');
        expect(button).toHaveClass('p-button p-4');
        expect(button.closest('.p-datatable')).toBeTruthy();
        expect(document.querySelectorAll(`.p-toast-message-${severity}`).length).toBe(1);
    });
});
