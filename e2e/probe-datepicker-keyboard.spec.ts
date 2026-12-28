import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The calendar stays open for a keyboard user when the box around the picker scrolls to show
 * the focused day. Found by a browser probe of a consumer app on 22.6.34: in a dialog, the first
 * ArrowDown closed the calendar, and the Escape meant for it then closed the dialog.
 * The page is apps/verify/src/probes.ts, case `datepicker-keyboard`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page): Promise<void> {
    await page.clock.setFixedTime(new Date(2026, 2, 10, 10, 0, 0));
    await page.goto('/probes?case=datepicker-keyboard');
    await expect(page.locator('#sec-datepicker-keyboard')).toBeVisible();
}

const focusedDay = (page: Page) => page.evaluate(() => (document.activeElement?.classList.contains('p-datepicker-day') ? document.activeElement.textContent?.trim() : null));

/**
 * Focus reaches the day at once; the scroll it causes is reported a frame later, and that is when
 * the calendar closed. A person takes longer than a frame to press the next key, so the test waits
 * as long before it checks that focus and the calendar are still there.
 */
async function enterCalendar(page: Page, panel: Locator): Promise<void> {
    // The day the arrow goes to is marked a frame after the panel shows, which a slow machine draws late.
    await expect(panel.locator('.p-datepicker-day[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => focusedDay(page)).toBe('10');
    await page.waitForTimeout(300);
    expect(await focusedDay(page)).toBe('10');
    await expect(panel).toBeVisible();
}

/**
 * A plain click of the mouse. `locator.click()` scrolls the box around the field first, sideways too in
 * WebKit, and the calendar that the dialog's own focus opened closes on a scroll, as it should.
 */
async function press(page: Page, field: Locator): Promise<void> {
    let before = '';
    await expect
        .poll(async () => {
            const now = JSON.stringify(await field.boundingBox());
            const still = now === before;
            before = now;
            return still;
        })
        .toBe(true);
    const { x, y, width, height } = (await field.boundingBox())!;
    await page.mouse.click(x + width / 2, y + height / 2);
}

async function pickWithKeys(page: Page, input: Locator, panel: Locator): Promise<void> {
    await press(page, input);
    await expect(panel).toBeVisible();
    await enterCalendar(page, panel);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => focusedDay(page)).toBe('11');
    await page.keyboard.press('Enter');
    await expect(panel).toBeHidden();
    await expect(input).toHaveValue('03/11/2026');
}

test('datepicker — in a dialog, the arrow keys move through the calendar and Enter picks the day', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#dk-open').click();
    const dialog = page.getByRole('dialog', { name: 'Pick a due date' });
    await expect(dialog).toBeVisible();

    await pickWithKeys(page, page.locator('#dk-dialog'), dialog.locator('.p-datepicker-panel'));
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
});

test('datepicker — in a dialog, Escape from the calendar closes the calendar and leaves the dialog open', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#dk-open').click();
    const dialog = page.getByRole('dialog', { name: 'Pick a due date' });
    const panel = dialog.locator('.p-datepicker-panel');
    await expect(dialog).toBeVisible();

    await press(page, page.locator('#dk-dialog'));
    await expect(panel).toBeVisible();
    await enterCalendar(page, panel);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(page.locator('#dk-dialog')).toBeFocused();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
});

test('datepicker — in a scrolling box, the arrow keys move through the calendar and Enter picks the day', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await pickWithKeys(page, page.locator('#dk-boxed'), page.locator('#dk-box .p-datepicker-panel'));
    expect(errors).toEqual([]);
});
