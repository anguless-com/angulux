import { expect, test, type Page } from '@playwright/test';

/**
 * A Signal Forms readonly rule that turns on after the fields are shown makes them read-only on
 * screen too. Found by a browser probe of a consumer app on 22.6.35: the rule reached Select,
 * MultiSelect, InputNumber and Checkbox, but they were not redrawn, so the clear icons and the
 * chip remove icons stayed and emptied the values, and the number still took typing.
 * The page is apps/verify/src/probes.ts, case `readonly-rule`.
 */

const START = JSON.stringify({ city: 'Rome', stops: ['Rome', 'Paris'], nights: 4, insured: true });

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function icons(page: Page) {
    const section = page.locator('#sec-readonly-rule');
    return {
        city: await section.locator('#rr-city-field .p-select-clear-icon').count(),
        stops: await section.locator('#rr-stops-field .p-multiselect-clear-icon').count(),
        chips: await section.locator('#rr-stops-field .p-multiselect-chip-icon, #rr-stops-field .p-chip-remove-icon').count(),
        nights: await section.locator('#rr-nights-field .p-inputnumber-clear-icon').count()
    };
}

test('readonly rule — turned on after the fields are shown, it takes away the clear and chip icons and the typing', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/probes?case=readonly-rule');
    await expect(page.locator('#rr-value')).toHaveText(START);
    expect(await icons(page)).toEqual({ city: 1, stops: 1, chips: 2, nights: 1 });

    await page.locator('#rr-lock').check();

    await expect.poll(() => icons(page)).toEqual({ city: 0, stops: 0, chips: 0, nights: 0 });
    await expect(page.locator('#rr-nights')).toHaveAttribute('readonly', '');
    await expect(page.locator('#rr-insured')).toHaveAttribute('readonly', '');

    await page.locator('#rr-nights').click();
    await page.keyboard.press('End');
    await page.keyboard.type('9');
    await page.locator('#rr-insured').click({ force: true });
    await expect(page.locator('#rr-value')).toHaveText(START);
    expect(errors).toEqual([]);
});

test('readonly rule — turned off again, the fields offer their icons again', async ({ page }) => {
    await page.goto('/probes?case=readonly-rule');
    await page.locator('#rr-lock').check();
    await expect.poll(() => icons(page)).toEqual({ city: 0, stops: 0, chips: 0, nights: 0 });

    await page.locator('#rr-lock').uncheck();

    await expect.poll(() => icons(page)).toEqual({ city: 1, stops: 1, chips: 2, nights: 1 });
    await expect(page.locator('#rr-nights')).not.toHaveAttribute('readonly');
});
