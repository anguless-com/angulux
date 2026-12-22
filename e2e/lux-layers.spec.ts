import { expect, test, type Page } from '@playwright/test';

/**
 * The shape of the layers that float above a page, in Lux and in Lux Compact: a modal dialog, the
 * list of a select, a popup menu, a popover, a tooltip, a toast, a drawer and the panel of a date
 * picker.
 *
 * WHY A SECOND FILE. e2e/lux-shape.spec.ts measures a page of ordinary UI, and nothing on that page
 * floats. Lux sets four tokens that only a floating layer reads (the radius and the shadow of a
 * select's list, of a popover, of a modal, and the shadow of a navigation layer), and eight
 * components take their look from those four. Lux keeps the upstream corners on all of them but
 * the toast; what tells it apart is the shadow. When Lux got its shape they were photographed and
 * read by hand. This file is that reading, made repeatable.
 *
 * One layer per page load: most of them close when another opens. Each is measured after its enter
 * motion has ended.
 *
 * NO HEIGHT IS STATED IN PIXELS, for the reason lux-shape.spec.ts gives: a line of text is as tall
 * as the platform's font makes it. The padding of a row is stated, and heights are compared between
 * two presets on the same page.
 * Corners and shadows are tokens with no font in them, and those are stated. Up to angulux 22 each
 * was also read on the upstream preset Lux came from, on the same page; angulux 23 no longer
 * installs it, and the numbers it gave are the ones in the comments below.
 *
 * NOT COVERED: the dark scheme, whose shape tokens are the same ones; a layer placed where it does
 * not fit and has to flip; and whether a shadow can be SEEN. In the dark scheme it mostly cannot,
 * and a layer is told apart from the page by its border. That was looked at, not measured.
 *
 * The page is apps/verify/src/lux-layers.ts.
 */

type Preset = 'lux' | 'compact';
type View = 'dialog' | 'select' | 'menu' | 'popover' | 'tooltip' | 'toast' | 'drawer' | 'datepicker';

interface Layer {
    radius: string;
    shadow: string;
    /** One option of a select or one item of a menu, and the padding of its text. Null where a layer has no such row. */
    item: { height: number; radius: string; padding: string } | null;
    /** The font size of the layer's title, or of its text where it has no title. Null where neither is read. */
    textSize: string | null;
}

/**
 * How a layer is opened, the element whose corners and shadow are the layer's, a row inside it and
 * the element that pads the row's text, and the element whose font size is the layer's.
 */
const LAYERS: Record<View, { open?: (page: Page) => Promise<void>; layer: string; item?: string; pad?: string; text?: string }> = {
    dialog: { layer: '.p-dialog', text: '.p-dialog-title' },
    select: { open: (page) => page.locator('.p-select').click(), layer: '.p-select-overlay', item: '.p-select-option', pad: '.p-select-option' },
    menu: { open: (page) => page.locator('#open button').click(), layer: '.p-menu', item: '.p-menu-item-content', pad: '.p-menu-item-link' },
    popover: { open: (page) => page.locator('#open button').click(), layer: '.p-popover' },
    // The tooltip is a positioned wrapper; the box that is drawn is its text.
    tooltip: { open: (page) => page.locator('#open button').hover(), layer: '.p-tooltip-text', text: '.p-tooltip-text' },
    toast: { open: (page) => page.locator('#open button').click(), layer: '.p-toast-message', text: '.p-toast-summary' },
    drawer: { layer: '.p-drawer', text: '.p-drawer-title' },
    datepicker: { open: (page) => page.locator('#due').click(), layer: '.p-datepicker-panel' }
};

async function measure(page: Page, preset: Preset, view: View): Promise<Layer> {
    const { open, layer, item, pad, text } = LAYERS[view];

    await page.goto(`/lux-layers?preset=${preset}&view=${view}`);
    await open?.(page);
    await expect(page.locator(layer).first()).toBeVisible();
    // A layer scales and fades in. Its shadow and corners are final from the first frame, its box is not.
    await page.evaluate(() =>
        Promise.all(
            document
                .getAnimations()
                .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
                .map((a) => a.finished.catch(() => undefined))
        )
    );

    return page.evaluate(
        ({ layer, item, pad, text }): Layer => {
            const find = (selector: string): Element => {
                const found = document.querySelector(selector);
                if (!found) throw new Error(`nothing matches ${selector}`);
                return found;
            };
            const style = getComputedStyle(find(layer));
            const row = item ? find(item) : null;
            const padded = pad ? getComputedStyle(find(pad)) : null;

            return {
                radius: style.borderRadius,
                shadow: style.boxShadow,
                item: row
                    ? {
                          height: Math.round(row.getBoundingClientRect().height * 10) / 10,
                          radius: getComputedStyle(row).borderRadius,
                          padding: padded ? `${padded.paddingTop} ${padded.paddingRight} ${padded.paddingBottom} ${padded.paddingLeft}` : ''
                      }
                    : null,
                textSize: text ? getComputedStyle(find(text)).fontSize : null
            };
        },
        { layer, item, pad, text }
    );
}

/** The two shadows Lux gives a floating layer, as Chrome reports them. */
const SOFT = 'rgba(0, 0, 0, 0.06) 0px 1px 2px 0px, rgba(0, 0, 0, 0.08) 0px 6px 16px 0px';
const MODAL = 'rgba(0, 0, 0, 0.06) 0px 2px 4px 0px, rgba(0, 0, 0, 0.14) 0px 16px 40px 0px';

/**
 * Corner radius of each layer in Lux. A drawer is flush with the screen edge. The upstream preset,
 * read on angulux 22: dialog 12px, a drawer 0px, every other layer here 6px. Lux differs on the
 * toast alone, which takes the 8px of a message.
 */
const RADIUS: Record<View, string> = {
    dialog: '12px',
    select: '6px',
    menu: '6px',
    popover: '6px',
    tooltip: '6px',
    toast: '8px',
    drawer: '0px',
    datepicker: '6px'
};

const VIEWS = Object.keys(LAYERS) as View[];

for (const view of VIEWS) {
    test(`${view}: Lux has the corners it is described with`, async ({ page }) => {
        expect((await measure(page, 'lux', view)).radius).toBe(RADIUS[view]);
    });
}

test('Lux draws one shadow under every layer that drops from a control, and one under a modal and a drawer', async ({ page }) => {
    for (const view of ['select', 'menu', 'popover', 'tooltip', 'datepicker'] as const) {
        expect((await measure(page, 'lux', view)).shadow, view).toBe(SOFT);
    }
    for (const view of ['dialog', 'drawer'] as const) {
        expect((await measure(page, 'lux', view)).shadow, view).toBe(MODAL);
    }
    // A toast keeps the shadow of the preset Lux came from: one layer, 4px down with 8px of blur, tinted with its severity colour.
    const toast = (await measure(page, 'lux', 'toast')).shadow;
    expect(toast).toMatch(/ 0px 4px 8px 0px$/);
    expect(toast.split('px, ').length, 'one layer').toBe(1);
    expect(toast, 'tinted, not black').not.toMatch(/^rgba\(0, 0, 0,/);
});

test('an option of a select and an item of a menu have 4px corners in Lux, as in the upstream preset', async ({ page }) => {
    for (const view of ['select', 'menu'] as const) {
        expect((await measure(page, 'lux', view)).item?.radius, view).toBe('4px');
    }
});

test('Lux pads an option of a select 6px above and below, and an item of a menu 9px', async ({ page }) => {
    // The upstream preset, read on angulux 22, padded both 8px above and below and 12px at the sides.
    expect((await measure(page, 'lux', 'select')).item?.padding).toBe('6px 8px 6px 8px');
    expect((await measure(page, 'lux', 'menu')).item?.padding).toBe('9px 8px 9px 8px');
});

test('Lux sets the title of a dialog and a drawer in 18px, the summary of a toast in 14px and a tooltip in 13px', async ({ page }) => {
    // The upstream preset, read on angulux 22: a dialog title 20px, a drawer title 24px, a toast summary 16px.
    expect((await measure(page, 'lux', 'dialog')).textSize).toBe('18px');
    expect((await measure(page, 'lux', 'drawer')).textSize).toBe('18px');
    expect((await measure(page, 'lux', 'toast')).textSize).toBe('14px');
    expect((await measure(page, 'lux', 'tooltip')).textSize).toBe('13px');
});

test('Lux Compact is 4px shorter per row than Lux', async ({ page }) => {
    for (const view of ['select', 'menu'] as const) {
        const lux = await measure(page, 'lux', view);
        const compact = await measure(page, 'compact', view);

        // 2px less padding above and below.
        expect((lux.item?.height ?? 0) - (compact.item?.height ?? 0), `${view}: Lux against Lux Compact`).toBeCloseTo(4, 1);
    }
});

test('Lux Compact changes no corner and no shadow of any layer', async ({ page }) => {
    for (const view of VIEWS) {
        const lux = await measure(page, 'lux', view);
        const compact = await measure(page, 'compact', view);

        expect({ radius: compact.radius, shadow: compact.shadow, item: compact.item?.radius }, view).toEqual({ radius: lux.radius, shadow: lux.shadow, item: lux.item?.radius });
    }
});
