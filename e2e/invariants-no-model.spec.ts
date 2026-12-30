import { expect, test, type Page } from '@playwright/test';

/**
 * A form control works with no model behind it.
 *
 * A person who tries a control before wiring a form writes it with no `ngModel`, no form control and
 * no form field. A radio button written so threw while it was created and took the view around it
 * with it. Each control of the page (apps/verify/src/no-model.ts) is used here the way a person
 * would use it, and has to show what was chosen and report no error.
 */

/** Opens the page and returns the errors it reports from then on. */
async function open(page: Page): Promise<string[]> {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/no-model');
    await expect(page.locator('#colour')).toBeVisible();

    return errors;
}

test('no model — every control of the page is drawn, and none reports an error', async ({ page }) => {
    const errors = await open(page);

    for (const id of ['text', 'area', 'password', 'number', 'check', 'check-a', 'check-b', 'radio-a', 'radio-b', 'switch', 'toggle', 'segments', 'select', 'multi', 'date', 'colour', 'slider', 'slider-range']) {
        await expect(page.locator(`#${id}`), id).toBeVisible();
    }
    expect(errors).toEqual([]);
});

test('no model — a text field, a text area and a password field keep what is typed', async ({ page }) => {
    const errors = await open(page);

    for (const id of ['text', 'area', 'password']) {
        await page.locator(`#${id}`).fill('abc');
        await page.keyboard.press('Tab');
        await expect(page.locator(`#${id}`), id).toHaveValue('abc');
    }
    expect(errors).toEqual([]);
});

test('no model — a number field keeps the number typed, after the focus leaves', async ({ page }) => {
    const errors = await open(page);
    const field = page.locator('#number-input');

    await field.click();
    await page.keyboard.type('42');
    await page.keyboard.press('Tab');

    await expect(field).toHaveValue('42');
    expect(errors).toEqual([]);
});

test('no model — a binary checkbox is checked by a click and cleared by the next', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator('#check-input');

    await box.click();
    await expect(box).toBeChecked();
    await expect(page.locator('#check')).toHaveAttribute('data-p-checked', 'true');

    await box.click();
    await expect(box).not.toBeChecked();
    expect(errors).toEqual([]);
});

test('no model — checkboxes that carry a value are checked one by one', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#check-a-input').click();
    await expect(page.locator('#check-a-input')).toBeChecked();
    await expect(page.locator('#check-b-input')).not.toBeChecked();

    await page.locator('#check-b-input').click();
    await expect(page.locator('#check-b-input')).toBeChecked();
    await expect(page.locator('#check-a-input'), 'the first stays checked').toBeChecked();
    expect(errors).toEqual([]);
});

test('no model — radio buttons of one name: choosing one clears the other', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#radio-a-input').click();
    await expect(page.locator('#radio-a')).toHaveAttribute('data-p-checked', 'true');

    await page.locator('#radio-b-input').click();
    await expect(page.locator('#radio-b')).toHaveAttribute('data-p-checked', 'true');
    await expect(page.locator('#radio-a')).not.toHaveAttribute('data-p-checked', 'true');
    expect(errors).toEqual([]);
});

test('no model — a switch and a toggle button turn on with a click and off with the next', async ({ page }) => {
    const errors = await open(page);
    const input = page.locator('#switch-input');

    await input.click();
    await expect(input).toBeChecked();
    await input.click();
    await expect(input).not.toBeChecked();

    const toggle = page.locator('#toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveText('On');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(errors).toEqual([]);
});

test('no model — a select button shows the one option chosen', async ({ page }) => {
    const errors = await open(page);
    const small = page.locator('#segments').getByRole('button', { name: 'Small' });
    const large = page.locator('#segments').getByRole('button', { name: 'Large' });

    await small.click();
    await expect(small).toHaveAttribute('aria-pressed', 'true');

    await large.click();
    await expect(large).toHaveAttribute('aria-pressed', 'true');
    await expect(small).toHaveAttribute('aria-pressed', 'false');
    expect(errors).toEqual([]);
});

test('no model — a select shows the option chosen, a multi select every option chosen', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#select').click();
    await page.getByRole('option', { name: 'Da Nang' }).click();
    await expect(page.locator('#select')).toContainText('Da Nang');
    await expect(page.getByRole('option')).toHaveCount(0);

    await page.locator('#multi').click();
    await page.getByRole('option', { name: 'Hanoi' }).click();
    await page.getByRole('option', { name: 'Da Nang' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#multi')).toContainText('Hanoi');
    await expect(page.locator('#multi')).toContainText('Da Nang');
    expect(errors).toEqual([]);
});

test('no model — a date picker shows the day chosen in its field', async ({ page }) => {
    const errors = await open(page);
    const field = page.locator('#date-input');

    await field.click();
    await page.getByRole('gridcell', { name: '15', exact: true }).first().click();

    await expect(field).toHaveValue(/15/);
    expect(errors).toEqual([]);
});

test('no model — a colour picker shows the colour chosen on its swatch', async ({ page }) => {
    const errors = await open(page);
    const swatch = page.locator('#colour input');
    const colour = (): Promise<string> => swatch.evaluate((el) => getComputedStyle(el).backgroundColor);
    const before = await colour();

    await swatch.click();
    const panel = page.locator('.p-colorpicker-color-selector');
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.25, box.y + box.height * 0.75);

    await expect.poll(colour).not.toBe(before);
    expect(errors).toEqual([]);
});

test('no model — a slider keeps the value of a press on its bar, and a range both of its ends', async ({ page }) => {
    const errors = await open(page);
    const press = async (id: string, part: number) => {
        const bar = (await page.locator(id).boundingBox())!;
        await page.mouse.click(bar.x + bar.width * part, bar.y + bar.height / 2);
    };

    await press('#slider', 0.6);
    await expect(page.getByRole('slider', { name: 'Slider' })).toHaveAttribute('aria-valuenow', '60');

    await press('#slider-range', 0.8);
    await press('#slider-range', 0.1);
    await expect(page.getByRole('slider', { name: 'From' })).toHaveAttribute('aria-valuenow', '10');
    await expect(page.getByRole('slider', { name: 'To' })).toHaveAttribute('aria-valuenow', '80');
    expect(errors).toEqual([]);
});
