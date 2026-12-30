import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * A breadcrumb in the hands of a person: a real pointer, a real keyboard, a router, and what is drawn.
 *
 * It came from the attic with defects that its own spec did not look for: an item with a command could
 * not be pressed from the keyboard, a disabled link could be followed from it, a screen reader was not
 * told which item is the page, and a long trail went out of sight on a phone. breadcrumb.spec.ts holds
 * the rules; this holds what takes a browser.
 *
 * The page is apps/verify/src/lux-breadcrumb.ts.
 */

const trail = (page: Page, id: string): Locator => page.locator(`#${id}`);
const item = (page: Page, id: string, name: string): Locator => trail(page, id).locator('a').filter({ hasText: name });
const address = (page: Page) => page.locator('#address');
const log = (page: Page) => page.locator('#log');

async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-breadcrumb?preset=${preset}`);
    await expect(address(page)).toContainText('/lux-breadcrumb');
    return errors;
}

test('breadcrumb — a link is followed with a click and with Enter, without a new page', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => ((window as unknown as { same: boolean }).same = true));

    await item(page, 'trail', 'Orders').click();
    await expect(address(page)).toHaveText('/lux-breadcrumb/orders');
    await item(page, 'trail', 'July').focus();
    await page.keyboard.press('Enter');
    await expect(address(page)).toHaveText('/lux-breadcrumb/orders/july');
    await trail(page, 'trail').getByRole('link', { name: 'Home' }).click();
    await expect(address(page)).toHaveText('/lux-breadcrumb');
    await item(page, 'urls', 'Shoes').click();
    await expect(page).toHaveURL(/#shoes$/);
    expect(await page.evaluate(() => (window as unknown as { same?: boolean }).same), 'the page was not loaded again').toBe(true);
    expect(page.context().pages().length, 'nor a window opened').toBe(1);
    expect(errors).toEqual([]);
});

test('breadcrumb — a command is a button, pressed with a click, Enter and Space', async ({ page }) => {
    await open(page);

    await trail(page, 'commands').getByRole('button', { name: 'Files' }).click();
    await page.keyboard.press('Tab');
    await trail(page, 'commands').getByRole('button', { name: 'Photos' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await trail(page, 'picked').getByRole('button', { name: 'All' }).focus();
    await page.keyboard.press('Enter');
    await expect(log(page)).toHaveText('command:Files command:Photos command:Photos picked:All');
    expect(await page.evaluate(() => scrollY), 'Space did not scroll').toBe(0);
});

test('breadcrumb — Tab stops where there is something to press, and nothing leads out of a disabled item', async ({ page }) => {
    await open(page);
    const stops: string[] = [];

    await page.evaluate(() => {
        document.body.tabIndex = -1;
        document.body.focus();
    });
    for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        const at = await page.evaluate(() => {
            const a = document.activeElement as HTMLElement;
            const trail = a.closest('agl-breadcrumb');
            return trail && `${trail.id}:${a.textContent!.trim() || a.getAttribute('aria-label')}`;
        });
        if (!at || at === stops[0]) break;
        stops.push(at);
    }
    expect(stops.filter((stop) => /^(trail|commands|off|hidden|only|bare|picked):/.test(stop))).toEqual([
        'trail:Home',
        'trail:Orders',
        'trail:July3',
        'commands:Files',
        'commands:Photos',
        'hidden:First',
        'hidden:Second',
        'only:Home',
        'picked:All'
    ]);

    for (const name of ['Closed', 'Shut', 'Stopped']) await item(page, 'off', name).click({ force: true });
    await expect(address(page)).toHaveText(/^\/lux-breadcrumb(\?|$)/);
    await expect(log(page)).toBeEmpty();
    for (const role of ['link', 'button'] as const) {
        for (const one of await trail(page, 'off').getByRole(role).all()) await expect(one).toBeDisabled();
    }
});

test('breadcrumb — a screen reader is told what the trail is and where the page stands in it', async ({ page }) => {
    await open(page);

    await expect(trail(page, 'trail')).toMatchAriaSnapshot(`
        - navigation "Breadcrumb":
          - list:
            - listitem:
              - link "Home"
            - listitem:
              - link "Orders"
            - listitem:
              - link /July/
            - listitem: Order 1042
    `);
    const current = (id: string) => trail(page, id).locator('[aria-current="page"]');
    await expect(current('trail')).toHaveText('Order 1042');
    await expect(current('current'), 'a link to this very page, with a query').toHaveText('This page');
    await expect(current('parents'), 'a trail that ends at the page above').toHaveCount(0);
    await item(page, 'parents', 'July').click();
    await expect(current('parents'), 'and is now that page').toHaveText('July');
    await expect(current('current')).toHaveCount(0);
});

test('breadcrumb — separators stand between the items that show', async ({ page }) => {
    await open(page);
    const drawn = (id: string) =>
        trail(page, id)
            .locator('li')
            .evaluateAll((all) => all.map((li) => (li.getAttribute('aria-hidden') ? '>' : li.textContent!.trim() || 'home')).join(' '));

    expect(await drawn('hidden')).toBe('First > Second');
    expect(await drawn('only')).toBe('home');
    expect(await drawn('own')).toBe('Orders > July > Order 1042');
    await expect(trail(page, 'slash')).toContainText('Orders/');
    const arrow = trail(page, 'rtl').locator('.p-breadcrumb-separator svg').first();
    expect(await arrow.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a), 'right to left the arrow points left').toBe(-1);
});

for (const width of [320, 390]) {
    test(`breadcrumb — a long trail goes on in the next line of a phone (${width}px)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

        const inside = await trail(page, 'long')
            .locator('nav')
            .evaluate((nav) => {
                const box = nav.getBoundingClientRect();
                return { hidden: nav.scrollWidth - nav.clientWidth, out: Array.from(nav.querySelectorAll('li')).filter((li) => li.getBoundingClientRect().right > box.right + 0.5).length };
            });
        expect(inside).toEqual({ hidden: 0, out: 0 });
        const [department, service] = [await item(page, 'long', 'Departments').boundingBox(), await item(page, 'long', 'Customer').boundingBox()];
        expect(department!.height, 'words of an item stay on one line where there is room').toBeCloseTo(service!.height, 0);
        expect(service!.y).toBeGreaterThan(department!.y);
    });
}

test('breadcrumb — the page is in the color of the text and the way to it is not (lux)', async ({ page }) => {
    await open(page);
    const color = (locator: Locator) => locator.locator('.p-breadcrumb-item-label').evaluate((el) => getComputedStyle(el).color);
    const text = await page.locator('main').evaluate((el) => getComputedStyle(el).color);

    expect(await color(item(page, 'trail', 'Order 1042'))).toBe(text);
    expect(await color(item(page, 'trail', 'Orders'))).not.toBe(text);
    await item(page, 'trail', 'Orders').hover();
    await expect.poll(() => color(item(page, 'trail', 'Orders')), 'a link answers the pointer').toBe(text);
});

test('breadcrumb — the first item alone is as high as a trail, and Lux Compact takes 8px off', async ({ page }) => {
    const height = async (id: string) => (await trail(page, id).boundingBox())!.height;
    await open(page);
    const lux = await height('commands');

    expect(await height('only'), 'only an icon').toBeCloseTo(lux, 0);
    await open(page, 'compact');
    expect(lux - (await height('commands'))).toBeCloseTo(8, 0);
});
