import { expect, Locator, Page, test } from '@playwright/test';

/**
 * The lists on apps/verify/src/lux-lists.ts, used the way a person uses them: with a mouse, a finger and the keyboard.
 */
async function open(page: Page, query = ''): Promise<string[]> {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(`/lux-lists?preset=lux${query}`);
    await expect(page.locator('#model')).toContainText('agenda');

    return errors;
}

const box = async (locator: Locator) => (await locator.boundingBox()) ?? { x: NaN, y: NaN, width: NaN, height: NaN };
const model = async (page: Page): Promise<Record<string, string | null>> => JSON.parse((await page.locator('#model').textContent()) ?? '{}');
const expectModel = (page: Page, part: Record<string, string | null>) => expect.poll(async () => model(page)).toMatchObject(part);
const list = (page: Page, name: string): Locator => page.getByRole('listbox', { name, exact: true });
const option = (page: Page, of: string, name: string): Locator => list(page, of).getByRole('option', { name, exact: true });
const preview = (page: Page): Locator => page.locator('.p-listbox-drag-preview');
/** The option that has the ring, and is named to a screen reader. */
const marked = (page: Page): Promise<string | undefined> => page.evaluate(() => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim());

/** Takes an option with the mouse to a share of the height of another element, and holds it there. */
async function carry(page: Page, from: Locator, to: Locator, share: number): Promise<void> {
    // In the middle of the window: at its edge the page would scroll along.
    await from.evaluate((element) => element.closest('.p-listbox')!.scrollIntoView({ block: 'center', behavior: 'instant' }));

    const [a, b] = [await box(from), await box(to)];

    await page.mouse.move(a.x + 30, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(a.x + 34, a.y + a.height / 2 + 8, { steps: 2 });
    await expect(preview(page)).toBeVisible();
    await page.mouse.move(b.x + 40, b.y + b.height * share, { steps: 4 });
}

test('listbox — one is chosen with the mouse or with the keyboard, and the list goes along', async ({ page }) => {
    const errors = await open(page);

    await option(page, 'City', 'Boston').click();
    await expectModel(page, { city: 'Boston' });
    await expect(list(page, 'City')).toBeFocused();
    await page.keyboard.press('End');
    await expect.poll(() => marked(page)).toBe('Paris');
    await expect(option(page, 'City', 'Paris')).toBeInViewport();
    await page.keyboard.press('Enter');
    await expectModel(page, { city: 'Paris' });
    await page.keyboard.type('da');
    await expect.poll(() => marked(page)).toBe('Da Nang');
    // Dubai is out of use
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => marked(page)).toBe('Hanoi');
    expect(errors).toEqual([]);
});

test('listbox — a press on an option does not scroll the list away from under the pointer', async ({ page }) => {
    await open(page);
    const box_ = list(page, 'City').locator('..');

    await option(page, 'City', 'Berlin').click();
    await page.locator('h1').click();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await box_.evaluate((element) => element.scrollTo({ top: 9999, behavior: 'instant' }));
    const { x, y, height } = await box(option(page, 'City', 'London'));
    await page.mouse.click(x + 20, y + height / 2);
    await expectModel(page, { city: 'London' });
});

test('listbox — a mouse at rest over the list does not take the mark from the keyboard, one that moves does', async ({ page }) => {
    await open(page);
    const scroller = page.locator('#city .p-listbox-list-container');

    await option(page, 'City', 'Boston').click();
    for (let press = 0; press < 12; press++) await page.keyboard.press('ArrowDown');
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(100);
    const reached = await marked(page);

    // Safari says that the mouse moved, by nothing, a moment after the list stands still.
    await page.waitForTimeout(400);
    expect(await marked(page)).toBe(reached);

    const other = option(page, 'City', reached!).locator('xpath=preceding-sibling::*[1]');
    const { x, y, height } = await box(other);

    await page.mouse.move(x + 40, y + height / 2, { steps: 2 });
    await expect.poll(() => marked(page)).toBe((await other.textContent())!.trim());
});

test('listbox — several: a box in each, a range with Shift, all at once, and a field that narrows them down', async ({ page }) => {
    await open(page);
    const field = page.getByRole('searchbox', { name: 'Search days' });

    await option(page, 'Days', 'Wednesday').click();
    await expectModel(page, { days: 'Monday Wednesday' });
    await option(page, 'Days', 'Friday').click({ modifiers: ['Shift'] });
    await expectModel(page, { days: 'Wednesday Thursday Friday' });
    expect(await page.evaluate(() => String(getSelection()))).toBe('');
    await field.fill('sun');
    await expect(list(page, 'Days').getByRole('option')).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expectModel(page, { days: 'Wednesday Thursday Friday Sunday' });
    await field.fill('');
    await page.locator('#days .p-listbox-header').getByRole('checkbox').click();
    await expectModel(page, { days: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday' });
});

test('listbox — an option goes where it is dropped, with a line that shows the place', async ({ page }) => {
    const errors = await open(page);

    await carry(page, option(page, 'To do', 'Write'), option(page, 'To do', 'Book'), 0.8);
    await expect(preview(page)).toHaveText('Write');
    // It goes along with the pointer, and lies over all else
    const [at, target] = [await box(preview(page)), await box(option(page, 'To do', 'Book'))];
    expect(Math.abs(at.y + at.height / 2 - (target.y + target.height * 0.8))).toBeLessThanOrEqual(2);
    expect(await option(page, 'To do', 'Book').evaluate((element) => getComputedStyle(element).boxShadow)).toContain('inset');
    await page.mouse.up();
    await expectModel(page, { todo: 'Call Book Write', done: '' });
    await expect(preview(page)).toHaveCount(0);
    await expect(page.locator('#todo [role=status]')).toContainText('Write 3 / 3');

    // To a list that has nothing in it, and not to one that does not take it
    await carry(page, option(page, 'To do', 'Call'), list(page, 'Done'), 0.5);
    await page.mouse.up();
    await expectModel(page, { todo: 'Book Write', done: 'Call' });
    await carry(page, option(page, 'To do', 'Book'), option(page, 'Other', 'Alone'), 0.8);
    await page.mouse.up();
    await expectModel(page, { todo: 'Book Write', done: 'Call' });
    expect(errors).toEqual([]);
});

test('listbox — Escape brings an option back, and the click that ends a drag chooses nothing', async ({ page }) => {
    await open(page);

    await carry(page, option(page, 'Number', 'Number 0'), option(page, 'Number', 'Number 2'), 0.8);
    await page.keyboard.press('Escape');
    await expect(preview(page)).toHaveCount(0);
    await page.mouse.up();
    await expectModel(page, { numbers: 'Number 0, Number 1, Number 2, Number 3' });
    await carry(page, option(page, 'Number', 'Number 0'), option(page, 'Number', 'Number 0'), 0.9);
    await page.mouse.up();
    await expect(option(page, 'Number', 'Number 0')).toHaveAttribute('aria-selected', 'false');
    // The button is let go long after Escape, on the option it was pressed on: for the browser that is a click
    await carry(page, option(page, 'Number', 'Number 0'), option(page, 'Number', 'Number 0'), 0.9);
    await page.keyboard.press('Escape');
    await expect(preview(page)).toHaveCount(0);
    await page.waitForTimeout(100);
    await page.mouse.up();
    await page.waitForTimeout(100);
    await expect(option(page, 'Number', 'Number 0')).toHaveAttribute('aria-selected', 'false');
    // And the next one is a click like any other
    await option(page, 'Number', 'Number 0').click();
    await expect(option(page, 'Number', 'Number 0')).toHaveAttribute('aria-selected', 'true');
});

test('listbox — a list of a thousand scrolls while an option is held at its edge', async ({ page }) => {
    await open(page);
    const scroller = page.locator('#numbers .p-listbox-list-container');

    await carry(page, option(page, 'Number', 'Number 1'), scroller, 0.98);
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(600);
    await page.mouse.move((await box(scroller)).x + 40, (await box(scroller)).y + 100);
    await page.waitForTimeout(60);
    const before = await scroller.evaluate((element) => element.scrollTop);
    await page.waitForTimeout(120);
    expect(await scroller.evaluate((element) => element.scrollTop)).toBe(before);
    await page.mouse.up();
    await expectModel(page, { numbers: 'Number 0, Number 2, Number 3, Number 4' });
    await expect(option(page, 'Number', 'Number 1')).toBeInViewport();
});

test('order list — the buttons move what is chosen, and stay under the finger', async ({ page }) => {
    const errors = await open(page);
    const press = (name: string) => page.locator('#agenda').getByRole('button', { name, exact: true }).click();

    await option(page, 'Agenda', 'Canon').click();
    await option(page, 'Agenda', 'Duet').click();
    await press('Move Up');
    await expectModel(page, { agenda: 'Aria Canon Duet Ballad Etude Fugue Gigue Hymn', picked: 'Canon Duet' });
    await press('Move Bottom');
    await expectModel(page, { agenda: 'Aria Ballad Etude Fugue Gigue Hymn Canon Duet' });
    await expect(page.locator('#agenda [role=status]')).toContainText('Canon 7 / 8, Duet 8 / 8');
    // The list has gone to where they are
    await expect(option(page, 'Agenda', 'Canon')).toBeInViewport();
    await expect(page.locator('#agenda').getByRole('button', { name: 'Move Bottom' })).toBeEnabled();
    expect(errors).toEqual([]);
});

test('order list — all that is chosen goes along with one of them, and an item moves with Alt and an arrow key', async ({ page }) => {
    await open(page);

    await option(page, 'Agenda', 'Aria').click();
    await option(page, 'Agenda', 'Canon').click();
    await carry(page, option(page, 'Agenda', 'Aria'), option(page, 'Agenda', 'Duet'), 0.8);
    await expect(page.locator('.p-listbox-drag-count')).toHaveText('2');
    await page.mouse.up();
    await expectModel(page, { agenda: 'Ballad Duet Aria Canon Etude Fugue Gigue Hymn', picked: 'Aria Canon' });
    await option(page, 'Agenda', 'Aria').click();
    await option(page, 'Agenda', 'Canon').click();
    await page.keyboard.press('Home');
    await page.keyboard.press('Alt+ArrowDown');
    await expectModel(page, { agenda: 'Duet Ballad Aria Canon Etude Fugue Gigue Hymn' });
    await expect.poll(() => marked(page)).toBe('Ballad');
});

test('pick list — with its buttons, a double click and the mouse', async ({ page }) => {
    const errors = await open(page);
    const press = (name: string) => page.locator('#team').getByRole('button', { name, exact: true }).click();

    await option(page, 'Team', 'Binh').click();
    await option(page, 'Team', 'An').click();
    await press('Move to Target');
    await expectModel(page, { team: 'Chi Dung', project: 'Giang An Binh' });
    await option(page, 'Project', 'Giang').dblclick();
    await expectModel(page, { team: 'Chi Dung Giang', project: 'An Binh' });
    await press('Move All to Source');
    await expectModel(page, { team: 'Chi Dung Giang An Binh', project: '' });
    await carry(page, option(page, 'Team', 'Giang'), list(page, 'Project'), 0.5);
    await page.mouse.up();
    await expectModel(page, { team: 'Chi Dung An Binh', project: 'Giang' });
    expect(errors).toEqual([]);
});

test('pick list — with the keyboard alone, and the focus is never lost', async ({ page }) => {
    await open(page);

    await list(page, 'Team').focus();
    await page.keyboard.press('Space');
    const button = page.locator('#team').getByRole('button', { name: 'Move to Target', exact: true });

    await expect(button).toBeEnabled();
    await button.focus();
    await page.keyboard.press('Enter');
    await expectModel(page, { team: 'Binh Chi Dung', project: 'Giang An' });
    await expect(list(page, 'Team')).toBeFocused();
});

test('pick list — in a dialog what is dragged is over the dialog, and Escape does not close it', async ({ page }) => {
    await open(page);

    await page.getByRole('button', { name: 'Columns' }).click();
    const dialog = page.getByRole('dialog');
    await expect(option(page, 'Columns', 'Discount')).toBeVisible();
    await expect.poll(() => dialog.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
    await carry(page, option(page, 'Columns', 'Discount'), option(page, 'Shown', 'Customer'), 0.2);
    await expect.poll(async () => Math.abs((await box(preview(page))).x + 30 - (await box(option(page, 'Shown', 'Customer'))).x - 40)).toBeLessThanOrEqual(6);
    await page.keyboard.press('Escape');
    await expect(preview(page)).toHaveCount(0);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await carry(page, option(page, 'Columns', 'Discount'), option(page, 'Shown', 'Customer'), 0.2);
    await page.mouse.up();
    await expect(list(page, 'Shown').getByRole('option')).toHaveText(['Discount', 'Customer']);
    await expect(list(page, 'Columns').getByRole('option')).toHaveText(['Address', 'Phone', 'Tax']);
});

test('pick list — the arrows on its buttons point to the lists, also from right to left', async ({ page }) => {
    const turn = async () => page.locator('#team').getByRole('button', { name: 'Move to Target', exact: true }).locator('svg').evaluate((icon) => getComputedStyle(icon).rotate);

    await open(page);
    expect(await turn()).toBe('none');
    await open(page, '&dir=rtl');
    expect((await box(list(page, 'Team'))).x).toBeGreaterThan((await box(list(page, 'Project'))).x);
    expect(await turn()).toBe('180deg');
    await carry(page, option(page, 'Team', 'An'), list(page, 'Project'), 0.9);
    await page.mouse.up();
    await expectModel(page, { team: 'Binh Chi Dung', project: 'Giang An' });
});

test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    test('the lists are under one another, and nothing sticks out', async ({ page }) => {
        await open(page);
        const [team, project] = [await box(list(page, 'Team')), await box(list(page, 'Project'))];

        expect(project.y).toBeGreaterThan(team.y + team.height);
        expect(Math.abs(project.x - team.x)).toBeLessThanOrEqual(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
        const [up, down] = [await box(page.locator('#agenda').getByRole('button', { name: 'Move Up', exact: true })), await box(page.locator('#agenda').getByRole('button', { name: 'Move Down', exact: true }))];
        expect(up.y).toBe(down.y);
        expect(await page.locator('#team').getByRole('button', { name: 'Move to Target', exact: true }).locator('svg').evaluate((icon) => getComputedStyle(icon).rotate)).toBe('90deg');
    });

    test.describe('with a finger', () => {
        test.skip(({ browserName }) => browserName !== 'chromium', 'real touches come from the protocol of Chromium');

        /** A finger on an option: where it is, and what puts it down, slides it and lifts it. */
        async function finger(page: Page, on: Locator) {
            await on.evaluate((element) => element.closest('.p-listbox')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
            const { x, y, height } = await box(on);
            const session = await page.context().newCDPSession(page);
            const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', by = 0) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + 40, y: y + height / 2 + by }] });

            return {
                height,
                down: () => touch('touchStart'),
                slide: async (by: number) => {
                    for (let step = 1; step <= 10; step++) await touch('touchMove', (by * step) / 10);
                },
                up: () => touch('touchEnd')
            };
        }

        const scrolled = (page: Page) => page.locator('#agenda .p-listbox-list-container').evaluate((element) => element.scrollTop);

        test('that moves at once the list scrolls, and nothing is dragged or chosen', async ({ page }) => {
            await open(page);
            const { down, slide, up } = await finger(page, option(page, 'Agenda', 'Etude'));

            await down();
            await slide(-90);
            await up();
            await expect.poll(() => scrolled(page)).toBeGreaterThan(30);
            await expectModel(page, { agenda: 'Aria Ballad Canon Duet Etude Fugue Gigue Hymn', picked: '' });
        });

        test('that rests an option is dragged, and the list stays', async ({ page }) => {
            await open(page);
            const { down, slide, up, height } = await finger(page, option(page, 'Agenda', 'Aria'));

            await down();
            await expect(preview(page)).toBeVisible();
            await slide(height * 2.3);
            await up();
            await expectModel(page, { agenda: 'Ballad Canon Aria Duet Etude Fugue Gigue Hymn', picked: '' });
            expect(await scrolled(page)).toBe(0);
        });
    });
});
