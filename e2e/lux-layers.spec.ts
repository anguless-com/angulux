import { expect, test, type Page } from '@playwright/test';

/**
 * The shape of the layers that float above a page, in Lux and in Lux Compact: a modal dialog, the
 * list of a select, a popup menu, a popover, a tooltip, a toast, a drawer and the panel of a date
 * picker.
 *
 * WHY A SECOND FILE. e2e/lux-shape.spec.ts measures a page of ordinary UI, and nothing on that page
 * floats. Lux sets four tokens that only a floating layer reads (the radius and the shadow of a
 * select's list, of a popover, of a modal, and the shadow of a navigation layer), and eight
 * components take their look from those four. Lux now keeps the upstream corners on all of them
 * but the toast; what tells it apart is the shadow. When Lux got its shape they were photographed and
 * read by hand. This file is that reading, made repeatable.
 *
 * One layer per page load: most of them close when another opens. Each is measured after its enter
 * motion has ended.
 *
 * NO HEIGHT IS STATED IN PIXELS, for the reason lux-shape.spec.ts gives: a line of text is as tall
 * as the platform's font makes it. Heights are compared between two presets on the same page.
 * Corners and shadows are tokens with no font in them, and those are stated.
 *
 * NOT COVERED: the dark scheme, whose corners are the same ones; and a layer placed where it does
 * not fit and has to flip. The shadows of the dark scheme are the same shapes in a stronger colour:
 * e2e/invariants-lux-states.spec.ts measures that they can be seen over a card and a dialog.
 *
 * The page is apps/verify/src/lux-layers.ts.
 */

type Preset = 'aura' | 'lux' | 'compact';
type View = 'dialog' | 'select' | 'menu' | 'popover' | 'tooltip' | 'toast' | 'drawer' | 'datepicker';

interface Layer {
    radius: string;
    shadow: string;
    /** One option of a select or one item of a menu. Null where a layer has no such row. */
    item: { height: number; radius: string } | null;
    /** The font size of the layer's title, or of its text where it has no title. Null where neither is read. */
    textSize: string | null;
}

/** How a layer is opened, the element whose corners and shadow are the layer's, and a row inside it. */
const LAYERS: Record<View, { open?: (page: Page) => Promise<void>; layer: string; item?: string; text?: string }> = {
    dialog: { layer: '.p-dialog', text: '.p-dialog-title' },
    select: { open: (page) => page.locator('.p-select').click(), layer: '.p-select-overlay', item: '.p-select-option' },
    menu: { open: (page) => page.locator('#open button').click(), layer: '.p-menu', item: '.p-menu-item-content' },
    popover: { open: (page) => page.locator('#open button').click(), layer: '.p-popover' },
    // The tooltip is a positioned wrapper; the box that is drawn is its text.
    tooltip: { open: (page) => page.locator('#open button').hover(), layer: '.p-tooltip-text', text: '.p-tooltip-text' },
    toast: { open: (page) => page.locator('#open button').click(), layer: '.p-toast-message', text: '.p-toast-summary' },
    drawer: { layer: '.p-drawer', text: '.p-drawer-title' },
    datepicker: { open: (page) => page.locator('#due').click(), layer: '.p-datepicker-panel' }
};

async function measure(page: Page, preset: Preset, view: View): Promise<Layer> {
    const { open, layer, item, text } = LAYERS[view];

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
        ({ layer, item, text }): Layer => {
            const el = document.querySelector(layer);
            if (!el) throw new Error(`nothing matches ${layer}`);
            const style = getComputedStyle(el);
            const row = item ? document.querySelector(item) : null;
            if (item && !row) throw new Error(`nothing matches ${item}`);
            const words = text ? document.querySelector(text) : null;
            if (text && !words) throw new Error(`nothing matches ${text}`);

            return {
                radius: style.borderRadius,
                shadow: style.boxShadow,
                item: row ? { height: Math.round(row.getBoundingClientRect().height * 10) / 10, radius: getComputedStyle(row).borderRadius } : null,
                textSize: words ? getComputedStyle(words).fontSize : null
            };
        },
        { layer, item, text }
    );
}

/** The two shadows Lux gives a floating layer, as Chrome reports them. */
const SOFT = 'rgba(0, 0, 0, 0.06) 0px 1px 2px 0px, rgba(0, 0, 0, 0.08) 0px 6px 16px 0px';
const MODAL = 'rgba(0, 0, 0, 0.06) 0px 2px 4px 0px, rgba(0, 0, 0, 0.14) 0px 16px 40px 0px';

/** Corner radius of each layer: in the upstream preset, and in Lux. A drawer is flush with the screen edge in both. */
const RADIUS: Record<View, [upstream: string, lux: string]> = {
    dialog: ['12px', '12px'],
    select: ['6px', '6px'],
    menu: ['6px', '6px'],
    popover: ['6px', '6px'],
    tooltip: ['6px', '6px'],
    toast: ['6px', '8px'],
    drawer: ['0px', '0px'],
    datepicker: ['6px', '6px']
};

const VIEWS = Object.keys(LAYERS) as View[];

for (const view of VIEWS) {
    test(`${view}: Lux has the corners it is described with, and the upstream preset the ones it is compared to`, async ({ page }) => {
        const aura = await measure(page, 'aura', view);
        const lux = await measure(page, 'lux', view);

        expect(aura.radius, 'upstream').toBe(RADIUS[view][0]);
        expect(lux.radius, 'Lux').toBe(RADIUS[view][1]);
    });
}

test('Lux draws one shadow under every layer that drops from a control, and one under a modal and a drawer', async ({ page }) => {
    for (const view of ['select', 'menu', 'popover', 'tooltip', 'datepicker'] as const) {
        expect((await measure(page, 'lux', view)).shadow, view).toBe(SOFT);
    }
    for (const view of ['dialog', 'drawer'] as const) {
        expect((await measure(page, 'lux', view)).shadow, view).toBe(MODAL);
    }
    // A toast keeps the shadow tinted with its severity colour, which Lux does not change.
    expect((await measure(page, 'lux', 'toast')).shadow).toBe((await measure(page, 'aura', 'toast')).shadow);
});

test('an option of a select and an item of a menu have 4px corners in Lux, as in the upstream preset', async ({ page }) => {
    for (const view of ['select', 'menu'] as const) {
        expect((await measure(page, 'aura', view)).item?.radius, `${view}, upstream`).toBe('4px');
        expect((await measure(page, 'lux', view)).item?.radius, `${view}, Lux`).toBe('4px');
    }
});

test('an option of a list is 4px shorter in Lux and a menu item 2px taller, and Lux Compact is 4px shorter per row than Lux', async ({ page }) => {
    // Lux pads an option 6px above and below where the upstream preset pads it 8px, and a menu
    // item 9px where it pads it 8px.
    const LUX_AGAINST_UPSTREAM = { select: -4, menu: 2 };
    for (const view of ['select', 'menu'] as const) {
        const aura = await measure(page, 'aura', view);
        const lux = await measure(page, 'lux', view);
        const compact = await measure(page, 'compact', view);

        expect((lux.item?.height ?? 0) - (aura.item?.height ?? 0), `${view}: Lux against upstream`).toBeCloseTo(LUX_AGAINST_UPSTREAM[view], 1);
        // 2px less padding above and below.
        expect((lux.item?.height ?? 0) - (compact.item?.height ?? 0), `${view}: Lux against Lux Compact`).toBeCloseTo(4, 1);
    }
});

test('Lux sets the title of a dialog and a drawer in 18px, the summary of a toast in 14px and a tooltip in 13px', async ({ page }) => {
    // The upstream sizes, which Lux is described as differing from.
    expect((await measure(page, 'aura', 'dialog')).textSize).toBe('20px');
    expect((await measure(page, 'aura', 'drawer')).textSize).toBe('24px');
    expect((await measure(page, 'aura', 'toast')).textSize).toBe('16px');

    expect((await measure(page, 'lux', 'dialog')).textSize).toBe('18px');
    expect((await measure(page, 'lux', 'drawer')).textSize).toBe('18px');
    expect((await measure(page, 'lux', 'toast')).textSize).toBe('14px');
    expect((await measure(page, 'lux', 'tooltip')).textSize).toBe('13px');
});

test('Lux Compact changes no corner and no shadow of any layer', async ({ page }) => {
    for (const view of VIEWS) {
        const lux = await measure(page, 'lux', view);
        const compact = await measure(page, 'compact', view);

        expect({ radius: compact.radius, shadow: compact.shadow, item: compact.item?.radius }, view).toEqual({ radius: lux.radius, shadow: lux.shadow, item: lux.item?.radius });
    }
});
