import { expect, test, type Page } from '@playwright/test';

/**
 * The space between the rows of an uploader is `fileupload.file.list.gap`, as its preset names it.
 *
 * WHY: the rule read `fileupload.filelist.gap`, a token no preset defines, so the variable was never
 * set and the space was none whatever the preset said. It shows only where an application draws the
 * rows itself, with a `#file` template: the rows of the component sit in one element.
 *
 * The page is apps/verify/src/probes.ts, case `upload-template`. It runs the stock preset, which
 * names 0.5rem.
 */

const between = (page: Page) =>
    page.locator('#sec-upload-template .upload-row').evaluateAll(([first, second]) => second.getBoundingClientRect().top - first.getBoundingClientRect().bottom);

test('fileupload — the rows of a file template stand apart by the gap the preset names', async ({ page }) => {
    await page.goto('/probes?case=upload-template');
    const file = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('x') });
    await page.locator('#sec-upload-template input[type=file]').first().setInputFiles([file('alpha.txt'), file('beta.txt')]);
    await expect(page.locator('#sec-upload-template .upload-row')).toHaveCount(2);

    expect(await between(page)).toBeCloseTo(8, 1);

    await page.evaluate(() => document.documentElement.style.setProperty('--p-fileupload-file-list-gap', '24px'));
    expect(await between(page)).toBeCloseTo(24, 1);
});
