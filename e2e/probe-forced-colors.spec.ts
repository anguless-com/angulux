import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * In forced colors (Windows high contrast, emulated here by Chrome) the browser paints every background with Canvas,
 * drops box-shadow, and keeps the colour an svg sets on itself. Every state and keyboard position the components showed
 * only that way disappeared: a checked Checkbox looked empty (its white tick on a box forced to white), the chosen
 * RadioButton, a ToggleSwitch on or off, a ToggleButton that is on, the current page, the chosen day and a selected row
 * looked like the rest, the ProgressBar was blank, the Timeline lost its line, the ColorPicker swatch lost its colour,
 * and a Select, a MultiSelect, the option or menu item the arrow keys point at showed no focus. A sweep of every
 * showcase page with forced colors on found them. The page is apps/verify/src/probes.ts, case `forced-colors`.
 *
 * Each test reads computed colours, which the browser has already forced, and the background that shows through behind
 * a mark, so it fails when the mark is painted like what is behind it. On main's styles every check here fails.
 */

test.use({ forcedColors: 'active' });

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=forced-colors');
    await expect(page.locator('#fc-tree tbody tr').first()).toBeVisible();
    await expect(page.locator('#fc-day [data-date="2026-2-20"]')).toBeVisible();
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), 'forced colors are on').toBe(true);
    await expect(page.locator('#fc-agree')).toBeChecked();
    await expect(page.locator('#fc-tea-input')).toBeChecked();
    await expect(page.locator('#fc-on input')).toBeChecked();
    await expect(page.locator('#fc-bold')).toHaveAttribute('aria-pressed', 'true');
    await settled(page);
    return errors;
}

/** No transition or animation that ends is still running (a colour read mid-transition is neither end). */
async function settled(page: Page) {
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
}

const style = (l: Locator, prop: string) => l.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

/** The background that shows through at the element: its own, or that of the nearest ancestor that paints one. */
const paint = (l: Locator) =>
    l.evaluate((el) => {
        for (let e: Element | null = el; e; e = e.parentElement) {
            const c = getComputedStyle(e).backgroundColor;
            if (c !== 'transparent' && !/^rgba\(.*, 0\)$/.test(c)) return c;
        }
        return 'none';
    });

async function hasOutline(l: Locator) {
    return l.evaluate((el) => {
        const s = getComputedStyle(el);
        return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1;
    });
}

test('a checked checkbox shows its tick and the chosen radio button its dot', async ({ page }) => {
    const errors = await open(page);
    const box = page.locator('agl-checkbox [data-pc-section="box"]');
    const tick = page.locator('agl-checkbox [data-pc-section="icon"] path').first();
    expect.soft(await style(tick, 'fill'), 'the tick is not drawn in the colour of its box').not.toBe(await paint(box));

    const dot = page.locator('#fc-tea [data-pc-section="icon"]');
    expect.soft(await paint(dot), 'the dot is not drawn in the colour of its circle').not.toBe(await paint(page.locator('#fc-tea [data-pc-section="box"]')));
    expect(errors).toEqual([]);
});

test('a switch that is on differs from one that is off, and each shows its handle', async ({ page }) => {
    const errors = await open(page);
    for (const id of ['#fc-on', '#fc-off']) {
        const handle = await paint(page.locator(`${id} [data-pc-section="handle"]`));
        expect.soft(handle, `${id}: the handle stands out from its track`).not.toBe(await paint(page.locator(`${id} [data-pc-section="slider"]`)));
    }
    expect.soft(await paint(page.locator('#fc-on [data-pc-section="slider"]')), 'on and off tracks differ').not.toBe(await paint(page.locator('#fc-off [data-pc-section="slider"]')));
    expect(errors).toEqual([]);
});

test('a toggle button that is on differs from one that is off', async ({ page }) => {
    const errors = await open(page);
    await expect(page.locator('#fc-bold')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#fc-italic')).toHaveAttribute('aria-pressed', 'false');
    const on = page.locator('#fc-bold [data-pc-section="content"]');
    expect.soft(await paint(on), 'on and off buttons differ').not.toBe(await paint(page.locator('#fc-italic [data-pc-section="content"]')));
    expect.soft(await style(page.locator('#fc-bold [data-pc-section="label"]'), 'color'), 'the label of the button that is on can be read').not.toBe(await paint(on));
    expect(errors).toEqual([]);
});

test('the current page, the chosen day and the selected table and tree rows stand out from the rest', async ({ page }) => {
    const errors = await open(page);
    const pairs: [string, Locator, Locator][] = [
        ['page', page.locator('#fc-pages [aria-current="page"]'), page.locator('#fc-pages [data-pc-section="page"]:not([aria-current])').first()],
        ['day', page.locator('#fc-day td[aria-selected="true"] [data-pc-section="day"]'), page.locator('#fc-day [data-date="2026-2-19"]')],
        ['table row', page.locator('#fc-table tbody tr[aria-selected="true"]'), page.locator('#fc-table tbody tr[aria-selected="false"]')],
        ['tree row', page.locator('#fc-tree tbody tr[aria-selected="true"]'), page.locator('#fc-tree tbody tr[aria-selected="false"]')]
    ];
    for (const [name, chosen, other] of pairs) {
        await expect(chosen, name).toHaveCount(1);
        expect.soft(await paint(chosen), `the chosen ${name}`).not.toBe(await paint(other));
        expect.soft(await style(chosen, 'color'), `the text of the chosen ${name} can be read`).not.toBe(await paint(chosen));
    }
    expect(errors).toEqual([]);
});

test('the progress bar shows how far it got, the timeline its line and the colour picker its colour', async ({ page }) => {
    const errors = await open(page);
    const canvas = await page.evaluate(() => {
        const d = document.body.appendChild(document.createElement('div'));
        d.style.background = 'Canvas';
        const c = getComputedStyle(d).backgroundColor;
        d.remove();
        return c;
    });
    const value = page.locator('#fc-progress [data-pc-section="value"]');
    expect.soft(await paint(value), 'the filled part').not.toBe(canvas);
    expect.soft(await style(page.locator('#fc-progress [data-pc-section="label"]'), 'color'), 'the 60 % on it').not.toBe(await paint(value));
    expect.soft(await hasOutline(page.locator('#fc-progress')), 'the edge of the empty part').toBe(true);

    expect.soft(await paint(page.locator('#fc-events [data-pc-section="eventconnector"]').first()), 'the line between events').not.toBe(canvas);

    expect.soft(await style(page.locator('#fc-colour [data-pc-section="preview"]'), 'background-color'), 'the swatch').toBe('rgb(51, 102, 153)');
    expect(errors).toEqual([]);
});

/** Presses the arrow key until the combobox or menu points at `label` with aria-activedescendant; returns the row it draws. */
async function pointTo(page: Page, owner: Locator, label: string) {
    const text = async () => {
        const id = await owner.getAttribute('aria-activedescendant');
        return id ? ((await page.locator(`[id="${id}"]`).textContent()) ?? '').trim() : null;
    };
    await page.keyboard.press('ArrowDown');
    await expect.poll(text, { message: `the arrow key reached ${label}` }).toBe(label);
    await settled(page);
    const item = page.locator(`[id="${await owner.getAttribute('aria-activedescendant')}"]`);
    const row = item.locator('> [data-pc-section="content"], > [data-pc-section="itemcontent"]');
    return (await row.count()) ? row : item;
}

test('focus shows on a select and a multiselect, on the option the arrow keys reach, and on the menu item they reach', async ({ page }) => {
    const errors = await open(page);

    const fruit = page.locator('#fc-fruit');
    await fruit.focus();
    await settled(page);
    expect.soft(await hasOutline(page.locator('#fc-fruit-host')), 'the select').toBe(true);
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[role="listbox"] [role="option"]')).toHaveCount(3);
    await expect(fruit).toHaveAttribute('aria-activedescendant', /.+/);
    await settled(page);
    expect.soft(await hasOutline(await pointTo(page, fruit, 'Plum')), 'the option the arrow keys reached').toBe(true);
    const chosen = page.locator('[role="option"][aria-selected="true"]');
    await expect(chosen).toHaveText('Pear');
    expect.soft(await paint(chosen), 'the chosen option').not.toBe(await paint(page.locator('[role="option"]').first()));
    await page.keyboard.press('Escape');
    await expect(page.locator('[role="listbox"]')).toHaveCount(0);

    const fruits = page.locator('#fc-fruits');
    await fruits.focus();
    await settled(page);
    expect.soft(await hasOutline(page.locator('#fc-fruits-host')), 'the multiselect').toBe(true);
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[role="listbox"] [role="option"]')).toHaveCount(3);
    await expect(fruits).toHaveAttribute('aria-activedescendant', /.+/);
    await settled(page);
    expect.soft(await hasOutline(await pointTo(page, fruits, 'Plum')), 'the multiselect option the arrow keys reached').toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('[role="listbox"]')).toHaveCount(0);

    for (const id of ['#fc-menu', '#fc-tiered']) {
        const list = page.locator(`${id} [role="menu"]`).first();
        await list.focus();
        expect.soft(await hasOutline(await pointTo(page, list, 'Open')), `${id}: the item the arrow key reached`).toBe(true);
    }
    expect(errors).toEqual([]);
});
