import { expect, test } from '@playwright/test';

/**
 * A panel closed before its enter motion starts must stay closed.
 *
 * <agl-motion> waits one frame before it starts the enter motion. If the panel was told to close
 * during that frame, the motion entered anyway, and the overlay answered the enter by reporting
 * itself visible: the panel came back and stayed open, with the component believing it had been
 * shown. Measured 2026-11-18 on Select: closing one frame after opening left the panel open
 * (BL-39). A double click on the trigger is the everyday way to get there.
 *
 * Each trigger is clicked twice from inside the page, a set number of frames apart, so the timing
 * does not depend on how fast the test runner sends input. The page is apps/verify/src/overlay-race.ts.
 */

type Race = { name: string; panel: string; trigger?: string };

const CASES: Race[] = [
    { name: 'Select', trigger: '#race-select .p-select-dropdown', panel: '.p-select-overlay' },
    { name: 'DatePicker', trigger: '#race-datepicker .p-datepicker-dropdown', panel: '.p-datepicker-panel' },
    // No trigger: MultiSelect ignores a second click within 150 ms, so its own show() and hide() drive it.
    { name: 'MultiSelect', panel: '.p-multiselect-overlay' }
];

type W = { __aglMultiSelect: { show: () => void; hide: () => void } };

for (const { name, trigger, panel } of CASES) {
    test(`${name}: opened and closed again within a few frames, the panel stays closed`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto('/overlay-race');
        await expect(page.locator('#race-datepicker .p-datepicker-dropdown')).toBeVisible();

        const open = () => (trigger ? page.locator(trigger).click() : page.evaluate(() => (window as unknown as W).__aglMultiSelect.show()));
        const close = () => (trigger ? page.locator(trigger).click() : page.evaluate(() => (window as unknown as W).__aglMultiSelect.hide()));

        // Premise: it opens, and closing it well after the motion closes it.
        await open();
        await expect(page.locator(panel)).toBeVisible();
        await page.waitForTimeout(400);
        await close();
        await expect(page.locator(panel)).toBeHidden();

        const left: string[] = [];
        for (const frames of [0, 1, 2, 3, 4]) {
            await page.evaluate(
                async ({ trigger, frames }) => {
                    const el = trigger ? document.querySelector<HTMLElement>(trigger)! : null;
                    const api = (window as unknown as W).__aglMultiSelect;
                    el ? el.click() : api.show();
                    for (let i = 0; i < frames; i++) await new Promise((r) => requestAnimationFrame(r));
                    el ? el.click() : api.hide();
                },
                { trigger: trigger ?? null, frames }
            );
            // Longer than any enter or leave motion, so what is measured is where the panel came to rest.
            await page.waitForTimeout(700);
            if (await page.locator(panel).isVisible()) {
                left.push(`${frames} frame(s) apart: the panel is open`);
                // Close it for the next round.
                await page.locator('h1').click();
                await expect(page.locator(panel)).toBeHidden();
                await page.waitForTimeout(300);
            }
        }
        expect(left).toEqual([]);

        // And it still opens afterwards.
        await open();
        await expect(page.locator(panel)).toBeVisible();
        expect(errors).toEqual([]);
    });
}

/**
 * The other way round: a panel opened again while its leave motion runs must end open, and its
 * trigger must still close and open it afterwards.
 *
 * A table's column filter menu broke for good that way (#360): its toggle flipped a second flag
 * that only the end of the leave was meant to clear, and from then on each click either removed
 * the menu or rendered it hidden. A sweep of every overlay on the showcase found no other one
 * doing it; this keeps the ones that share Overlay and its motion from starting.
 */
for (const { name, trigger, panel } of CASES) {
    test(`${name}: closed and opened again while it is leaving, the panel ends open and still closes and opens`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto('/overlay-race');
        await expect(page.locator('#race-datepicker .p-datepicker-dropdown')).toBeVisible();

        const open = () => (trigger ? page.locator(trigger).click() : page.evaluate(() => (window as unknown as W).__aglMultiSelect.show()));
        const close = () => (trigger ? page.locator(trigger).click() : page.evaluate(() => (window as unknown as W).__aglMultiSelect.hide()));

        const ended: string[] = [];
        for (const frames of [2, 6, 10]) {
            await open();
            await expect(page.locator(panel)).toBeVisible();
            // Longer than the enter motion, so the close below starts a full leave.
            await page.waitForTimeout(400);

            const leaving = await page.evaluate(
                async ({ trigger, panel, frames }) => {
                    const el = trigger ? document.querySelector<HTMLElement>(trigger)! : null;
                    const api = (window as unknown as W).__aglMultiSelect;
                    el ? el.click() : api.hide();
                    // Ten frames are 167 ms of a leave of 300. A machine that draws fewer in a second stops at the same moment.
                    for (let i = 0, start = performance.now(); i < frames && performance.now() - start < 167; i++) await new Promise((r) => requestAnimationFrame(r));
                    // Still in the page, so the leave has not finished.
                    const present = !!document.querySelector(panel);
                    el ? el.click() : api.show();
                    return present;
                },
                { trigger: trigger ?? null, panel, frames }
            );
            expect(leaving, `${frames} frame(s) after the close, the panel is still leaving`).toBe(true);

            // Longer than any enter or leave motion, so what is measured is where the panel came to rest.
            await page.waitForTimeout(700);
            if (!(await page.locator(panel).isVisible())) ended.push(`${frames} frame(s) apart: the panel is closed`);

            // Its trigger still closes it and opens it.
            if (await page.locator(panel).isVisible()) await close();
            await expect(page.locator(panel)).toBeHidden();
            await page.waitForTimeout(300);
        }
        expect(ended).toEqual([]);

        await open();
        await expect(page.locator(panel)).toBeVisible();
        await close();
        await expect(page.locator(panel)).toBeHidden();
        expect(errors).toEqual([]);
    });
}

/**
 * The last moment to open a panel again: its leave has just ended, and the component has not yet
 * heard. The trigger's click sets the panel visible, then the end of the leave is handled, before
 * change detection has told the motion anything. A component that tears its panel down there without
 * asking whether it is open again ends with nothing on the page and a flag that says it is open: the
 * next click only closes what is gone, and it takes a third to open it.
 *
 * One frame wide, so it is rare by hand and a matter of luck in a test: an application's suite hit it
 * on a language menu clicked 140 ms after an item was picked, with a leave of 150 ms. Here it is not
 * luck. The motion takes `data-phase` off the panel and then tells the component, in one turn, so the
 * page clicks the trigger from inside that removal. Listening for `animationend` is not enough: the
 * motion also ends on a timer 1 ms longer than the animation, and either may come first.
 */
const AT_LEAVE_END: Required<Race>[] = [
    { name: 'Menu', trigger: '#race-menu button', panel: '.p-menu' },
    { name: 'TieredMenu', trigger: '#race-tieredmenu button', panel: '.p-tieredmenu' },
    { name: 'Popover', trigger: '#race-popover button', panel: '.p-popover' },
    { name: 'the column filter menu', trigger: '#race-filter .p-datatable-column-filter-button', panel: '.p-datatable-filter-overlay' }
];

for (const { name, trigger, panel } of AT_LEAVE_END) {
    test(`${name}: opened again as its leave ends, the panel is open, and one click closes it and one opens it`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto('/overlay-race');
        await expect(page.locator(trigger)).toBeVisible();

        await page.locator(trigger).click();
        await expect(page.locator(panel)).toBeVisible();
        // Longer than the enter motion, so the close below starts a full leave.
        await page.waitForTimeout(500);

        const clicked = await page.evaluate(
            ({ trigger, panel }) =>
                new Promise<boolean>((resolve) => {
                    const el = document.querySelector<HTMLElement>(trigger)!;
                    const leaving = document.querySelector<HTMLElement>(panel)!;
                    leaving.removeAttribute = (attribute: string) => {
                        Element.prototype.removeAttribute.call(leaving, attribute);
                        if (attribute !== 'data-phase') return;
                        // Once: the enter that follows ends the same way.
                        Reflect.deleteProperty(leaving, 'removeAttribute');
                        el.click();
                        resolve(true);
                    };
                    setTimeout(() => resolve(false), 2000);
                    el.click();
                }),
            { trigger, panel }
        );
        expect(clicked, 'the leave motion ended, and the trigger was clicked as it did').toBe(true);

        // Longer than any enter or leave motion, so what is measured is where the panel came to rest.
        await page.waitForTimeout(700);
        await expect(page.locator(panel)).toBeVisible();

        await page.locator(trigger).click();
        await expect(page.locator(panel)).toBeHidden();
        await page.waitForTimeout(500);
        await page.locator(trigger).click();
        await expect(page.locator(panel)).toBeVisible();
        expect(errors).toEqual([]);
    });
}

/**
 * The same for the panels <agl-motion> moves: DatePicker's, and those of the four components that
 * open theirs through Overlay. The motion waits two frames before an enter, so the end of the leave
 * has more than one moment to fall in, and each of them left a different thing behind (#498):
 *
 * - `before`: opened again, change detection has run, and the leave ends while the enter still waits.
 *   Overlay closed the panel, and its owner with it.
 * - `inside`: opened again from inside the end of the leave, as in the test above.
 * - `between`: the same, with the leave ended by the motion's own timer, between two frames. The
 *   motion took the content away in the frame it entered, and hid the element for good, with
 *   `aria-expanded` still true.
 */
type MotionRace = Race & { field?: string };

const MOVED_BY_MOTION: MotionRace[] = [
    { name: 'Select', trigger: '#race-select .p-select-dropdown', panel: '.p-select-overlay' },
    { name: 'MultiSelect', panel: '.p-multiselect-overlay' },
    { name: 'ColorPicker', trigger: '#race-colorpicker input', panel: '.p-colorpicker-panel' },
    { name: 'Password', field: '#race-password input', panel: '.p-password-overlay' },
    { name: 'DatePicker', trigger: '#race-datepicker .p-datepicker-dropdown', panel: '.p-datepicker-panel' }
];

for (const race of MOVED_BY_MOTION) {
    test(`${race.name}: opened again around the end of its leave, the panel is open, and still closes and opens`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto('/overlay-race');
        await expect(page.locator('#race-datepicker .p-datepicker-dropdown')).toBeVisible();

        const drive = (what: 'open' | 'close') =>
            page.evaluate(
                ({ race, what }) => {
                    const api = (window as unknown as W).__aglMultiSelect;
                    if (race.field) document.querySelector<HTMLElement>(race.field)![what === 'open' ? 'focus' : 'blur']();
                    else if (race.trigger) document.querySelector<HTMLElement>(race.trigger)!.click();
                    else api[what === 'open' ? 'show' : 'hide']();
                },
                { race, what }
            );
        const panel = page.locator(race.panel);

        const ended: string[] = [];
        for (const moment of ['before', 'inside', 'between'] as const) {
            await drive('open');
            await expect(panel).toBeVisible();
            // Longer than the enter motion, so the close below starts a full leave.
            await page.waitForTimeout(500);

            const hit = await page.evaluate(
                ({ race, moment }) =>
                    new Promise<boolean>((resolve) => {
                        const api = (window as unknown as W).__aglMultiSelect;
                        const field = race.field ? document.querySelector<HTMLElement>(race.field)! : null;
                        const trigger = race.trigger ? document.querySelector<HTMLElement>(race.trigger)! : null;
                        const open = () => (field ? field.focus() : trigger ? trigger.click() : api.show());
                        const close = () => (field ? field.blur() : trigger ? trigger.click() : api.hide());
                        const leaving = document.querySelector(race.panel)!.closest<HTMLElement>('agl-motion')!;
                        // The motion listens on the element itself, so this keeps the event from it.
                        const silence = (e: Event) => e.target === leaving && e.stopImmediatePropagation();
                        if (moment === 'between') window.addEventListener('animationend', silence, true);

                        leaving.removeAttribute = (attribute: string) => {
                            Element.prototype.removeAttribute.call(leaving, attribute);
                            if (attribute !== 'data-phase') return;
                            Reflect.deleteProperty(leaving, 'removeAttribute');
                            window.removeEventListener('animationend', silence, true);
                            if (moment !== 'before') open();
                            // An enter that cancels the leave names its own phase at once. Then the leave
                            // did not end, and the moment was missed.
                            queueMicrotask(() => resolve(!leaving.hasAttribute('data-phase')));
                        };
                        setTimeout(() => resolve(false), 2000);
                        close();
                        if (moment !== 'before') return;

                        const started = new MutationObserver(() => {
                            if (leaving.getAttribute('data-leave') !== 'to') return;
                            started.disconnect();
                            open();
                            // Asked for after the click, so change detection comes first. The end of the
                            // animation is then told at the start of the next frame, one before the enter.
                            requestAnimationFrame(() => leaving.getAnimations().forEach((a) => a.finish()));
                        });
                        started.observe(leaving, { attributes: true, attributeFilter: ['data-leave'] });
                    }),
                { race, moment }
            );
            expect(hit, `${moment}: the leave ended, with the panel asked to open around it`).toBe(true);

            // Longer than any enter or leave motion, so what is measured is where the panel came to rest.
            await page.waitForTimeout(700);
            if (!(await panel.isVisible())) ended.push(`${moment}: the panel is not on the page`);

            await drive('close');
            await page.waitForTimeout(500);
            if (await panel.isVisible()) {
                ended.push(`${moment}: closing it left it open`);
                await drive('close');
            }
            await expect(panel).toBeHidden();
            await page.waitForTimeout(300);
        }
        expect(ended).toEqual([]);

        await drive('open');
        await expect(panel).toBeVisible();
        expect(errors).toEqual([]);
    });
}

test('the MultiSelect panel says where it is appended, as the Select panel does', async ({ page }) => {
    // It read `overlay-[Input Signal: undefined]`: the input was joined into the string, not read.
    await page.goto('/overlay-race');
    await page.locator('#race-select .p-select-dropdown').click();
    const selectPanel = await page.locator('.p-select-overlay').getAttribute('data-p');
    await page.locator('h1').click();
    await page.evaluate(() => (window as unknown as W).__aglMultiSelect.show());
    await expect(page.locator('.p-multiselect-overlay')).toBeVisible();
    expect(await page.locator('.p-multiselect-overlay').getAttribute('data-p')).toBe(selectPanel);
});
