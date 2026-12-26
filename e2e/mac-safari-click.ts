import type { Page } from '@playwright/test';

/**
 * Makes a click move focus the way Safari does on a Mac. A button, a link, a checkbox, a radio
 * button, a range or a file field that is clicked takes no focus there, unless it has a tabindex of
 * its own: focus goes to the nearest element around it that can take it, else to the page. Measured
 * in WebKit 27.2 on macOS. Chromium, and WebKit on Linux, focus the element clicked, so an overlay
 * that loses its way back to the button that opened it passes there.
 *
 * Call it before `page.goto`. harness.spec.ts holds it to what was measured.
 */
export async function clickLikeMacSafari(page: Page): Promise<void> {
    await page.addInitScript(() => {
        const passedOver = ':is(button, a[href], input:is([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="file"])):not([tabindex])';
        const takesFocus = ':is([tabindex], input, select, textarea, summary, [contenteditable])';

        // On the window and not captured, so it comes after the listeners of the page, as a browser's own answer to the press does.
        window.addEventListener('mousedown', (event) => {
            if (event.defaultPrevented) return;
            let passed = false;

            for (const node of event.composedPath()) {
                if (!(node instanceof HTMLElement)) continue;
                if (node.matches(passedOver)) passed = true;
                else if (node.matches(takesFocus)) {
                    if (!passed) return;
                    event.preventDefault();
                    node.focus({ preventScroll: true });
                    return;
                }
            }
            if (!passed) return;
            event.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
        });
    });
}
