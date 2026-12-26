import { expect, type Page } from '@playwright/test';

/**
 * Waits until every inline calendar on the page has a box and a Tab stop.
 *
 * The motion around a calendar shows it a frame after the rest of the page. In Chromium that frame
 * is over by the time a test looks. In WebKit on a runner, which draws without a GPU, it can take
 * more than 100 ms, and until then `focus()` on a day goes nowhere and the key that follows is lost.
 * No reader is that quick.
 */
export async function calendarsDrawn(page: Page): Promise<void> {
    await expect
        .poll(() => page.locator('agl-datepicker .p-datepicker-panel').evaluateAll((panels) => panels.length > 0 && panels.every((panel) => panel.getBoundingClientRect().height > 0)), {
            message: 'every inline calendar is drawn'
        })
        .toBe(true);
}
