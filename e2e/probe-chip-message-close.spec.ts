import { expect, test, type Page } from '@playwright/test';

/**
 * Chips and messages closed from the keyboard. A browser probe of a consumer app on 22.7.3 found
 * that Space did nothing on a chip's remove button, though it is a role="button"; that removing a
 * chip or closing a message from the keyboard dropped focus to the page; and that a message with a
 * `life` closed without emitting `onClose`, so a page that drops closed messages kept every one.
 * The page is apps/verify/src/probes.ts, case `chip-message-close`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    await page.goto('/probes?case=chip-message-close');
    await expect(page.locator('#sec-chip-message-close')).toBeVisible();
}

const remove = (page: Page, tag: string) => page.locator(`#sec-chip-message-close agl-chip[aria-label="${tag}"]`).getByRole('button', { name: 'Remove' });

test('chip message close — Space removes a chip, and focus goes back where it came from', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#cmc-before').focus();
    await page.keyboard.press('Tab');
    await expect(remove(page, 'red')).toBeFocused();

    await page.keyboard.press('Space');
    await expect(page.locator('#cmc-tags')).toHaveText('green,blue');
    await expect(page.locator('#cmc-before')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(remove(page, 'green')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#cmc-tags')).toHaveText('blue');
    await expect(page.locator('#cmc-before')).toBeFocused();
    expect(errors).toEqual([]);
});

test('chip message close — closing a message from the keyboard keeps the place', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#cmc-before-note').focus();
    await page.keyboard.press('Tab');
    const close = page.locator('#cmc-note').getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator('#cmc-note-closes')).toHaveText('1');
    await expect(page.locator('#cmc-before-note')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#cmc-notify')).toBeFocused();
    expect(errors).toEqual([]);
});

test('chip message close — a message whose life runs out says so, and the page drops it', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await page.locator('#cmc-notify').click();
    await page.locator('#cmc-notify').click();
    await expect(page.locator('#cmc-notes')).toHaveText('2');
    await expect(page.locator('agl-message.cmc-timed')).toHaveCount(2);

    await expect(page.locator('#cmc-notes')).toHaveText('0');
    await expect(page.locator('agl-message.cmc-timed')).toHaveCount(0);
    expect(errors).toEqual([]);
});
