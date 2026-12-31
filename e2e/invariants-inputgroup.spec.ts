import { expect, test, type Page } from '@playwright/test';

/**
 * A field joined with what stands beside it, as it is drawn.
 *
 * The group came from the attic with parts that did not join: a button kept its own round corners in the
 * middle of a group, and at its end only in a group that was the first child of its parent; two borders
 * stood side by side; an addon with 14px of text was higher than a field of Lux Compact, so the
 * same form had rows of two heights; and a textarea left the rest of its line empty.
 *
 * The page is apps/verify/src/lux-inputgroup.ts.
 */

test.use({ viewport: { width: 1280, height: 2000 } });

interface Part {
    x: number;
    width: number;
    height: number;
    /** What its text is drawn at; none for a part with an icon alone. */
    font: number | null;
    /** Start of the top, end of the top, end of the bottom, start of the bottom. */
    corners: number[];
    before: number;
    after: number;
}

/** What each group draws, from its start to its end. A button that floats in a field is a part of the field. */
const groups = (page: Page) =>
    page.evaluate(() => {
        const drawn = '.p-inputgroupaddon, .p-inputtext, .p-textarea, .p-select, .p-multiselect, .p-button, .p-datepicker-dropdown, .p-inputnumber-horizontal > .p-inputnumber-button';
        const px = (value: string) => Math.round(parseFloat(value) * 10) / 10;

        return Object.fromEntries(
            [...document.querySelectorAll('.p-inputgroup')].map((group) => {
                const whole = group.getBoundingClientRect();
                const rtl = getComputedStyle(group).direction === 'rtl';
                const parts = [...group.querySelectorAll(drawn)]
                    .filter((el) => !el.parentElement!.closest('.p-inputgroupaddon, .p-select, .p-multiselect'))
                    .map((el): Part => {
                        const s = getComputedStyle(el);
                        const r = el.getBoundingClientRect();
                        return {
                            x: rtl ? whole.right - r.right : r.left - whole.left,
                            width: r.width,
                            height: r.height,
                            font: el.matches('input, textarea') || el.textContent!.trim() ? px(getComputedStyle(el.querySelector('.p-select-label, .p-multiselect-label') ?? el).fontSize) : null,
                            corners: [s.borderStartStartRadius, s.borderStartEndRadius, s.borderEndEndRadius, s.borderEndStartRadius].map(px),
                            before: px(s.borderInlineStartWidth),
                            after: px(s.borderInlineEndWidth)
                        };
                    })
                    .sort((a, b) => a.x - b.x);
                return [group.id, { width: whole.width, height: whole.height, parts }];
            })
        );
    });

async function open(page: Page, preset = 'lux'): Promise<string[]> {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    await page.goto(`/lux-inputgroup?preset=${preset}`);
    await expect(page.locator('#rtl input')).toBeVisible();
    return errors;
}

for (const preset of ['lux', 'compact', 'aura']) {
    test(`input group — ${preset}: its ends are round, and nothing between them is`, async ({ page }) => {
        const errors = await open(page, preset);
        const all = Object.entries(await groups(page));
        expect(all.length).toBeGreaterThan(25);

        for (const [id, { parts }] of all) {
            const last = parts.length - 1;
            parts.forEach((part, i) => {
                const start = i === 0 ? 6 : 0;
                const end = i === last ? 6 : 0;
                expect(part.corners, `${id}, part ${i + 1} of ${parts.length}`).toEqual([start, end, end, start]);
            });
        }
        expect(errors).toEqual([]);
    });

    test(`input group — ${preset}: one line between two parts, and none of the width left over`, async ({ page }) => {
        await open(page, preset);

        for (const [id, { width, parts }] of Object.entries(await groups(page))) {
            parts.slice(1).forEach((part, i) => {
                const gap = part.x - parts[i].x - parts[i].width;
                expect(Math.abs(gap + parts[i].after + part.before - 1), `${id}, after part ${i + 1}: ${gap}`).toBeLessThanOrEqual(0.1);
            });
            const last = parts.at(-1)!;
            expect(Math.abs(last.x + last.width - width), id).toBeLessThanOrEqual(0.5);
        }
    });

    test(`input group — ${preset}: it is as high as a field on its own, in each size, and its text as large`, async ({ page }) => {
        await open(page, preset);
        const alone = await page.locator('#alone').evaluate((el) => ({ height: el.getBoundingClientRect().height, font: parseFloat(getComputedStyle(el).fontSize) }));
        const all = await groups(page);

        for (const [id, { height, parts }] of Object.entries(all)) {
            // A multiselect of Aura is 3px lower than a text field, on its own too.
            if (preset === 'aura' && id === 'multi') continue;
            if (!['ifta', 'iftaselect', 'area', 'long', 'small', 'large'].includes(id)) {
                expect(Math.abs(height - alone.height), id).toBeLessThanOrEqual(0.5);
                for (const part of parts) expect(part.font ?? alone.font, id).toBe(alone.font);
            }
            for (const part of parts) expect(Math.abs(part.height - height), `${id}: every part is as high`).toBeLessThanOrEqual(0.5);
        }
        expect(all['small'].height).toBeLessThan(alone.height);
        expect(all['large'].height).toBeGreaterThan(alone.height);
        for (const id of ['small', 'large']) expect(new Set(all[id].parts.map((part) => part.font)).size, id).toBe(1);
    });
}

test('input group — the border of the field in use is whole', async ({ page }) => {
    await open(page);

    for (const id of ['between', 'buttons', 'selectfirst', 'rtl']) {
        const field = page.locator(`#${id} input`);
        await field.focus();
        const own = await field.evaluate((el) => {
            const r = el.getBoundingClientRect();
            const y = r.top + r.height / 2;
            return [r.left + 0.5, r.right - 0.5].map((x) => document.elementFromPoint(x, y) === el);
        });
        expect(own, id).toEqual([true, true]);
    }
});

test('input group — what a field in it opens stands above the page', async ({ page }) => {
    await open(page);
    /** The line under the group is positioned with a z-index, as a card with a badge is: what is seen where the two meet? */
    const seen = (id: string, layer: string) =>
        page.locator(`#${id} + .under`).evaluate((line, selector) => {
            const over = document.querySelector(selector)!;
            const [l, o] = [line.getBoundingClientRect(), over.getBoundingClientRect()];
            if (o.top > l.top || o.bottom < l.bottom) return 'apart';
            return over.contains(document.elementFromPoint(o.left + o.width / 2, l.top + l.height / 2)) ? 'the layer' : 'the line';
        }, layer);

    await page.locator('#selectfirst .p-select').click();
    await expect(page.getByRole('option', { name: 'Hanoi' })).toBeVisible();
    await expect.poll(() => seen('selectfirst', '.p-select-overlay')).toBe('the layer');
    await page.keyboard.press('Escape');

    await page.locator('#date .p-datepicker-dropdown').click();
    await expect(page.locator('.p-datepicker-panel')).toBeVisible();
    await expect.poll(() => seen('date', '.p-datepicker-panel')).toBe('the layer');
    await page.keyboard.press('Escape');

    await page.locator('#strength input').click();
    await expect(page.locator('.p-password-overlay')).toBeVisible();
    await expect.poll(() => seen('strength', '.p-password-overlay')).toBe('the layer');
});

test('input group — a control in an addon does its work', async ({ page }) => {
    await open(page);
    const check = page.getByRole('checkbox', { name: 'Use a limit' });

    await expect(check).toBeChecked();
    await check.click();
    await expect(check).not.toBeChecked();
    await page.getByRole('button', { name: 'Copy' }).click();
    await expect(page.locator('#log')).toHaveText('copy');
});

test('input group — on a phone the text of an addon breaks, and the field can still be read', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page);

    for (const [id, { width, parts }] of Object.entries(await groups(page))) {
        expect(parts.at(-1)!.x + parts.at(-1)!.width, id).toBeLessThanOrEqual(width + 0.5);
    }
    const long = await page.locator('#long').evaluate((group) => {
        const [addon, field] = [group.querySelector('.p-inputgroupaddon')!, group.querySelector('input')!];
        return { hidden: addon.scrollWidth - addon.clientWidth, field: field.scrollWidth - field.clientWidth, width: field.getBoundingClientRect().width };
    });
    expect(long.hidden, 'none of the addon is cut off').toBeLessThanOrEqual(0);
    expect(long.field, 'nor of what is in the field').toBeLessThanOrEqual(0);
    expect(long.width).toBeGreaterThan(70);
});
