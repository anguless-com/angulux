import { expect, Locator, Page, test } from '@playwright/test';

/**
 * The small parts around fields and buttons on apps/verify/src/lux-parts.ts, used the way a person uses them.
 */
async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lux-parts?preset=${preset}`);
    await expect(page.locator('#model')).toContainText('submitted');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const model = (page: Page): Locator => page.locator('#model');

for (const preset of ['aura', 'lux', 'compact']) {
    test(`parts — the label of a field is off its value and inside the page, in ${preset}`, async ({ page }) => {
        const errors = await open(page, preset);

        for (const variant of ['over', 'on', 'in']) {
            for (const name of ['filled', 'off', 'chosen', 'multi', 'number', 'area']) {
                const label = page.locator(`#label-${variant} label[for="${variant}-${name}"]`);
                const field = label.locator('xpath=..');
                const value = field.locator('.p-inputtext, .p-textarea, .p-select-label, .p-multiselect-label').first();
                const top = await value.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).borderTopWidth));

                // It goes there as the value comes in.
                await expect.poll(async () => (await box(label)).y + (await box(label)).height - (await box(value)).y - top, `${variant} ${name}`).toBeLessThanOrEqual(2.5);

                const [words, control] = [await box(label), await box(value)];

                expect(words.y, `${variant} ${name}: not over the one above`).toBeGreaterThan(control.y - 24);
            }
        }
        expect(errors).toEqual([]);
    });
}

test('parts — a label that is longer than its field stays inside it', async ({ page }) => {
    await open(page);
    for (const variant of ['over', 'on', 'in']) {
        const label = page.locator(`#label-${variant} label[for="${variant}-long"]`);
        const field = page.locator(`#${variant}-long`);

        for (const step of ['empty', 'in use']) {
            if (step === 'in use') await field.focus();
            await expect.poll(async () => (await box(label)).x + (await box(label)).width - (await box(field)).x - (await box(field)).width, `${variant}, ${step}`).toBeLessThanOrEqual(0.5);
        }
    }
});

test('parts — a group of buttons is one: no gap, no second line, round at its ends', async ({ page }) => {
    await open(page);
    const groups = page.locator('#groups > agl-buttongroup');

    for (let index = 0; index < (await groups.count()); index++) {
        const buttons = groups.nth(index).locator('button');
        const rects = await Promise.all((await buttons.all()).map(box));

        expect(new Set(rects.map(({ y, height }) => `${y} ${height}`)).size, `group ${index}: one height`).toBe(1);
        rects.sort((a, b) => a.x - b.x);
        rects.slice(1).forEach((rect, at) => expect(Math.abs(rect.x - rects[at].x - rects[at].width + 1), `group ${index}, button ${at + 2}`).toBeLessThanOrEqual(1));
    }
    const ends = await groups.first().locator('button').evaluateAll((all) => all.map((el) => [getComputedStyle(el).borderStartStartRadius, getComputedStyle(el).borderStartEndRadius].map((radius) => radius !== '0px')));

    expect(ends).toEqual([
        [true, false],
        [false, false],
        [false, true]
    ]);
});

test('parts — a badge is on the corner of what it is pinned to, wherever that stands', async ({ page }) => {
    await open(page);
    for (const id of ['badges', 'alone']) {
        const holder = page.locator(`#${id} .p-overlaybadge, #${id}.p-overlaybadge`).first();
        const [avatar, badge] = [await box(holder.locator('.avatar')), await box(holder.locator('.p-badge'))];

        expect(Math.abs(badge.x + badge.width / 2 - avatar.x - avatar.width), `${id}, across`).toBeLessThanOrEqual(1);
        expect(Math.abs(badge.y + badge.height / 2 - avatar.y), `${id}, down`).toBeLessThanOrEqual(1);
    }
});

test('parts — a fieldset closes and opens from the keyboard, and submits no form', async ({ page }) => {
    await open(page);
    const button = page.getByRole('button', { name: 'Delivery address' });

    await expect(page.getByRole('group', { name: 'Delivery address' })).toBeVisible();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#street')).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Space');
    await expect(page.locator('#street')).toBeVisible();
    await expect(model(page)).toContainText('"submitted":0');
});

test('parts — stars are given and taken back, with the pointer and with the keys', async ({ page }) => {
    await open(page);
    const star = (name: string) => page.locator('#food').getByRole('radio', { name });

    await page.locator('#food label').nth(2).click();
    await expect(model(page)).toContainText('"food":3');
    await page.keyboard.press('ArrowRight');
    await expect(model(page)).toContainText('"food":4');
    await expect(star('4 stars')).toBeChecked();
    await expect(star('4 stars')).toBeFocused();
    // Safari says for itself when a radio button shows its focus.
    const shows = await star('4 stars').evaluate((el) => el.matches(':focus-visible'));
    await expect(page.locator('#food label').nth(3)).toHaveCSS('outline-style', shows ? 'solid' : 'none');
    await page.keyboard.press('Space');
    await expect(model(page)).toContainText('"food":null');
    await expect(page.locator('#food .p-rating-option-active')).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await expect(model(page)).toContainText('"food":3');

    await page.locator('#read label').nth(4).click();
    await expect(page.locator('#read .p-rating-option-active')).toHaveCount(3);
    await expect(page.locator('#read').getByRole('radio', { name: '3 stars' })).toBeChecked();
});

test('parts — a star is large enough for a finger', async ({ page }) => {
    await open(page);
    const { width, height } = await box(page.locator('#food label').first());

    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
});

test('parts — only what fits gets into a field, wherever it is put', async ({ page }) => {
    await open(page);
    const digits = page.locator('#digits');

    await digits.focus();
    await page.keyboard.type('1a2-3');
    await expect(digits).toHaveValue('123');
    await digits.evaluate((el: HTMLInputElement) => el.setSelectionRange(0, 0));
    await page.keyboard.type('-');
    await expect(digits).toHaveValue('-123');
    await page.keyboard.insertText('abc');
    await expect(digits).toHaveValue('-123');
    await expect(model(page)).toContainText('"digits":"-123"');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText('77');
    await expect(digits).toHaveValue('77');

    await page.locator('#spaces').focus();
    await page.keyboard.type('a b c');
    await expect(page.locator('#spaces')).toHaveValue('abc');
});

test('parts — a value turns into its field and back, and the keyboard goes with it', async ({ page }) => {
    await open(page);
    const value = page.locator('#inplace').getByRole('button', { name: 'Lan Tran' });

    await value.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#edited')).toBeFocused();
    await page.locator('#edited').fill('Minh');
    await page.locator('#inplace').getByRole('button', { name: 'Done' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#inplace').getByRole('button', { name: 'Minh' })).toBeFocused();
});

test('parts — what is under a mask takes neither the pointer nor the keyboard', async ({ page }) => {
    await open(page);
    const orders = page.locator('#orders');

    await page.locator('#block button').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mask')).toBeVisible();
    await expect(orders).toHaveAttribute('aria-busy', 'true');
    const [mask, panel] = [await box(page.locator('#mask')), await box(orders)];

    expect(Math.abs(mask.width - panel.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(mask.height - panel.height)).toBeLessThanOrEqual(2);
    await page.locator('#order').evaluate((el: HTMLElement) => el.focus());
    await expect(page.locator('#order')).not.toBeFocused();

    await page.locator('#unblock button').click();
    await expect(page.locator('#mask')).toBeHidden();
    await page.locator('#order').focus();
    await expect(page.locator('#order')).toBeFocused();
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`parts — the page is blocked and given back, motion: ${reducedMotion}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await open(page);
        await page.locator('#whole button').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#pagemask')).toBeVisible();
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => document.activeElement?.closest('main'))).toBeNull();
        await expect(page.locator('#pagemask')).toHaveCount(0);
        await expect(page.locator('#whole button')).toBeFocused();
        expect(await page.evaluate(() => document.body.classList.contains('p-overflow-hidden'))).toBe(false);
    });
}

test('parts — the way back to the top is in its corner, and goes there', async ({ page }) => {
    await open(page);
    const long = page.locator('#long');

    await long.evaluate((el) => (el.scrollTop = 500));
    const button = long.getByRole('button', { name: 'Scroll Top' });
    await expect(button).toBeVisible();
    await expect.poll(async () => Math.round((await box(long)).y + (await box(long)).height - (await box(button)).y - (await box(button)).height), 'its bottom, in the element').toBeGreaterThanOrEqual(15);
    const [area, place] = [await box(long), await box(button)];
    expect(place.y).toBeGreaterThan(area.y + area.height / 2);
    expect(place.x).toBeGreaterThan(area.x + area.width / 2);
    await button.click();
    await expect.poll(() => long.evaluate((el) => el.scrollTop)).toBe(0);
    await expect(button).toBeHidden();

    await page.evaluate(() => scrollTo(0, 800));
    const whole = page.locator('#top').getByRole('button', { name: 'Scroll Top' });
    await expect(whole).toBeVisible();
    await whole.hover();
    const tip = page.getByRole('tooltip', { name: 'Up' });
    await expect(tip).toBeVisible();
    const [words, at] = [await box(tip), await box(whole)];
    expect(words.x + words.width).toBeLessThanOrEqual(at.x + 1);
    expect(at.x - words.x - words.width).toBeLessThan(20);
    expect(Math.abs(words.y + words.height / 2 - at.y - at.height / 2)).toBeLessThan(6);
    await whole.click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('parts — on a phone nothing is wider than the screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
