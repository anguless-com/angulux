import { expect, test, type Page } from '@playwright/test';

/**
 * Two things a browser probe of a consumer app on 22.7.3 found. A textarea with `autoResize`
 * emitted `onResize` after every change detection, so a handler that wrote a signal the page shows
 * started another one, until Angular stopped the loop with NG0103. A virtual scroller whose items
 * shrank while it was scrolled far down showed nothing: the rows stayed translated past the end
 * of the new list. The page is apps/verify/src/probes.ts, case `textarea-scroller`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    await page.goto('/probes?case=textarea-scroller');
    await expect(page.locator('#sec-textarea-scroller')).toBeVisible();
}

/** The rows of the scroller that are on screen, top to bottom. */
function shownRows(page: Page): Promise<string[]> {
    return page.evaluate(() => {
        const box = document.querySelector('#sec-textarea-scroller .p-virtualscroller')!.getBoundingClientRect();
        return [...document.querySelectorAll<HTMLElement>('#sec-textarea-scroller .tsc-row')]
            .filter((r) => {
                const b = r.getBoundingClientRect();
                return b.bottom > box.top + 1 && b.top < box.bottom - 1;
            })
            .map((r) => r.textContent!.trim());
    });
}

test('textarea scroller — onResize fires when the height changes, and a handler that writes a signal does not loop', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    const note = page.locator('#tsc-note');
    const resizes = page.locator('#tsc-resizes');
    const start = (await note.boundingBox())!.height;

    await note.click();
    await page.keyboard.type('one');
    // One for the first layout; another only if the font arrived after it and changed the height.
    const settled = Number(await resizes.textContent());
    expect(settled).toBeGreaterThanOrEqual(1);
    expect(settled).toBeLessThanOrEqual(2);
    await page.keyboard.type(' and');
    await expect(resizes).toHaveText(String(settled));

    for (const line of ['two', 'three', 'four']) {
        await page.keyboard.press('Enter');
        await page.keyboard.type(line);
    }
    await expect.poll(async () => (await note.boundingBox())!.height).toBeGreaterThan(start + 40);
    await expect(resizes).toHaveText(String(settled + 3));
    expect(errors).toEqual([]);
});

test('textarea scroller — a scroller cut to five rows while far down shows the five', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    await expect.poll(() => shownRows(page)).toContain('Row 0');
    await page.locator('#tsc-far').click();
    await expect.poll(() => shownRows(page)).toContain('Row 5000');

    await page.locator('#tsc-few').click();
    await expect.poll(() => shownRows(page)).toEqual(['Row 0', 'Row 1', 'Row 2', 'Row 3', 'Row 4']);
    expect(errors).toEqual([]);
});
