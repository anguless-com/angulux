import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RatingRateEvent } from '@anguless/angulux/types/rating';
import { timersDue } from '../spec-helpers';
import { Rating } from './rating';

@Component({
    imports: [FormsModule, Rating],
    template: `
        <agl-rating
            aria-label="Food"
            [(ngModel)]="value"
            [stars]="stars()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            [name]="name()"
            [autofocus]="autofocus()"
            [iconOnClass]="iconOn()"
            (onRate)="rates.push($event)"
            (onFocus)="log.push('focus')"
            (onBlur)="log.push('blur')"
        >
            @if (icons()) {
                <ng-template #onicon let-star let-class="class"
                    ><b [class]="class">{{ star }}</b></ng-template
                >
                <ng-template #officon let-star let-class="class"
                    ><i [class]="class">{{ star }}</i></ng-template
                >
            }
        </agl-rating>
    `
})
class Host {
    value = signal<number | null>(null);
    stars = signal(5);
    readonly = signal(false);
    disabled = signal(false);
    name = signal('');
    autofocus = signal(false);
    iconOn = signal<string | undefined>(undefined);
    icons = signal(false);
    rates: RatingRateEvent[] = [];
    log: string[] = [];
}

@Component({
    imports: [ReactiveFormsModule, Rating],
    template: `<agl-rating [formControl]="control" />`
})
class FormHost {
    control = new FormControl<number | null>(null, Validators.required);
}

describe('Rating', () => {
    async function setup(start: (host: Host) => void = () => {}) {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        start(fixture.componentInstance);
        await fixture.whenStable();
        await fixture.whenStable();
        const rating: HTMLElement = fixture.nativeElement.querySelector('agl-rating');
        const radios = () => [...rating.querySelectorAll('input')];
        const given = () => rating.querySelectorAll('label.p-rating-option-active').length;
        const press = async (star: number) => {
            rating.querySelectorAll('label')[star - 1].click();
            await fixture.whenStable();
        };

        return { fixture, host: fixture.componentInstance, rating, radios, given, press };
    }

    it('is a named group of radio buttons that belong together, each with its own value and name', async () => {
        const { rating, radios } = await setup();

        expect(rating.getAttribute('role')).toBe('radiogroup');
        expect(rating.getAttribute('aria-label')).toBe('Food');
        expect(radios().map((radio) => radio.value)).toEqual(['1', '2', '3', '4', '5']);
        expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
        expect(radios()[0].name).not.toBe('');
        expect(radios().map((radio) => radio.getAttribute('aria-label'))).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars']);
    });

    it('gives the stars up to the one that is pressed, and takes them back when it is pressed again', async () => {
        const { host, radios, given, press } = await setup();

        await press(3);
        expect([host.value(), given(), radios()[2].checked]).toEqual([3, 3, true]);
        await press(4);
        expect([host.value(), given()]).toEqual([4, 4]);
        await press(4);
        expect([host.value(), given(), radios().some((radio) => radio.checked)]).toEqual([null, 0, false]);
        expect(host.rates.map(({ value }) => value)).toEqual([3, 4, null]);
    });

    it('takes the stars back with Space on the one that is chosen, and leaves the others to the browser', async () => {
        const { fixture, host, radios } = await setup((host) => host.value.set(2));
        const space = async (star: number) => {
            const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true });

            radios()[star - 1].dispatchEvent(event);
            await fixture.whenStable();

            return event.defaultPrevented;
        };

        expect(await space(4)).toBeFalse();
        expect(host.value()).toBe(2);
        expect(await space(2)).toBeTrue();
        expect(host.value()).toBeNull();
    });

    it('draws the value the application gives it, and the number of stars it asks for later', async () => {
        const { fixture, host, radios, given } = await setup((host) => host.value.set(2));

        expect(given()).toBe(2);
        host.stars.set(10);
        host.value.set(7);
        await fixture.whenStable();
        await fixture.whenStable();
        expect([radios().length, given()]).toEqual([10, 7]);
    });

    it('does not change when it is only to be read', async () => {
        const { host, rating, radios, given, press } = await setup((host) => {
            host.value.set(2);
            host.readonly.set(true);
        });

        await press(4);
        expect([host.value(), given(), radios()[1].checked, radios()[3].checked]).toEqual([2, 2, true, false]);
        expect(rating.getAttribute('aria-readonly')).toBe('true');
        expect(host.rates).toEqual([]);
    });

    it('does not change while it is disabled', async () => {
        const { host, rating, radios, press } = await setup((host) => host.disabled.set(true));

        await press(4);
        expect(host.value()).toBeNull();
        expect(radios().every((radio) => radio.disabled)).toBeTrue();
        expect(rating.classList).toContain('p-disabled');
    });

    it('gives focus to one star, the one that is chosen', async () => {
        const { radios } = await setup((host) => {
            host.value.set(3);
            host.autofocus.set(true);
        });

        await timersDue();
        expect(radios().indexOf(document.activeElement as HTMLInputElement)).toBeLessThan(3);
        expect(radios()).toContain(document.activeElement as HTMLInputElement);
    });

    it('says when it gets focus and loses it', async () => {
        const { host, radios } = await setup();

        radios()[0].dispatchEvent(new FocusEvent('focus'));
        radios()[0].dispatchEvent(new FocusEvent('blur'));
        expect(host.log).toEqual(['focus', 'blur']);
    });

    it('takes a name, a class for its icon and icons of the application', async () => {
        const { fixture, host, rating, radios } = await setup((host) => {
            host.value.set(2);
            host.name.set('food');
            host.iconOn.set('pi pi-heart');
        });

        expect(radios()[0].name).toBe('food');
        expect(rating.querySelectorAll('span.p-rating-on-icon.pi-heart').length).toBe(2);
        host.icons.set(true);
        await fixture.whenStable();
        expect([...rating.querySelectorAll('b')].map((icon) => icon.textContent)).toEqual(['1', '2']);
        expect([...rating.querySelectorAll('i.p-rating-off-icon')].map((icon) => icon.textContent)).toEqual(['3', '4', '5']);
    });

    it('tells a form what it holds, and shows that a value is missing once it was visited', async () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(FormHost);
        await fixture.whenStable();
        const { control } = fixture.componentInstance;
        const rating: HTMLElement = fixture.nativeElement.querySelector('agl-rating');

        expect(rating.getAttribute('aria-required')).toBe('true');
        expect(rating.hasAttribute('aria-invalid')).toBeFalse();
        rating.querySelector('input')?.dispatchEvent(new FocusEvent('blur'));
        await fixture.whenStable();
        expect(control.touched).toBeTrue();
        expect(rating.getAttribute('aria-invalid')).toBe('true');
        expect(rating.querySelectorAll('[class~=p-invalid]').length).toBe(5);

        rating.querySelectorAll('label')[1].click();
        await fixture.whenStable();
        expect([control.value, control.valid]).toEqual([2, true]);
        control.disable();
        await fixture.whenStable();
        expect(rating.classList).toContain('p-disabled');
    });
});
