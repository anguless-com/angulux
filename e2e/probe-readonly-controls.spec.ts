import { expect, test, type Page } from '@playwright/test';

/**
 * A Signal Forms readonly rule reaches DatePicker, Password, ColorPicker, SelectButton,
 * ToggleButton and RadioButton, and none of them takes a change from the user while it is on.
 * Found by a browser probe of a consumer app on 22.6.35: these controls had no readonly input, so
 * the rule did not reach them, and each took edits in a form that said read-only.
 * The page is apps/verify/src/probes.ts, case `readonly-controls`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.goto('/probes?case=readonly-controls');
    await expect(page.locator('#sec-readonly-controls')).toBeVisible();
}

const value = async (page: Page) => JSON.parse((await page.locator('#rc-value').textContent()) ?? '{}');

/** Every way in on every control. Returns which panels opened on the way. */
async function tryEverything(page: Page) {
    const opened: string[] = [];
    const seen = async (name: string, selector: string) => {
        await page.waitForTimeout(250);
        if (await page.locator(selector).first().isVisible()) opened.push(name);
    };

    await page.locator('#rc-due').click();
    await seen('date panel', '#rc-due-field .p-datepicker-panel');
    await page.keyboard.press('Escape');
    await page.locator('#rc-due').focus();
    await page.keyboard.press('ArrowDown');
    await seen('date panel from ArrowDown', '#rc-due-field .p-datepicker-panel');
    await page.keyboard.press('Escape');
    await page.locator('#rc-due-field .p-datepicker-dropdown').click();
    await seen('date panel from the icon', '#rc-due-field .p-datepicker-panel');
    await page.keyboard.press('Escape');

    const checkIn = page.locator('#rc-check-in-field');
    await checkIn.locator('td:not(.p-datepicker-other-month) span.p-datepicker-day').filter({ hasText: /^\s*20\s*$/ }).click();
    await checkIn.locator('.p-datepicker-hour-picker button').first().click();
    await checkIn.locator('.p-datepicker-buttonbar button').last().click();

    await page.locator('#rc-secret').click();
    await seen('password meter', '.p-password-overlay');
    await page.keyboard.press('End');
    await page.keyboard.type('x');

    await page.locator('#rc-colour').click();
    await seen('colour panel', '#rc-colour-field .p-colorpicker-panel');
    await page.keyboard.press('Escape');

    const tone = page.locator('#rc-tone-field');
    await tone.locator('.p-colorpicker-color-selector').click({ position: { x: 130, y: 20 } });
    await tone.locator('.p-colorpicker-color-handle').focus();
    await page.keyboard.press('ArrowRight');

    await page.locator('#rc-size-field').getByText('Large').click();

    await page.locator('#rc-express-field').click();

    await page.locator('#rc-window').click({ force: true });
    await page.locator('#rc-aisle').focus();
    await page.keyboard.press('ArrowRight');

    await page.waitForTimeout(250);
    return opened;
}

test('readonly controls — with the rule on, no panel opens and no value moves, from the pointer or the keyboard', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const before = await value(page);
    await page.locator('#rc-lock').check();
    await expect(page.locator('#rc-due')).toHaveAttribute('readonly', '');
    await expect(page.locator('#rc-secret')).toHaveAttribute('readonly', '');
    await expect(page.locator('#rc-due-field .p-datepicker-clear-icon')).toHaveCount(0);
    await expect(page.locator('#rc-secret-field .p-password-clear-icon')).toHaveCount(0);

    const opened = await tryEverything(page);

    expect(opened).toEqual([]);
    expect(await value(page)).toEqual(before);
    // A read-only radio cancels the browser's own check, so the native inputs agree with the form.
    expect(await page.locator('#rc-aisle').isChecked()).toBe(true);
    expect(await page.locator('#rc-window').isChecked()).toBe(false);
    expect(errors).toEqual([]);
});

test('readonly controls — with the rule off, the same moves open the panels and change the values', async ({ page }) => {
    await open(page);
    const before = await value(page);

    const opened = await tryEverything(page);

    expect(opened).toEqual(expect.arrayContaining(['date panel', 'password meter', 'colour panel']));
    const after = await value(page);
    const moved = Object.keys(before).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
    expect(moved.sort()).toEqual(['checkIn', 'express', 'seat', 'secret', 'size', 'tone']);
});
