import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as fc from 'fast-check';
import { InputNumber } from './inputnumber';

/** Runs a property and fails the spec with fast-check's report: the seed and the shrunk counterexample. */
function holds<T>(property: fc.IProperty<T>, params?: fc.Parameters<T>): void {
    const details = fc.check(property, params);
    expect(details.failed).withContext(fc.defaultReportMessage(details) ?? '').toBeFalse();
}

/**
 * The number InputNumber shows must read back as the number it holds.
 *
 * Every keystroke, spin and blur goes through `parseValue(input text)`, and the text came from
 * `formatValue(value)`. If the two disagree for some locale or currency, the field silently
 * changes the value when the user merely touches it. So: for every configuration and every
 * number the configuration can display exactly, parse(format(n)) === n.
 */
describe('InputNumber properties', () => {
    let component: InputNumber;

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [InputNumber], providers: [provideZonelessChangeDetection()] }).compileComponents();
        const fixture = TestBed.createComponent(InputNumber);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    const LOCALES = ['en-US', 'en-GB', 'en-IN', 'de-DE', 'de-CH', 'fr-FR', 'fr-CH', 'es-ES', 'it-IT', 'pt-BR', 'nl-NL', 'sv-SE', 'nb-NO', 'da-DK', 'fi-FI', 'pl-PL', 'cs-CZ', 'ru-RU', 'tr-TR', 'ja-JP', 'zh-CN', 'ko-KR', 'vi-VN', 'hi-IN', 'th-TH', 'ar', 'ar-EG', 'ar-MA', 'fa-IR', 'he-IL', 'bn-BD', 'mr-IN', 'ne-NP', 'my-MM'];
    const CURRENCIES = ['USD', 'EUR', 'JPY', 'CHF', 'GBP', 'INR', 'BRL', 'SEK', 'VND', 'KWD', 'AED', 'MAD', 'EGP'];

    type Config = { locale: string; mode: 'decimal' | 'currency'; currency: string; currencyDisplay: 'symbol' | 'narrowSymbol' | 'code' | 'name'; useGrouping: boolean; minFractionDigits: number; maxFractionDigits: number; prefix?: string; suffix?: string };

    const config: fc.Arbitrary<Config> = fc
        .record({
            locale: fc.constantFrom(...LOCALES),
            mode: fc.constantFrom<'decimal' | 'currency'>('decimal', 'currency'),
            currency: fc.constantFrom(...CURRENCIES),
            currencyDisplay: fc.constantFrom<Config['currencyDisplay']>('symbol', 'narrowSymbol', 'code', 'name'),
            useGrouping: fc.boolean(),
            maxFractionDigits: fc.integer({ min: 0, max: 6 }),
            minShare: fc.integer({ min: 0, max: 6 }),
            prefix: fc.option(fc.constantFrom('$ ', '~', 'Total: ', 'kg '), { nil: undefined }),
            suffix: fc.option(fc.constantFrom(' km', '%', ' units', '/h'), { nil: undefined })
        })
        .map(({ minShare, ...c }) => ({ ...c, minFractionDigits: Math.min(minShare, c.maxFractionDigits) }));

    /** Applies a configuration the way an input change does: set the inputs, rebuild the parser. */
    function configure(c: Config) {
        component.locale = c.locale;
        component.mode = c.mode;
        component.currency = c.mode === 'currency' ? c.currency : undefined;
        component.currencyDisplay = c.mode === 'currency' ? c.currencyDisplay : undefined;
        component.useGrouping = c.useGrouping;
        component.minFractionDigits = c.minFractionDigits;
        component.maxFractionDigits = c.maxFractionDigits;
        component.prefix = c.prefix;
        component.suffix = c.suffix;
        component.constructParser();
    }

    /** A number with at most `digits` decimals and at most 15 significant digits, so it formats exactly. */
    const exactFor = (digits: number) => fc.integer({ min: -999_999_999, max: 999_999_999 }).map((k) => k / 10 ** digits);

    it('reads back every number it displays, in every locale, mode and digit setting', () => {
        holds(
            fc.property(
                config.chain((c) => fc.tuple(fc.constant(c), exactFor(c.maxFractionDigits))),
                ([c, n]) => {
                    configure(c);
                    const shown = component.formatValue(n);
                    const read = component.parseValue(shown);
                    return read === n || (n === 0 && read === 0);
                }
            ),
            { numRuns: 200 }
        );
    });

    it('shows the same text again for the number it read back', () => {
        holds(
            fc.property(
                config.chain((c) => fc.tuple(fc.constant(c), exactFor(c.maxFractionDigits))),
                ([c, n]) => {
                    configure(c);
                    const shown = component.formatValue(n);
                    return component.formatValue(component.parseValue(shown)) === shown;
                }
            ),
            { numRuns: 200 }
        );
    });
});
