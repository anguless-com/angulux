import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimesIcon } from '@anguless/angulux/icons';

@Component({
    imports: [TimesIcon],
    template: `
        <svg id="plain" data-p-icon="times" />
        <svg id="control" data-p-icon="times" role="button" tabindex="0" aria-label="Clear" />
    `
})
class IconHost {}

// Chrome listed every icon as an image with no name, next to the control it decorates (a checkbox's
// check mark, a column's sort arrows, the magnifier of a filter box). An icon is decoration.
describe('BaseIcon', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [IconHost], providers: [provideZonelessChangeDetection()] });
    });

    it('hides an icon from assistive technology', async () => {
        const fixture = TestBed.createComponent(IconHost);
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector('#plain').getAttribute('aria-hidden')).toBe('true');
    });

    it('leaves exposed an icon its template makes a control, as Password and Chip do', async () => {
        const fixture = TestBed.createComponent(IconHost);
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector('#control').hasAttribute('aria-hidden')).toBeFalse();
    });
});
