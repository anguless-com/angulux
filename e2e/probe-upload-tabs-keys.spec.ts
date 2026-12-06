import { expect, test, type Page } from '@playwright/test';

/**
 * An uploader and tabs, used from the keyboard. A browser probe of a consumer app on 22.7.6 found
 * that:
 * - Enter on Choose asked the browser for the file chooser twice;
 * - removing a file, and Cancel, left focus on the page body, so the next Tab started over from the
 *   top of the page;
 * - a tab panel that holds only text was no tab stop, so Tab from its tab went past it.
 * The page is apps/verify/src/probes.ts, case `upload-tabs-keys`.
 */

function watchErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    return errors;
}

async function open(page: Page) {
    const errors = watchErrors(page);
    await page.goto('/probes?case=upload-tabs-keys');
    const section = page.locator('#sec-upload-tabs-keys');
    await expect(section).toBeVisible();
    return { errors, section, uploader: section.locator('agl-fileupload') };
}

const files = (...names: string[]) => names.map((name) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('x') }));

/** What has focus: its id, or its tag and name. */
const focused = (page: Page) =>
    page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (el === document.body) return 'body';
        return el.id || `${el.tagName.toLowerCase()} ${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim()}`;
    });

test('fileupload — Enter on Choose asks for the file chooser once, and so does Space', async ({ page }) => {
    const { errors, section } = await open(page);
    await page.evaluate(() => {
        (window as unknown as { clicks: number }).clicks = 0;
        document.querySelectorAll('#sec-upload-tabs-keys input[type=file]').forEach((input) => input.addEventListener('click', () => (window as unknown as { clicks: number }).clicks++));
    });
    const clicks = () => page.evaluate(() => (window as unknown as { clicks: number }).clicks);
    page.on('filechooser', () => undefined);

    await section.locator('#utk-before').focus();
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('button Choose');
    await page.keyboard.press('Enter');
    await expect.poll(clicks).toBe(1);

    await page.keyboard.press('Space');
    await expect.poll(clicks).toBe(2);
    expect(errors).toEqual([]);
});

test('fileupload — removing a file from the keyboard moves focus to the remove button in its place, then to Choose', async ({ page }) => {
    const { errors, uploader } = await open(page);
    await uploader.locator('input[type=file]').first().setInputFiles(files('alpha.txt', 'beta.txt'));
    const removes = uploader.getByRole('button', { name: 'Remove' });
    await expect(removes).toHaveCount(2);

    await removes.first().focus();
    await page.keyboard.press('Enter');
    await expect(uploader.getByText('alpha.txt')).toHaveCount(0);
    await expect(removes.first()).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(uploader.getByText('beta.txt')).toHaveCount(0);
    await expect(uploader.getByRole('button', { name: 'Choose' })).toBeFocused();
    expect(errors).toEqual([]);
});

test('fileupload — Cancel from the keyboard moves focus to Choose', async ({ page }) => {
    const { errors, uploader } = await open(page);
    await uploader.locator('input[type=file]').first().setInputFiles(files('alpha.txt'));
    const cancel = uploader.getByRole('button', { name: 'Cancel' });
    await expect(cancel).toBeEnabled();

    await cancel.focus();
    await page.keyboard.press('Enter');
    await expect(cancel).toBeDisabled();
    await expect(uploader.getByRole('button', { name: 'Choose' })).toBeFocused();

    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('utk-after');
    expect(errors).toEqual([]);
});

test('tabs — Tab from a tab reaches its panel when the panel holds only text, and the button in a panel that has one', async ({ page }) => {
    const { errors, section } = await open(page);
    const textPanel = section.getByRole('tabpanel', { name: 'Text' });

    await section.getByRole('tab', { name: 'Text' }).focus();
    await page.keyboard.press('Tab');
    await expect(textPanel).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('utk-after-tabs');

    await section.getByRole('tab', { name: 'Form' }).click();
    await expect(section.getByRole('tabpanel', { name: 'Form' })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(section.getByRole('tabpanel', { name: 'Form' })).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('utk-in-panel');
    expect(errors).toEqual([]);
});
