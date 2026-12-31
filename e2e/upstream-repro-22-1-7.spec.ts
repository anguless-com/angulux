import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Upstream reproduction probes, sixth batch: the PrimeNG 22.1.7 changelog entries (2026-12-29)
 * that name a module angulux shipped before 2026-12-31.
 *
 * Same contract as upstream-repro-22-1-6.spec.ts: only the published SENTENCE is taken from
 * upstream, every scene is written from OUR source and measured in the browser (Constitution P1).
 * Each test asserts the behaviour that is right, so a defect that reproduces turns it red.
 *
 * The probe page is apps/verify/src/upstream-22-1-7.ts, one scene per `?case=`.
 *
 * MEASURED 2027-01-01 on main (1f61072): 26 of the 41 were red, and all were FIXED the same day under
 * Constitution P3.c. Of the twelve sentences eight reproduce, in their own words or in the code beside
 * them, and four do not: the name of the breadcrumb, the keyboard of a phone (text that comes with no
 * key at all was lost instead), focus in an opening dialog, and a day picked in a row of filters.
 * Those tests were green from the start and stay as guards. The last group is not from upstream: three
 * older lists took the mark when they came, or scrolled, under a pointer at rest. Its first repair, to
 * mark on `pointermove`, was red in WebKit on a slow runner, and rightly: Safari sends that event, of no
 * distance, a moment after a list has scrolled. AutoComplete and the menus of December had the same. The
 * numbers are in tools/upstream/seen.json.
 */

/** A silent runtime error is still a failure — same rule as the mandatory gate. */
let errors: string[];

test.beforeEach(({ page }) => {
    errors = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('pageerror', (error) => errors.push(`PAGEERROR: ${error.message}`));
});

test.afterEach(() => expect(errors).toEqual([]));

async function open(page: Page, kase: string, variant = ''): Promise<void> {
    await page.goto(`/upstream-22-1-7?case=${kase}${variant ? `&v=${variant}` : ''}`);
    await expect(page.locator(`#sec-${kase}`)).toBeVisible();
}

test.describe('date picker — the buttons of the time', () => {
    const today = () => new Date().toDateString();
    const read = async (page: Page, id: string) => (await page.locator(id).textContent())!;
    const parts = (text: string) => text.replace(/[[\]]/g, '').split(', ').filter(Boolean);

    for (const variant of ['none', 'empty']) {
        test(`with nothing chosen (${variant}) a range begins today, and of several one day is chosen`, async ({ page }) => {
            await open(page, 'time', variant);
            for (const id of ['#range', '#several']) await page.locator(id).getByRole('button', { name: 'Next Hour' }).click();

            await expect(page.locator('#several-value')).toHaveText(/\d/);
            await expect(page.locator('#range-value')).toHaveText(/\d/);

            const range = parts(await read(page, '#range-value'));
            const several = parts(await read(page, '#several-value'));

            expect(range).toHaveLength(2);
            expect(range[1]).toBe('null');
            expect(several).toHaveLength(1);
            for (const [day] of [range, several]) expect(new Date(day.replace(' ', 'T').replace(/T.*/, '') + ' 12:00').toDateString()).toBe(today());
        });
    }

    for (const [variant, range, several] of [
        ['one', '[2027-3-10 9:30, null]', '[2027-3-10 9:30]'],
        ['half', '[2027-3-10 9:30, null]', null],
        ['both', '[2027-3-10 8:30, 2027-3-12 10:00]', '[2027-3-10 8:30, 2027-3-12 10:00]']
    ] as const) {
        test(`the last day has the new time (${variant})`, async ({ page }) => {
            await open(page, 'time', variant);
            await page.locator('#range').getByRole('button', { name: 'Next Hour' }).click();
            await expect(page.locator('#range-value')).toHaveText(range);
            if (!several) return;
            await page.locator('#several').getByRole('button', { name: 'Next Hour' }).click();
            await expect(page.locator('#several-value')).toHaveText(several);
        });
    }

    test('the keyboard does the same', async ({ page }) => {
        await open(page, 'time', 'none');
        await page.locator('#several').getByRole('button', { name: 'Next Hour' }).focus();
        await page.keyboard.press('Enter');
        await expect.poll(async () => parts(await read(page, '#several-value')).length).toBe(1);
    });

    test('with no date, the day is the one that is shown: `defaultDate`', async ({ page }) => {
        await open(page, 'day');
        await page.locator('#single').getByRole('button', { name: 'Next Hour' }).click();
        await expect(page.locator('#single-value')).toHaveText('2030-3-10 9:00');
    });

    test('with no date and a first one that may be chosen after today, it is that one', async ({ page }) => {
        await open(page, 'day', 'min');
        await page.locator('#single').getByRole('button', { name: 'Next Hour' }).click();
        await expect(page.locator('#single-value')).toHaveText(/^2031-5-5 (1[0-9]|2[0-3]):/);
    });

    test('with no date and no other to go by, it is today', async ({ page }) => {
        await open(page, 'day', 'none');
        await page.locator('#single').getByRole('button', { name: 'Next Hour' }).click();
        await expect.poll(async () => new Date((await read(page, '#single-value')).split(' ')[0] + ' 12:00').toDateString()).toBe(today());
    });
});

test.describe('date picker — what is typed without a key the browser can name', () => {
    for (const [id, text, told] of [
        ['masked', '05032027', '2027-3-5'],
        ['plain', '05/03/2027', '2027-3-5']
    ]) {
        test(`${id}: the keyboard of a phone`, async ({ page, browserName }) => {
            test.skip(browserName !== 'chromium', 'such a key comes from the protocol of Chromium');
            await open(page, 'mask');
            const session = await page.context().newCDPSession(page);

            await page.locator(`#${id}`).click();
            for (const letter of text) {
                await session.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Unidentified', code: '', windowsVirtualKeyCode: 229 });
                await session.send('Input.insertText', { text: letter });
                await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Unidentified', code: '', windowsVirtualKeyCode: 229 });
            }
            await page.locator('#after').focus();
            await expect(page.locator(`#${id}`)).toHaveValue('05/03/2027');
            await expect(page.locator(`#${id}-value`)).toHaveText(new RegExp(`^${told} `));
        });

        test(`${id}: text that comes with no key at all, as from the menu or a voice`, async ({ page }) => {
            await open(page, 'mask');
            await page.locator(`#${id}`).click();
            // Pasting with the mouse, dictating and filling in by the browser: an `input` event and no `keydown`.
            await page.evaluate((value) => document.execCommand('insertText', false, value), text);
            await page.locator('#after').focus();
            await expect(page.locator(`#${id}`)).toHaveValue('05/03/2027');
            await expect(page.locator(`#${id}-value`)).toHaveText(new RegExp(`^${told} `));
        });
    }
});

test.describe('dialog — focus while it opens', () => {
    for (const variant of ['', 'beside']) {
        test(`stays on the field of the dialog that the reader went to${variant && ', without a mask too'}`, async ({ page }) => {
            await open(page, 'dialog', variant);
            await page.locator('#open').click();
            await page.locator('#second').focus();
            await expect.poll(() => page.locator('.p-dialog').evaluate((element) => element.getAnimations().length)).toBe(0);
            await page.waitForTimeout(100);
            await expect(page.locator('#second')).toBeFocused();
        });
    }

    test('by Tab from the button that opened it', async ({ page }) => {
        await open(page, 'dialog');
        await page.locator('#open').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('.p-dialog')).toBeVisible();
        for (let press = 0; press < 3; press++) await page.keyboard.press('Tab');
        const before = await page.evaluate(() => document.activeElement?.closest('.p-dialog') && document.activeElement.id);

        await expect.poll(() => page.locator('.p-dialog').evaluate((element) => element.getAnimations().length)).toBe(0);
        await page.waitForTimeout(100);
        if (before) await expect(page.locator(`#${before}`)).toBeFocused();
        expect(await page.evaluate(() => !!document.activeElement?.closest('.p-dialog'))).toBe(true);
    });
});

test.describe('drawer — closed from code', () => {
    for (const time of ['0', '20', '80', '600', '-80', '-600']) {
        test(`${time} ms after it opened, the mask goes with it and nothing is left over the page`, async ({ page }) => {
            await open(page, 'drawer', time);
            // When the drawer and its mask are last seen, in milliseconds.
            const seen = page.evaluate(
                (span) =>
                    new Promise<number[]>((resolve) => {
                        const start = performance.now();
                        const last = [0, 0];
                        const look = () => {
                            const now = performance.now() - start;

                            for (const [at, part] of ['.p-drawer', '.p-overlay-mask'].entries()) if (document.querySelector(part)) last[at] = now;
                            if (now < span) requestAnimationFrame(look);
                            else resolve(last);
                        };

                        look();
                    }),
                Math.abs(+time) + 1500
            );

            await page.locator('#open').click();
            const [drawer, mask] = await seen;

            expect(drawer).toBeGreaterThan(0);
            expect(mask).toBeLessThanOrEqual(drawer);
            expect(await page.evaluate(() => [document.querySelectorAll('.p-overlay-mask, .p-drawer').length, document.body.className])).toEqual([0, '']);
            await page.locator('#behind').click();
            await expect(page.locator('#behind')).toHaveText('1');
        });
    }
});

test('no field cancels a paste that brings no text', async ({ page }) => {
    await open(page, 'paste');
    const cancelled = await page.evaluate(() => [...document.querySelectorAll('input')].filter((input) => !input.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true }))).map((input) => input.getAttribute('aria-label') ?? input.outerHTML));

    expect(cancelled).toEqual([]);
});

test.describe('float label — goes back when the value goes', () => {
    /** Whether the name stands over the field, small, and not in it. */
    const isUp = (page: Page, id: string) =>
        page.locator(id).evaluate(async (element) => {
            await Promise.all(element.getAnimations({ subtree: true }).map(({ finished }) => finished));
            const label = element.querySelector('label')!.getBoundingClientRect();
            const field = element.getBoundingClientRect();

            return label.top + label.height / 2 < field.top + field.height / 4;
        });

    for (const id of ['#number', '#currency']) {
        test(`${id}: the number is deleted`, async ({ page }) => {
            await open(page, 'float');
            await expect.poll(() => isUp(page, id)).toBe(true);
            await page.locator(`${id} input`).focus();
            await page.keyboard.press('ControlOrMeta+a');
            await page.keyboard.press('Delete');
            await page.locator('#after').focus();
            await expect(page.locator(`${id} input`)).toHaveValue('');
            await expect.poll(() => isUp(page, id)).toBe(false);
        });
    }

    for (const id of ['#currency', '#select', '#multiselect']) {
        test(`${id}: the value is cleared with its button`, async ({ page }) => {
            await open(page, 'float');
            await expect.poll(() => isUp(page, id)).toBe(true);
            await page.locator(`${id} [class*=clear-icon]`).click();
            await page.locator('#after').focus();
            await expect.poll(() => isUp(page, id)).toBe(false);
        });
    }
});

test.describe('table — frozen columns', () => {
    /** How far each frozen cell of a row stands from its side, and how far the cells before it reach. */
    const offsets = (page: Page) =>
        page.locator('tr').evaluateAll((rows) =>
            rows.flatMap((row) => {
                const cells = [...row.children] as HTMLElement[];

                return cells.flatMap((cell, at) => {
                    const side = cell.dataset['of'] === 'year' ? 'right' : 'left';
                    const near = side === 'left' ? cells.slice(0, at) : cells.slice(at + 1);
                    const wanted = near.reduce((sum, other) => sum + other.offsetWidth, 0);

                    return ['code', 'city', 'year'].includes(cell.dataset['of']!) && Math.abs(parseFloat(cell.style[side]) - wanted) > 1 ? [`${cell.dataset['of']} ${side} ${cell.style[side]} for ${wanted}`] : [];
                });
            })
        );

    test('stand where they should after columns are hidden, shown and moved', async ({ page }) => {
        await open(page, 'frozen');
        await expect.poll(() => offsets(page)).toEqual([]);
        for (const button of ['#hide', '#all', '#swap', '#all']) {
            await page.locator(button).click();
            await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            expect(await offsets(page), button).toEqual([]);
        }
    });
});

test.describe('table — sorting by several columns with the keyboard', () => {
    for (const kase of ['sort', 'sort-tree']) {
        for (const key of ['Control+Enter', 'Meta+Enter']) {
            test(`${kase}: ${key} adds the column, as a click with the key does`, async ({ page }) => {
                await open(page, kase);
                const head = (name: string): Locator => page.getByRole('columnheader', { name });

                await head('City').focus();
                await page.keyboard.press('Enter');
                await head('Year').focus();
                await page.keyboard.press(key);
                await expect(head('City')).toHaveAttribute('aria-sort', 'ascending');
                await expect(head('Year')).toHaveAttribute('aria-sort', 'ascending');
                await expect(page.locator('tbody tr')).toHaveText([/Hanoi\s*2023/, /Hanoi\s*2026/, /Hue\s*2024/, /Hue\s*2025/]);
            });
        }
    }

    test('sort-tree: Enter in a field of the header is that field\'s', async ({ page }) => {
        await open(page, 'sort-tree');
        await page.getByLabel('Find').focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(200);
        await expect(page.locator('th[aria-sort=ascending], th[aria-sort=descending]')).toHaveCount(0);
    });
});

test.describe('table — the filter of a column', () => {
    for (const variant of ['row', 'row-menu']) {
        test(`a day picked in the row of filters narrows the rows (${variant})`, async ({ page }) => {
            await open(page, 'filter', variant);
            const field = page.locator('agl-datepicker input');

            await field.click();
            await expect(page.locator('.p-datepicker-panel')).toBeVisible();
            await page.locator('.p-datepicker-panel').getByRole('gridcell', { name: '15', exact: true }).first().click();
            await expect(field).not.toHaveValue('');
            await expect(page.locator('tbody tr td[colspan], tbody tr')).toHaveCount(0);
            // Without a key, as when the browser fills it in.
            await field.fill('01/05/2027');
            await expect(page.locator('tbody tr')).toHaveCount(2);
        });
    }

    test('its menu closes on a press outside, also beside an open dialog', async ({ page }) => {
        await open(page, 'filter');
        const menu = page.locator('.p-datatable-filter-overlay');
        const button = page.locator('.p-datatable-column-filter-button').first();

        await page.locator('#dialog').click();
        await expect(page.locator('#in-dialog')).toBeVisible();
        for (const place of ['#outside', '#in-dialog']) {
            await button.click();
            await expect(menu).toBeVisible();
            await expect.poll(() => menu.evaluate((element) => element.getAnimations().length)).toBe(0);
            await page.locator(place).click();
            await expect(menu, place).toHaveCount(0);
        }
    });

    test('it stays while a day is picked in the calendar it opened', async ({ page }) => {
        await open(page, 'filter');
        const menu = page.locator('.p-datatable-filter-overlay');

        await page.locator('.p-datatable-column-filter-button').nth(1).click();
        await expect(menu).toBeVisible();
        await menu.locator('agl-datepicker input').click();
        await page.locator('.p-datepicker-panel').getByRole('gridcell').filter({ hasNot: page.locator('[aria-disabled=true]') }).nth(10).click();
        await expect(menu).toBeVisible();
        await expect(menu.locator('agl-datepicker input')).not.toHaveValue('');
    });
});

test.describe('a pointer at rest does not take the mark from the keyboard (found beside them)', () => {
    /** Where the pointer lies when the list comes: over the option of that name, seen in a first opening. */
    async function rest(page: Page, on: Locator): Promise<[number, number]> {
        const box = (await on.boundingBox())!;

        await page.keyboard.press('Escape');
        await expect(on).toBeHidden();
        // Below the middle, so that it is over an option and not between two once the list has scrolled.
        await page.mouse.move(box.x + 30, box.y + box.height / 2 + 8);

        return [box.x + 30, box.y + box.height / 2 + 8];
    }

    for (const id of ['#one', '#more', '#suggest']) {
        test(`${id}: the list opens, and scrolls, under the pointer`, async ({ page }) => {
            const option = (name: string) => page.getByRole('option', { name, exact: true });
            const marked = () => page.locator('[role=option]:is([data-p-focused=true], .p-focus)');

            const list = async () => {
                await page.locator(id).focus();
                if (id === '#suggest') await page.keyboard.type('O');
                else await page.keyboard.press('ArrowDown');
                await expect(option('Option 1')).toBeVisible();
            };

            await open(page, 'pointer');
            await list();
            const at = await rest(page, option('Option 1'));
            await list();
            await page.waitForTimeout(400);
            if (id === '#suggest') {
                for (let press = 0; press < 4; press++) await page.keyboard.press('ArrowDown');
                await expect(marked()).toHaveText('Option 3');
            }

            const start = Number((await marked().textContent())!.replace(/\D/g, ''));

            expect(start).toBeGreaterThanOrEqual(3);
            for (let press = 0; press < 12; press++) {
                await page.keyboard.press('ArrowDown');
                await page.waitForTimeout(40);
            }
            // Safari says that the pointer moved, by nothing, a moment after the list stands still.
            await page.waitForTimeout(400);
            await expect(marked()).toHaveText(`Option ${start + 12}`);

            // A pointer that moves does take it, also on the option that came under it. It may rest between two.
            const [y, under] = await page.evaluate(([x, y]) => {
                const names = [y, y + 4].map((at): [number, string] => [at, document.elementFromPoint(x, at)!.closest('[role=option]')?.textContent?.trim() ?? '']);

                return names.find(([, name]) => name)!;
            }, at);

            await page.mouse.move(at[0] + 3, y);
            await expect(marked()).toHaveText(under);
            const other = (await option('Option 13').boundingBox())!;

            await page.mouse.move(other.x + 40, other.y + other.height / 2, { steps: 3 });
            await expect(marked()).toHaveText('Option 13');
        });
    }

    test('tiered menu: a submenu opens under it, and Enter runs the item that the keyboard is on', async ({ page }) => {
        const item = (name: string) => page.getByRole('menuitem', { name, exact: true });
        const marked = page.locator('[role=menuitem][data-p-focused=true]').last();
        const openMenu = async () => {
            await page.locator('#menu').focus();
            await page.keyboard.press('Enter');
            await expect(page.locator('ul:focus')).toBeVisible();
            await page.keyboard.press('Home');
            await page.keyboard.press('ArrowRight');
            await expect(item('Excel')).toBeVisible();
        };

        await open(page, 'pointer');
        await openMenu();
        const box = (await item('Excel').boundingBox())!;

        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await expect(item('Print')).toBeHidden();
        await page.mouse.move(box.x + 30, box.y + box.height / 2);
        await openMenu();
        await page.waitForTimeout(400);
        await expect(marked).toHaveAttribute('aria-label', 'PDF');
        await page.keyboard.press('ArrowDown');
        await expect(marked).toHaveAttribute('aria-label', 'Word');
        // A pointer that moves does take it.
        await page.mouse.move(box.x + 40, box.y + box.height / 2, { steps: 3 });
        await expect(marked).toHaveAttribute('aria-label', 'Excel');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Enter');
        await expect(page.locator('#pressed')).toHaveText('Word');
    });
});
