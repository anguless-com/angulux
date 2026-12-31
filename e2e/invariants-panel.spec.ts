import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A panel in the hands of a person: a real pointer, a real keyboard, and what is drawn.
 *
 * It came from the attic with defects that its own spec did not look for, or held to be right: closing it
 * and opening it again took the Tab stops of what is in it, a select among them; the button a person presses
 * had no name and no state for a screen reader; a checkbox in a header that is clicked could not be ticked;
 * and a page could not close it. panel.spec.ts holds the rules; this holds what takes a browser.
 *
 * The page is apps/verify/src/lux-panel.ts.
 */

const toggle = (page: Page, id: string): Locator => page.locator(`#${id} button.p-panel-toggle-button`).first();
const text = (page: Page, id: string): Locator => page.locator(`#${id} p`).first();
const log = (page: Page): Locator => page.locator('#log');

async function open(page: Page, preset = 'lux', font = 14): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-panel?preset=${preset}`);
    await expect(page.locator('#street')).toBeVisible();
    if (font !== 14) await page.addStyleTag({ content: `main { font-size: ${font}px !important; }` });
    return errors;
}

const box = async (at: Locator) => (await at.boundingBox())!;
/** Where the focus is, by the id of the element or of the nearest one that has an id of the page. */
const focused = (page: Page) => page.evaluate(() => document.activeElement!.closest('#street, #city, #skipped, #own, #live, #details')?.id);

test('panel — a screen reader is told what the button is, what it moves and in which state', async ({ page }) => {
    const errors = await open(page);
    const panel = page.locator('#details');

    await expect(panel.getByRole('button', { name: 'Delivery', exact: true, expanded: true })).toHaveCount(1);
    await expect(panel.getByRole('region', { name: 'Delivery' })).toBeVisible();
    await toggle(page, 'details').click();
    await expect(panel.getByRole('button', { name: 'Delivery', exact: true, expanded: false })).toHaveCount(1);
    await expect(page.locator('#street')).toBeHidden();
    await expect(panel.getByRole('region')).toHaveCount(0);

    const written = page.locator('#written');
    await expect(written.getByRole('button', { name: 'Invoice 1042', exact: true })).toHaveCount(1);
    await expect(written.getByRole('region', { name: 'Invoice 1042' })).toBeVisible();
    await expect(page.locator('#icon').getByRole('button', { name: 'Settings', exact: true })).toHaveCount(1);
    expect(errors).toEqual([]);
});

test('panel — what is in it can be reached with Tab as before it was closed', async ({ page }) => {
    await open(page);
    const walk = async (steps: number) => {
        const stops: (string | undefined)[] = [];
        await toggle(page, 'details').focus();
        for (let i = 0; i < steps; i++) {
            await page.keyboard.press('Tab');
            stops.push(await focused(page));
        }
        return stops;
    };
    expect(await walk(3)).toEqual(['street', 'city', 'own']);

    await toggle(page, 'details').click();
    await expect(page.locator('#street')).toBeHidden();
    expect(await walk(1), 'past what is closed').not.toEqual(['street']);

    await toggle(page, 'details').click();
    await expect(page.locator('#own')).toBeVisible();
    expect(await walk(3)).toEqual(['street', 'city', 'own']);
});

test('panel — the keys move it, once for each press, and the application is told when it is done', async ({ page }) => {
    const errors = await open(page);

    await toggle(page, 'details').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#street')).toBeHidden();
    await page.keyboard.press('Space');
    await expect(page.locator('#street')).toBeVisible();
    await expect(log(page)).toHaveText('before:false after:true before:true after:false');
    await expect(page.locator('#model')).toHaveText('{"details":false}');

    for (let i = 0; i < 5; i++) await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(page.locator('#street')).toBeHidden();
    await expect(log(page), 'held down').toHaveText('before:false after:true before:true after:false before:false after:true');
    expect(errors).toEqual([]);
});

test('panel — a header that is clicked leaves a control in it its own work', async ({ page }) => {
    await open(page);
    const words = text(page, 'byheader');

    await page.locator('#reset').click();
    await page.locator('#live').click();
    await expect(page.locator('#live')).toBeChecked();
    await page.locator('#byheader label').click({ position: { x: 30, y: 8 } });
    await expect(page.locator('#live')).not.toBeChecked();
    await expect(log(page)).toHaveText('reset:1');
    await expect(words).toBeVisible();

    await page.locator('#byheader').getByText('Filters').click();
    await expect(words).toBeHidden();
    await toggle(page, 'byheader').click();
    await expect(words, 'its button moves it too, and once').toBeVisible();
    await expect(log(page)).toHaveText('reset:1 byheader:true byheader:false');
});

test('panel — one that is not toggleable stays open, for a screen reader too', async ({ page }) => {
    await open(page);

    await page.locator('#fixed').getByText('Contract').click();
    await expect(log(page)).toHaveText('');
    for (const [id, name] of [['fixed', 'Contract'], ['shut', 'Notes']]) {
        await expect(page.locator(`#${id}`).getByRole('region', { name }).getByRole('paragraph')).toBeVisible();
    }
});

test('panel — the page around it closes it and opens it', async ({ page }) => {
    await open(page);

    await page.locator('#outside').click();
    await expect(text(page, 'far')).toBeHidden();
    await page.locator('#outside').click();
    await expect(text(page, 'far')).toBeVisible();
    await page.locator('#shutit').click();
    await expect(text(page, 'far')).toBeHidden();
});

test('panel — the icons stand where they are told to', async ({ page }) => {
    await open(page);
    const place = async (id: string) => {
        const header = await box(page.locator(`#${id} .p-panel-header`).first());
        const actions = await box(page.locator(`#${id} .p-panel-header-actions`).first());
        return { start: actions.x - header.x, end: header.x + header.width - actions.x - actions.width };
    };

    expect((await place('start')).start).toBeLessThan(20);
    const center = await place('center');
    expect(Math.abs(center.start - center.end), 'as far from both ends').toBeLessThanOrEqual(1);
    expect((await place('details')).end).toBeLessThan(20);
    expect((await place('rtl')).start, 'the end of a page from right to left').toBeLessThan(20);
});

test('panel — on a phone it is no wider than the screen, and a long title can be read', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page);

    for (const id of ['wide', 'long']) {
        const panel = await box(page.locator(`#${id}`));
        const content = await box(page.locator(`#${id} .p-panel-content`));
        expect(content.x + content.width, id).toBeLessThanOrEqual(panel.x + panel.width);
    }

    const title = page.locator('#long .p-panel-title');
    const line = await title.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize));
    expect(line).toBeGreaterThanOrEqual(1.4);
    const words = await box(title);
    const button = await box(toggle(page, 'long'));
    const header = await box(page.locator('#long .p-panel-header'));
    expect(words.x + words.width).toBeLessThanOrEqual(button.x);
    expect(words.y, 'its first line is in the header').toBeGreaterThan(header.y);
    expect(words.y + words.height).toBeLessThan(header.y + header.height);
    expect(Math.abs(button.width - button.height), 'the button keeps its shape').toBeLessThanOrEqual(1);
});

for (const [preset, less] of [['lux', 0], ['compact', 8]] as const) {
    for (const font of [14, 16]) {
        test(`panel — ${preset}, text of ${font}px: every header is as high, with a button, a heading or neither`, async ({ page }) => {
            await open(page, preset, font);
            const height = async (id: string) => (await box(page.locator(`#${id} .p-panel-header`).first())).height;

            for (const id of ['plain', 'closed', 'details', 'byheader', 'written', 'nameless', 'icon', 'signs']) {
                expect(Math.abs((await height(id)) - (36 + font - less)), id).toBeLessThanOrEqual(0.5);
            }

            const bare = await box(page.locator('#bare'));
            const words = await box(text(page, 'bare'));
            expect(Math.abs(words.y - bare.y - (bare.y + bare.height - words.y - words.height)), 'without a header, as far from the top as from the bottom').toBeLessThanOrEqual(0.5);
        });
    }
}
