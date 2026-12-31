import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A stepper in the hands of a person: a real pointer, a real keyboard, and what is drawn.
 *
 * It came from the attic with defects that its own spec did not look for: the button that went on took
 * the focus of the keyboard away with its panel, a panel written without a template was empty, a
 * screen reader was told of tabs that had panels among them and none of the keys of tabs, and on a
 * phone the step the reader was on stood outside the row. stepper.spec.ts holds the rules; this holds
 * what takes a browser.
 *
 * The page is apps/verify/src/lux-stepper.ts.
 */

const stepper = (page: Page, id: string): Locator => page.locator(`#${id} .p-stepper`).first();
const step = (page: Page, id: string, name: string | RegExp): Locator => stepper(page, id).locator('.p-step-header').filter({ hasText: name });
/** The panel of the step the reader is on. */
const panel = (page: Page, id: string): Locator => stepper(page, id).locator('.p-steppanel[data-p-active="true"]');
const next = (page: Page, id: string): Locator => panel(page, id).getByRole('button', { name: 'Next' });

async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-stepper?preset=${preset}`);
    await expect(page.locator('#name')).toBeVisible();
    return errors;
}

/** Waits for a panel to stop growing or shrinking. */
const settled = (page: Page) => page.evaluate(async () => void (await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)))));

const box = async (locator: Locator) => (await locator.boundingBox())!;

test('stepper — the keyboard goes on from the panel that comes', async ({ page }) => {
    const errors = await open(page);

    await page.locator('#name').fill('Minh');
    // Safari on a Mac goes past buttons with Tab, so the buttons are given focus.
    await next(page, 'order').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#street')).toBeVisible();
    await expect(panel(page, 'order')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#street'), 'the first field is the next stop').toBeFocused();

    await panel(page, 'order').getByRole('button', { name: 'Back' }).focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#name'), 'what was typed is still there').toHaveValue('Minh');
    await expect(panel(page, 'order')).toBeFocused();
    await expect(panel(page, 'order').locator('#name')).toBeVisible();

    await next(page, 'vertical').focus();
    await page.keyboard.press('Enter');
    await expect(panel(page, 'vertical')).toContainText('about: People');
    await expect(panel(page, 'vertical')).toBeFocused();
    expect(errors).toEqual([]);
});

test('stepper — a button outside the panels keeps the focus', async ({ page }) => {
    await open(page);
    const outside = page.locator('#outside button');

    await outside.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#model')).toContainText('"linear":2');
    await expect(panel(page, 'linear').getByRole('button', { name: 'To import' })).toBeVisible();
    await expect(outside).toBeFocused();
});

test('stepper — a screen reader is told of a list of steps, the current one, and its panel', async ({ page }) => {
    await open(page);
    await expect(stepper(page, 'order')).toMatchAriaSnapshot(`
        - group:
          - list:
            - listitem:
              - button "1 Your details"
            - listitem:
              - button "2 Delivery address"
            - listitem:
              - button "3 Payment"
            - listitem:
              - button "4 Check and send"
          - region "1 Your details":
            - textbox "Name"
            - button "Next"
    `);
    await expect(step(page, 'order', /Your details/)).toHaveAttribute('aria-current', 'step');
    await expect(stepper(page, 'order').locator('[aria-current]')).toHaveCount(1);

    await expect(stepper(page, 'vertical').getByRole('listitem')).toHaveCount(3);
    await expect(step(page, 'vertical', /Company/)).toHaveAttribute('aria-expanded', 'true');
    await expect(step(page, 'vertical', /Rights/)).toHaveAttribute('aria-expanded', 'false');
});

test('stepper — a step is pressed, and one that is disabled or in a linear stepper is not', async ({ page }) => {
    const errors = await open(page);

    await step(page, 'order', /Payment/).click();
    await expect(page.locator('#model')).toContainText('"order":3');
    await expect(panel(page, 'order')).toContainText('On delivery.');

    await expect(step(page, 'plain', /Not open/)).toBeDisabled();
    await expect(page.locator('#plain-one'), 'words of a panel without a template').toBeVisible();
    await step(page, 'plain', /Also plain/).click();
    await expect(page.locator('#plain-three')).toBeVisible();
    await expect(page.locator('#plain-one')).toBeHidden();

    await expect(step(page, 'linear', /Match/)).toBeDisabled();
    await panel(page, 'linear').getByRole('button', { name: 'To match' }).click();
    await expect(stepper(page, 'linear').locator('.p-step-active')).toContainText('Match');
    await expect(step(page, 'linear', /Upload/), 'nor is there a way back but a button of the page').toBeDisabled();
    // The names of the steps to come are words to read: only a step that is disabled itself is faded.
    const opacity = (id: string) =>
        stepper(page, id)
            .locator('.p-step')
            .evaluateAll((all) => all.map((el) => Number(getComputedStyle(el).opacity) < 1));
    expect(await opacity('linear')).toEqual([false, false, false]);
    expect(await opacity('plain')).toEqual([false, true, false]);
    expect(errors).toEqual([]);
});

test('stepper — on a phone the step the reader is on is in sight, and nothing is wider than the screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    const inSight = async (name: string | RegExp) => {
        const [list, one] = [await box(stepper(page, 'order').locator('.p-steplist')), await box(step(page, 'order', name))];
        return one.x >= list.x - 0.5 && one.x + one.width <= list.x + list.width + 0.5;
    };

    expect(await inSight(/Check and send/), 'the premise: the row is wider than the phone').toBe(false);
    for (const name of [/Delivery address/, /Payment/, /Check and send/]) {
        await next(page, 'order').click();
        await expect(stepper(page, 'order').locator('.p-step-active')).toContainText(name);
        await expect.poll(() => inSight(name), { message: String(name) }).toBe(true);
    }
    await panel(page, 'order').getByRole('button', { name: 'Back' }).click();
    await expect.poll(() => inSight(/Payment/), 'and on the way back').toBe(true);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const long = await box(step(page, 'vertical', /People who/));
    expect(long.x + long.width, 'a long name takes a second line').toBeLessThanOrEqual(300);
    expect(long.height).toBeGreaterThan(36);
});

test('stepper — after a long panel the step that comes is in sight', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await open(page);
    await page.addStyleTag({ content: '.long::before { content: ""; display: block; height: 1100px; } main { padding-block-end: 1500px !important; }' });
    for (const [id, name] of [
        ['order', /Delivery address/],
        ['vertical', /People/]
    ] as const) {
        await panel(page, id)
            .locator('.p-steppanel-content')
            .evaluate((el) => el.classList.add('long'));
        await next(page, id).click();
        await expect(stepper(page, id).locator('.p-step-active')).toContainText(name);
        await expect(step(page, id, name), `${id}: the name of the step`).toBeInViewport({ ratio: 0.99 });
        await expect(next(page, id), `${id}: the end of its panel`).toBeInViewport({ ratio: 0.99 });
        // Pressed in the list, with the long one closed over it.
        await step(page, id, id === 'order' ? /Your details/ : /Company/).click();
        await expect(page.locator(`#${id} .long`)).toBeVisible();
        await settled(page);
        await step(page, id, name).click();
        await expect(stepper(page, id).locator('.p-step-active')).toContainText(name);
        await settled(page);
        await expect(step(page, id, name), `${id}: pressed in the list`).toBeInViewport({ ratio: 0.99 });
    }

    // The page changes the step: it does not move under the reader.
    await page.locator('#model').scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => scrollY);
    await page.locator('#outside button').evaluate((el: HTMLElement) => el.click());
    await expect(page.locator('#model')).toContainText('"linear":2');
    await settled(page);
    expect(await page.evaluate(() => scrollY)).toBe(before);
});

for (const preset of ['aura', 'lux', 'compact']) {
    test(`stepper — down the page the line goes through the numbers, and the words stand under the name, in ${preset}`, async ({ page }) => {
        await open(page, preset);
        await step(page, 'vertical', /Rights/).click();
        await expect(panel(page, 'vertical')).toContainText('about: Rights');
        await settled(page);
        const last = await box(panel(page, 'vertical').locator('p'));
        const name = await box(step(page, 'vertical', /Rights/).locator('.p-step-title'));
        expect(Math.abs(last.x - name.x), 'the last step').toBeLessThanOrEqual(0.5);

        await step(page, 'vertical', /Company/).click();
        await expect(panel(page, 'vertical')).toContainText('about: Company');
        await settled(page);
        const middle = async (locator: Locator) => box(locator).then((b) => b.x + b.width / 2);
        for (const [where, side] of [
            [stepper(page, 'vertical'), 'left'],
            [page.locator('#rtldown .p-stepper'), 'right']
        ] as const) {
            const line = where.locator('.p-steppanel .p-stepper-separator').first();
            await expect(line).toBeVisible();
            expect(Math.abs((await middle(line)) - (await middle(where.locator('.p-step-number').first()))), `the line, ${side}`).toBeLessThanOrEqual(0.5);
            const [words, title] = [await box(where.locator('.p-steppanel-content p').first()), await box(where.locator('.p-step-title').first())];
            const off = side === 'left' ? words.x - title.x : words.x + words.width - title.x - title.width;
            expect(Math.abs(off), `the words, ${side}`).toBeLessThanOrEqual(0.5);
        }
    });
}

test('stepper — the name of a step is in the font of the page, and can be read', async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme });
        await open(page);
        const found = await page.evaluate(() => {
            const channels = (color: string) => {
                const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
                canvas.fillStyle = color;
                canvas.fillRect(0, 0, 1, 1);
                return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
            };
            const light = (color: string) => channels(color).reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4), 0);
            const ground = light(getComputedStyle(document.querySelector('main')!).backgroundColor);
            const page = getComputedStyle(document.querySelector('main')!);
            return [...document.querySelectorAll('#order .p-step-title, #order .p-step-number, #linear .p-step-title')].map((el) => {
                const text = light(getComputedStyle(el).color);
                return { text: el.textContent!.trim(), family: getComputedStyle(el).fontFamily === page.fontFamily, contrast: Math.round(((Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05)) * 100) / 100 };
            });
        });

        expect(found.length).toBe(11);
        expect(found.filter((f) => !f.family || f.contrast < 4.5)).toEqual([]);
    }
});
